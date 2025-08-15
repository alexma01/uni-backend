import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateSimulationDto } from './dto/create-simulation.dto';
import { InvestmentType, RiskProfile } from './domain/enums';
import { SimulationCalculator } from './domain/simulation-calculator';

@Injectable()
export class SimulationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly calc: SimulationCalculator,
  ) {}

  // solo calcolo (preview) usato da /preview e /compare
  compute(dto: CreateSimulationDto) {
    const input = {
      title: dto.title,
      initialAmount: dto.initialAmount,
      durationYears: dto.durationYears,
      investmentType: dto.investmentType as InvestmentType,
      riskProfile: dto.riskProfile as RiskProfile,
    };
    return this.calc.compute(input).toJSON();
  }

  // persistenza usata da POST /simulations
  async create(dto: CreateSimulationDto, userId: string) {
    const computed = this.compute(dto); // riuso della logica OO
    return this.prisma.simulation.create({
      data: {
        userId,
        title: dto.title,
        initialAmount: dto.initialAmount,
        durationYears: dto.durationYears,
        investmentType: dto.investmentType,
        riskProfile: dto.riskProfile,
        expectedReturnRate: computed.expectedReturnRate,
        finalAmount: computed.finalAmount,
        yearlyBreakdown: {
          createMany: { data: computed.yearlyBreakdown },
        },
      },
      include: { yearlyBreakdown: true },
    });
  }

  compare(scenarios: CreateSimulationDto[]) {
    return { scenarios: scenarios.map((s) => this.compute(s)) }; // NO DB
  }

  /** Lista paginata delle simulazioni di un utente */
  async findAll(
    userId: string,
    page = 1,
    limit = 10,
    q?: string,
    sort: keyof Prisma.SimulationOrderByWithRelationInput = 'createdAt',
    order: 'asc' | 'desc' = 'desc',
  ) {
    const where: Prisma.SimulationWhereInput = {
      userId,
      ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
    };

    const [total, data] = await this.prisma.$transaction([
      this.prisma.simulation.count({ where }),
      this.prisma.simulation.findMany({
        where,
        orderBy: { [sort]: order } as Prisma.SimulationOrderByWithRelationInput,
        skip: (page - 1) * limit,
        take: limit,
        include: { yearlyBreakdown: false },
      }),
    ]);

    return { total, data, page, limit };
  }

  /** Dettaglio simulazione + breakdown */
  async findOne(id: string, userId: string) {
    const sim = await this.prisma.simulation.findFirst({
      where: { id, userId },
      include: { yearlyBreakdown: true },
    });
    if (!sim) throw new NotFoundException('Simulazione non trovata');
    return sim;
  }

  /** Cancella simulazione (cascata YearlyResult) */
  remove(id: string, userId: string) {
    return this.prisma.simulation.delete({
      where: { id_userId: { id, userId } },
    });
  }
}
