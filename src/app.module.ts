import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SimulationModule } from './simulation/simulation.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [AuthModule, UsersModule, SimulationModule],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}
