import { IsBoolean, IsNotEmpty, IsNumber, IsString, Matches, MinLength,IsOptional, IsEmail } from "class-validator";

export class ManagerDTO {

  @IsNotEmpty({ message: 'username should not be empty' })
  @IsString({ message: 'username must be a string' })
  @Matches(/^[A-Za-z0-9._]+$/, { message: 'username must not contain special characters or spaces' })
  username: string;

  @IsNotEmpty({ message: 'fullName should not be empty' })
  @IsString({ message: 'fullName must be a string' })
  @Matches(/^[A-Za-z.\s]+$/, { message: 'fullName must not contain special characters or numbers' })
  fullName: string;

  @IsNotEmpty({ message: 'password should not be empty' })
  @IsString()
  @MinLength(6, { message: 'password must be at least 6 characters' })
  password: string;

  @IsEmail({}, { message: 'email must be valid' })
  email: string;

  @IsOptional()
  @Matches(/^\+?[0-9]{10,14}$/, { message: 'phone must be a valid number' })
  phone?: string;

  @IsOptional()
  @IsString()
  region?: string;
}

