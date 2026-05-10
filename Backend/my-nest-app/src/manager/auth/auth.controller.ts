import { Controller, Post, Body, Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDTO } from "./login.dto";
import type { Response } from "express";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("manager/login")
  async managerLogin(@Body() data: LoginDTO, @Res({ passthrough: true }) res: Response) {
    try {
      const result = await this.authService.managerLogin(data.username, data.password);

      res.cookie('access_token', result.access_token, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 30 * 60 * 1000, 
      });

      return { message: result.message };
    } catch (error) {
      throw error;
    }
  }
}
