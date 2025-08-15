import { Module } from '@nestjs/common';
import { SimulationService } from './simulation.service';
import { SimulationController } from './simulation.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { RatePolicy, DefaultRatePolicy } from './domain/rate-policy';
import { SimulationCalculator } from './domain/simulation-calculator';

@Module({
  controllers: [SimulationController],
  providers: [
    SimulationService,
    PrismaService,
    SimulationCalculator,
    { provide: RatePolicy, useClass: DefaultRatePolicy },
  ],
})
export class SimulationModule {}
