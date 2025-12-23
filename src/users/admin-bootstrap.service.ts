import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from './users.service';
import { UserRole } from './user.entity';

@Injectable()
export class AdminBootstrapService implements OnModuleInit {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService
  ) {}

  async onModuleInit() {
    const email = this.configService.get<string>('ADMIN_EMAIL') || 'admin@example.com';
    const password = this.configService.get<string>('ADMIN_PASSWORD') || 'Admin123!';

    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      this.logger.log(`Admin user already exists (${email})`);
      return;
    }

    await this.usersService.create({
      email,
      password,
      name: 'Admin',
      role: UserRole.ADMIN
    });
    this.logger.log(`Default admin user created: ${email}`);
  }
}


