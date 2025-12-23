import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserRole } from './user.entity';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getProfile(@Req() req: { user: User }) {
    const user = await this.usersService.findById(req.user.id);
    return { user };
  }

  @Patch('me')
  async updateProfile(@Req() req: { user: User }, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.update(req.user.id, dto);
    return { user };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async getAll() {
    const users = await this.usersService.findAll();
    return { users };
  }
}

