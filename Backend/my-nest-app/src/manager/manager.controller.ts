import { Matches } from 'class-validator';//validate class property
import { Controller, Get, Post, Param, Put, Delete, Query, Body, Patch, ValidationPipe, UsePipes, UseInterceptors, UploadedFile, BadRequestException, Req, NotFoundException, ParseIntPipe } from '@nestjs/common';
import { ManagerService } from './manager.service';
import { ManagerDTO } from './manager.dto';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, MulterError } from 'multer';
import { existsSync } from 'fs';

import { UseGuards } from "@nestjs/common";
import { JwtGuard } from "src/manager/auth/jwt.guard";
import { ProductService } from 'src/product/product.service';


@Controller('manager')
export class ManagerController {

constructor(private readonly managerService: ManagerService,
  private readonly productService: ProductService
) {}

@Get()
  test() {
    return this.managerService.testing();
  }

  @Post('createManager')
  @UsePipes(new ValidationPipe())
  createManager(@Body() userdata: ManagerDTO) {
    return this.managerService.createManager(userdata);
  }

  @UseGuards(JwtGuard)
  @Get('listall')
  getAll() {
    return this.managerService.getAllUser();
  }

  @UseGuards(JwtGuard)
  @Get('allproducts')
  getAllProducts() {
    return this.productService.getAllProducts();
  }

  @UseGuards(JwtGuard)
  @Get('getuserByfullName')
  getuserbyfullname(@Query('fullName') fullName: string) {
    return this.managerService.getUserByfullname(fullName);
  }

  @UseGuards(JwtGuard)
  @Get('getuserbyusername')
  getuserbyusername(@Query('username') username: string) {
    return this.managerService.getUserByusername(username);
  }


@Get('agents/:managerId')
getAgentsByManagerId(@Param('managerId') managerId: string) {
  return this.managerService.getAgentsByManagerId(managerId);
}


@Get('getmanager/:agentId')
getManagerByAgentId(@Param('agentId', ParseIntPipe) agentId: number) {
  return this.managerService.getManagerByAgentId(agentId);
}


  @UseGuards(JwtGuard)
  @Put('updateuserbyusername')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateUser(
    @Query('username') username: string,
    @Body() userdata: ManagerDTO,
  ) {
    return this.managerService.updateUserByUsername(username, userdata);
  }


  @UseGuards(JwtGuard)
  @Patch('deactivateByusername')
  deactivateUser(@Query('username') username: string) {
    return this.managerService.deactivateUser(username);
  }

  @UseGuards(JwtGuard)
  @Delete('deleteuserbyusername')
  deleteuser(@Query('username') username: string) {
    return this.managerService.deleteUserByusername(username);
  }

  @UseGuards(JwtGuard)
  @Get('allagents')
  getAllAgents() {
    return this.managerService.getAllAgents();
  }


@UseGuards(JwtGuard)
@Get('me/profile')
async getMyProfile(@Req() req) {
  const managerId = req.user.id;
  return this.managerService.getMyProfile(managerId);
}



  @UseGuards(JwtGuard)
  @Post('me/createagent')
  async createAgentForMe(@Req() req, @Body() body: any) {
    const managerId = req.user?.id;
    if (!managerId) 
      throw new NotFoundException('Invalid token: manager id missing');
    
    return this.managerService.createAgentForManager(managerId, body);
  }

 
  @UseGuards(JwtGuard)
  @Get('me/myagents')
  async getMyAgents(@Req() req) {
    const managerId = req.user?.id;
    if (!managerId) 
      throw new NotFoundException('Invalid token: manager id missing');
    return this.managerService.getAgentsForManager(managerId);
  }



}