import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ManagerService } from "src/manager/manager.service";
import { PusherService } from "src/pusher/pusher.service";
import * as bcrypt from "bcrypt";

@Injectable()
export class AuthService {
  constructor(
    private managerService: ManagerService,
    private jwtService: JwtService,
    private pusherService: PusherService
  ) {}

  async managerLogin(username: string, password: string) {
    const user = await this.managerService.findUserForLogin(username);

    if (!user) {
      throw new UnauthorizedException("Invalid username");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException("Invalid password");
    }

    const token = await this.jwtService.signAsync({

      id: user.id,
      username: user.username,
      role: "manager"
    });

    
    await this.pusherService.trigger('manager-login', 'login-success', {
      message: `Manager ${username} logged in successfully`,
      timestamp: new Date().toISOString(),
      username: username
    });

    return { message: "Login successful", access_token: token };
  }
}
