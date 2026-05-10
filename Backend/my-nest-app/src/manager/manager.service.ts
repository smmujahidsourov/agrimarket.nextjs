import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { ManagerDTO } from './manager.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Like, Repository } from 'typeorm';
import { ManagerEntity } from './manager.entity';
import * as bcrypt from 'bcrypt';
import { MailerService } from '@nestjs-modules/mailer';
import { AgentEntity } from '../agent/agent.entity';
import { ProductEntity } from 'src/product/product.entity';
import { ManagerProfileEntity } from './manager-profile.entity';

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(ManagerEntity)
    private managerRepository: Repository<ManagerEntity>,
    @InjectRepository(AgentEntity)
    private agentRepository: Repository<AgentEntity>,
    @InjectRepository(ProductEntity)
    private productRepository: Repository<ProductEntity>,

    @InjectRepository(ManagerProfileEntity)
    private profileRepository: Repository<ManagerProfileEntity>,

    private mailerService: MailerService,
  ) {}

  testing(): string {
    return 'Manager Service Test Done';
  }

      async findUserForLogin(username: string) 
      {
        return this.managerRepository.findOne({
          where: { username: username }
        });
      }



  async getAllUser(): Promise<ManagerEntity[]> {
    const u = await this.managerRepository.find({
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        region: true,
        isActive: true,
      },
    });

    if (u.length === 0) {
      throw new NotFoundException('NO User Found');
    }
    return u;
  }


  async createManager(userdata: ManagerDTO): Promise<ManagerEntity> {
  const existing = await this.managerRepository.findOne({
    where: [{ username: userdata.username }, { email: userdata.email }],
  });

  if (existing) {
    throw new ConflictException('Username or Email already exists');
  }

  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash(userdata.password, salt);

  const saveddata = this.managerRepository.create({
    username: userdata.username,
    fullName: userdata.fullName,
    email: userdata.email,
    phone: userdata.phone,
    region: userdata.region,
    password: hashedPassword,
    isActive: true,
  });

  const profile = this.profileRepository.create({
    fullName: userdata.fullName,
    region: userdata.region,
    phone: userdata.phone
  });

  const savedProfile = await this.profileRepository.save(profile);

  saveddata.profile = savedProfile;

  await this.mailerService.sendMail({
    to: saveddata.email,
    subject: 'Welcome to AgriMarket',
    text: `Hello ${saveddata.fullName}, your manager account has been created.`,
  });

  await this.managerRepository.save(saveddata);

  return saveddata;
}


  async getUserByfullname(fullName: string): Promise<ManagerEntity[]> {
    const u = await this.managerRepository.find({
      where: {
        fullName: ILike(`%${fullName}%`),
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        region: true,
        isActive: true,
      },
    });

    if (u.length === 0) {
      throw new NotFoundException('Invalid Full Name');
    }
    return u;
  }

  async getUserByusername(username: string): Promise<ManagerEntity> {
    const u = await this.managerRepository.findOne({ 
    where: { username },
     select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        region: true,
        isActive: true,
      }, });
    if (!u) {
      throw new NotFoundException('User not found');
    }
    return u;
  }

  async updateUserByUsername(
    username: string,
    userdata: ManagerDTO,
  ): Promise<ManagerEntity> {
    const user = await this.managerRepository.findOne({ where: { username } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (userdata.email && userdata.email !== user.email) {
      const emailUser = await this.managerRepository.findOne({
        where: { email: userdata.email },
      });
      if (emailUser) {
        throw new ConflictException('Email already used by another manager');
      }
    }


     if (userdata.username && userdata.username !== user.username) {
      const usernameUser = await this.managerRepository.findOne({
        where: { username: userdata.username },
      });
      if (usernameUser) {
        throw new ConflictException('Username already used by another manager');
      }
    }

    let hashedPassword = user.password;
    if (userdata.password) {
      const salt = await bcrypt.genSalt();
      hashedPassword = await bcrypt.hash(userdata.password, salt);
    }

    user.username = userdata.username ?? user.username;
    user.fullName = userdata.fullName ?? user.fullName;
    user.email = userdata.email ?? user.email;
    user.phone = userdata.phone ?? user.phone;
    user.region = userdata.region ?? user.region;
    user.password = hashedPassword;


    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Account Update Notification',
      text: `Hello ${user.fullName}, your manager account has been updated.`,
    });


    return this.managerRepository.save(user);
  }

  async deactivateUser(username: string): Promise<ManagerEntity> {
    const user = await this.managerRepository.findOne({ where: { username } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isActive) {
      throw new HttpException(
        'User is already deactivated',
        HttpStatus.BAD_REQUEST,
      );
    }

    user.isActive = false;

if(user.isActive==false){
    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Account Deactivation Notice',
      text: `Hello ${user.fullName}, your manager account has been deactivated.`,
    });
}

    return this.managerRepository.save(user);
  }

  async deleteUserByusername(username: string): Promise<string> {
    const result = await this.managerRepository.delete({ username });

    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }

    return username + ' deleted successfully';
  }



  async getAllAgents(): Promise<AgentEntity[]> {
    const agents = await this.agentRepository.find({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
      },
    });

    if (agents.length === 0) {
      throw new NotFoundException('No agents found');
    }
    return agents;
  }



   async getMyProfile(managerId: string): Promise<any> {
    const manager = await this.managerRepository.findOne({
      where: { id: managerId },
      relations: ['profile'],
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        region: true,
      },
    });
    if (!manager) throw new NotFoundException('Manager not found');
    
    return {
      id: manager.id,
      fullName: manager.fullName,
      username: manager.username,
      email: manager.email,
      phone: manager.phone || manager.profile?.phone,
      region: manager.region || manager.profile?.region,
    };
  }


  async createAgentForManager(
  managerId: string,
  dto: Partial<AgentEntity>,
): Promise<AgentEntity> {
  const manager = await this.managerRepository.findOne({
    where: { id: managerId },
  });
  if (!manager) throw new NotFoundException('Manager not found');

  const existing = await this.agentRepository.findOne({
    where: { email: dto.email },
  });
  if (existing) throw new ConflictException('Agent with this email already exists');

  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash(dto.password!, salt);

  const agent = this.agentRepository.create({
    fullName: dto.fullName,
    email: dto.email,
    phone: dto.phone,
    password: hashedPassword,
    managerId: managerId,
  });

  return this.agentRepository.save(agent);
}


   async getAgentsForManager(managerId: string): Promise<AgentEntity[]> {
    const agents = await this.agentRepository.find({
      where: { manager: 
        { 
          id: managerId 

        } } as any,
      relations: ['products'],
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        status: true,
        age: true,
        address: true,
        nidNumber: true,
        experience: true,
        bio: true,
        managerId: true,
      },
    });
    return agents;
  }






async getAgentsByManagerId(managerId: string): Promise<AgentEntity[]> {
  const agents = await this.agentRepository.find({
    where: { managerId: managerId },
  });


  return agents;
}


async getManagerByAgentId(agentId: number): Promise<ManagerEntity> {
  const agent = await this.agentRepository.findOne({
    where: { id: agentId },
    relations: ['manager'],
  });

  if (!agent) {
    throw new NotFoundException(`agent not found`);
  }

  if (!agent.manager) {
    throw new NotFoundException(`Manager not found`);
  }



  return agent.manager;
}


  
}
