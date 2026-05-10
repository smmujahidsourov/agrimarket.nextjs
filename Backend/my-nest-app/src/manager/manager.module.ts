import { ManagerController } from './manager.controller';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManagerEntity } from './manager.entity';
import { ManagerService } from './manager.service';
import { JwtGuard } from './auth/jwt.guard';
import { JwtModule } from '@nestjs/jwt';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AgentEntity } from '../agent/agent.entity';
import { ManagerProfileEntity } from './manager-profile.entity';
import { AgentImageEntity } from 'src/agent/agentImage.entity';
import { ProductEntity } from 'src/product/product.entity';
import { ProductController } from 'src/product/product.controller';
import { ProductService } from 'src/product/product.service';


@Module({
  imports: [ TypeOrmModule.forFeature([ManagerEntity, ManagerProfileEntity,AgentImageEntity, AgentEntity,ProductEntity]),
   JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRES') || '1h' },
      }),
    }),
   MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get('SMTP_HOST'),
          port: parseInt(configService.get('SMTP_PORT') || '465', 10),
          secure: (configService.get('SMTP_SECURE') === 'true'),
          auth: {
            user: configService.get('SMTP_USER'),
            pass: configService.get('SMTP_PASS'),
          },
        },
      }),
    }),
  ],


  controllers: [ManagerController, ProductController],
  providers: [ManagerService, ProductService, JwtGuard],
  exports: [ManagerService, ProductService, JwtGuard]
  
})
export class ManagerModule {}