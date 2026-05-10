import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { ManagerModule } from "src/manager/manager.module";
import { PusherModule } from "src/pusher/pusher.module";

@Module({
  imports: [
    ManagerModule,
    PusherModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        global: true,
        signOptions: { expiresIn: configService.get('JWT_EXPIRES') || '1h' },
      }),
    })
  ],
  providers: [AuthService],
  controllers: [AuthController],
  exports: [AuthService]
})
export class AuthModule {}
