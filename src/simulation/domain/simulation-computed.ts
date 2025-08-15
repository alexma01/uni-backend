import { InvestmentType, RiskProfile } from './enums';

export class BreakdownPoint {
  constructor(
    public readonly year: number,
    public readonly value: number,
  ) {}
}

export class SimulationComputed {
  constructor(
    public readonly title: string,
    public readonly initialAmount: number,
    public readonly durationYears: number,
    public readonly investmentType: InvestmentType,
    public readonly riskProfile: RiskProfile,
    public readonly expectedReturnRate: number,
    public readonly finalAmount: number,
    public readonly yearlyBreakdown: BreakdownPoint[],
  ) {}

  toJSON() {
    return {
      title: this.title,
      initialAmount: this.initialAmount,
      durationYears: this.durationYears,
      investmentType: this.investmentType,
      riskProfile: this.riskProfile,
      expectedReturnRate: this.expectedReturnRate,
      finalAmount: this.finalAmount,
      yearlyBreakdown: this.yearlyBreakdown.map((p) => ({
        year: p.year,
        value: p.value,
      })),
    };
  }
}
