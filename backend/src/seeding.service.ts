import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';

@Injectable()
export class SeedingService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seedUsers();
  }

  private async seedUsers() {
    const existingUser = await this.userRepository.findOne({
      where: { username: 'test' },
    });

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('test', 10);
      const testUser = this.userRepository.create({
        username: 'test',
        password: hashedPassword,
      });

      await this.userRepository.save(testUser);
      console.log('✅ Test user created: username=test, password=test');
    } else {
      console.log('✅ Test user already exists');
    }
  }
}
