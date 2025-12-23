import { IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { UserRole } from "../user.entity";

/**
 * DTO for updating user profile or credentials.
 */
export class UpdateUserDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

