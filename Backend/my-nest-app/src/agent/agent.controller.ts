import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Put,
  Patch,
  ValidationPipe,
  UsePipes,
  UseInterceptors,
  UploadedFile,
  Res,
  Query,
} from '@nestjs/common';
import { AgentService } from './agent.service';
import { CreateAgentDto, LoginAgentDto, PatchAgentDto } from './agent.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterError, diskStorage } from 'multer';

@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get('allagents')
  getAllAgents() {
    return this.agentService.getAllAgents();
  }

  @Post('signup')
  @UsePipes(new ValidationPipe())
  createAgent(@Body() dto: CreateAgentDto) {
    return this.agentService.addAgent(dto);
  }

  @Post('login')
  @UsePipes(new ValidationPipe())
  loginAgent(@Body() dto: LoginAgentDto) {
    return this.agentService.loginAgent(dto);
  }

  @Delete('deleteagent/:id')
  deleteAgent(@Param('id') id: string) {
    return this.agentService.deleteAgent(id);
  }

  @Patch('updateagent')
  partialUpdateAgent(@Query('id') id: string, @Body() dto: PatchAgentDto) {
    return this.agentService.partialUpdateAgent(id, dto);
  }

  @Put('updateagent/:id')
  updateAgent(@Param('id') id: string, @Body() dto: CreateAgentDto) {
    return this.agentService.updateAgent(id, dto);
  }

  @Post('upload/:id')
  @UseInterceptors(
    FileInterceptor('nidPic', {
      fileFilter: (req, file, cb) => {
        if (file.originalname.match(/^.*\.(jpg|webp|png|jpeg)$/))
          cb(null, true);
        else cb(new MulterError('LIMIT_UNEXPECTED_FILE', 'image'), false);
      },
      limits: { fileSize: 2 * 1024 * 1024 },
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          cb(null, Date.now() + '-' + file.originalname);
        },
      }),
    }),
  )
  uploadFile(@Param('id') id: number, @UploadedFile() file: Express.Multer.File) {
    return this.agentService.updateProfileImage(id, file.path);
  }

  @Get('verify-email')
  verifyEmail(@Query('token') token: string) {
    return this.agentService.verifyEmail(token);
  }
}
