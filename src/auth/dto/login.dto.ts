import { IsEmail, IsString, MinLength } from "class-validator";

/**
 * DTO for authenticating a user with email and password credentials.
 */
export class LoginDto {
  @IsEmail()
  email: string = "";

  @IsString()
  @MinLength(6)
  password: string = "";
}

