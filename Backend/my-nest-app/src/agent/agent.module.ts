import { Module } from '@nestjs/common';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentEntity } from './agent.entity';
import { ProductEntity } from 'src/product/product.entity';
import { AgentImageEntity } from './agentImage.entity';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ManagerEntity } from 'src/manager/manager.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgentEntity, ProductEntity, AgentImageEntity, ManagerEntity]),
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRES') || '120m' },
      }),
    }),
  ],
  controllers: [AgentController],
  providers: [AgentService],
})
export class AgentModule {}
