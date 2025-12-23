import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { UserRole } from "../user.entity";

/**
 * DTO for creating a user with required credentials and optional profile data.
 */
export class CreateUserDto {
  @IsEmail()
  email: string = "";

  @IsString()
  @MinLength(6)
  password: string = "";

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

