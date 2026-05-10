import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAgentDto, LoginAgentDto, PatchAgentDto } from './agent.dto';
import { AgentEntity, AgentStatus } from './agent.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Equal, LessThan, MoreThan } from 'typeorm';
import { AgentImageEntity } from './agentImage.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import { ManagerEntity } from 'src/manager/manager.entity';

@Injectable()
export class AgentService {
  constructor(
    @InjectRepository(AgentEntity)
    private agentRepository: Repository<AgentEntity>,
    @InjectRepository(AgentImageEntity)
    private agentImageRepository: Repository<AgentImageEntity>,
    @InjectRepository(ManagerEntity)
    private managerRepository: Repository<ManagerEntity>,
    private jwtService: JwtService,
  ) {}

  async deleteAgent(id: string) {
    const result = await this.agentRepository.delete(parseInt(id));
    if (!result.affected) return { message: 'Agent not found' };
    return { message: 'Agent deleted successfully' };
  }

  getAllAgents() {
    return this.agentRepository.find({
      select: ['id', 'fullName', 'email', 'phone', 'address', 'age', 'nidNumber', 'experience', 'bio', 'status'],
    });
  }

  async partialUpdateAgent(id: string, dto: PatchAgentDto) {
    const result = await this.agentRepository.update(parseInt(id), dto);
    if (!result.affected) return { message: 'Agent not found' };
    return this.agentRepository.findOneBy({ id: parseInt(id) });
  }

  updateAgent(id: string, dto: CreateAgentDto) {
    return { message: 'Agent updated successfully', values: dto };
  }

  async updateProfileImage(id: number, imagePath: string) {
    const agent = await this.agentRepository.findOne({
      where: { id },
      relations: ['agentImage'],
    });

    const fs = require('fs');
    if (!agent) {
      fs.unlinkSync(imagePath);
      return { message: 'Agent not found' };
    }

    const newFilePath = `uploads/${Date.now()}_${agent.fullName}.jpg`;
    fs.renameSync(imagePath, newFilePath);

    if (!agent.agentImage) {
      agent.agentImage = this.agentImageRepository.create({
        nidImagePath: newFilePath,
      });
    } else {
      agent.agentImage.nidImagePath = newFilePath;
    }

    await this.agentRepository.save(agent);
    return { message: 'Profile image updated', path: newFilePath };
  }

  async loginAgent(dto: LoginAgentDto) {
    const agent = await this.agentRepository.findOneBy({ email: dto.email });

    if (!agent) return { message: 'Invalid email or password' };
    if (!agent.isEmailVerified)
      return { message: 'Email not verified' };

    const match = await bcrypt.compare(dto.password, agent.password);
    if (!match) return { message: 'Invalid email or password' };

    const payload = { sub: agent.id, email: agent.email, role: 'agent' };
    const access_token = this.jwtService.sign(payload);

    return {
      message: 'Login successful',
      agentId: agent.id,
      agentName: agent.fullName,
      access_token,
    };
  }

  async addAgent(dto: CreateAgentDto) {
    const existing = await this.agentRepository.findOne({
      where: { email: dto.email },
    });

    if (existing) throw new BadRequestException('Email already registered');

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const token = uuidv4();
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24);

    const newAgent = this.agentRepository.create({
      ...dto,
      password: hashedPassword,
      isEmailVerified: false,
      verificationToken: token,
      verificationTokenExpiry: expiry,
      status: AgentStatus.ACTIVE,
    });

    if ((dto as any).managerId) {
      const manager = await this.managerRepository.findOne({
        where: { id: (dto as any).managerId },
      });
      if (!manager) throw new NotFoundException('Manager not found');
      newAgent.manager = manager;
    }

    await this.agentRepository.save(newAgent);

    return {
      message: 'Registration successful! Verify your email.',
      agentId: newAgent.id,
    };
  }

  async verifyEmail(token: string) {
    const agent = await this.agentRepository.findOne({
      where: { verificationToken: token },
    });

    if (!agent) throw new BadRequestException('Invalid token');

    if (agent.isEmailVerified)
      return { message: 'Email already verified' };

    if (
      agent.verificationTokenExpiry &&
      new Date() > agent.verificationTokenExpiry
    )
      throw new BadRequestException('Token expired');

    agent.isEmailVerified = true;
    agent.verificationToken = null;
    agent.verificationTokenExpiry = null;

    await this.agentRepository.save(agent);

    return { message: 'Email verified successfully!' };
  }
}
