import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type RiskProfile = 'low' | 'medium' | 'high';
type InvestmentType = 'stocks' | 'bonds' | 'etf';

function randomFloat(min: number, max: number, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getReturnRate(risk: RiskProfile): number {
  switch (risk) {
    case 'low':
      return randomFloat(0.03, 0.05);
    case 'medium':
      return randomFloat(0.05, 0.08);
    case 'high':
      return randomFloat(0.08, 0.12);
  }
}

async function seed() {
  const users = [
    { email: 'demo@demo.io', name: 'Demo', password: 'demo123' },
    { email: 'alice@finsim.io', name: 'Alice', password: 'alice123' },
    { email: 'bob@finsim.io', name: 'Bob', password: 'bob123' },
  ];

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        passwordHash: await bcrypt.hash(u.password, 10),
      },
    });

    // generate 5 simulations per user
    for (let i = 0; i < 5; i++) {
      const initialAmount = randomFloat(5000, 50000, 2);
      const durationYears = randomInt(3, 30);
      const investmentType: InvestmentType = (
        ['stocks', 'bonds', 'etf'] as InvestmentType[]
      )[randomInt(0, 2)];
      const riskProfile: RiskProfile = (
        ['low', 'medium', 'high'] as RiskProfile[]
      )[randomInt(0, 2)];
      const expectedReturnRate = getReturnRate(riskProfile); // yearly CAGR
      const finalAmount = parseFloat(
        (
          initialAmount * Math.pow(1 + expectedReturnRate, durationYears)
        ).toFixed(2),
      );

      // build yearly breakdown
      const yearlyBreakdown = [] as { year: number; value: number }[];
      for (let y = 1; y <= durationYears; y++) {
        const value = parseFloat(
          (initialAmount * Math.pow(1 + expectedReturnRate, y)).toFixed(2),
        );
        yearlyBreakdown.push({ year: y, value });
      }

      await prisma.simulation.create({
        data: {
          title: `Simulation ${i + 1} - ${investmentType} (${riskProfile})`,
          userId: user.id,
          initialAmount,
          durationYears,
          investmentType,
          riskProfile,
          expectedReturnRate,
          finalAmount,
          yearlyBreakdown: {
            create: yearlyBreakdown,
          },
        },
      });
    }

    console.log(`Seeded simulations for → ${user.email}`);
  }
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma
      .$disconnect()
      .then(() => {
        console.log('Disconnected from Prisma');
      })
      .catch((err) => {
        console.error('Error disconnecting from Prisma:', err);
      });
  });
