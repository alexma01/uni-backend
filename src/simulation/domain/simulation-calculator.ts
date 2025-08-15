import { Injectable } from '@nestjs/common';
import { RatePolicy } from './rate-policy';
import { SimulationComputed, BreakdownPoint } from './simulation-computed';
import { InvestmentType, RiskProfile } from './enums';

// DTO d’ingresso atteso
export type ComputeInput = {
  title: string;
  initialAmount: number;
  durationYears: number;
  investmentType: InvestmentType;
  riskProfile: RiskProfile;
};

@Injectable()
export class SimulationCalculator {
  constructor(private readonly policy: RatePolicy) {}

  compute(input: ComputeInput): SimulationComputed {
    const rate = this.policy.expectedRate(
      input.investmentType,
      input.riskProfile,
    );
    const finalAmount = this.compound(
      input.initialAmount,
      rate,
      input.durationYears,
    );
    const yearly = Array.from(
      { length: input.durationYears },
      (_, i) =>
        new BreakdownPoint(
          i + 1,
          this.compound(input.initialAmount, rate, i + 1),
        ),
    );
    return new SimulationComputed(
      input.title,
      input.initialAmount,
      input.durationYears,
      input.investmentType,
      input.riskProfile,
      rate,
      finalAmount,
      yearly,
    );
  }

  private compound(principal: number, rate: number, years: number): number {
    return Number((principal * Math.pow(1 + rate, years)).toFixed(2));
  }
}
