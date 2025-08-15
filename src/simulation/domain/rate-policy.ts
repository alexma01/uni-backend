import { InvestmentType, RiskProfile } from './enums';

export abstract class RatePolicy {
  abstract expectedRate(type: InvestmentType, risk: RiskProfile): number;
}

// Implementazione di default (aperta ad estensioni, non a modifiche)
export class DefaultRatePolicy extends RatePolicy {
  expectedRate(type: InvestmentType, risk: RiskProfile): number {
    if (type === InvestmentType.Stocks)
      return risk === RiskProfile.High ? 0.12 : 0.08;
    if (type === InvestmentType.Bonds)
      return risk === RiskProfile.Low ? 0.03 : 0.05;
    if (type === InvestmentType.Etf) return 0.06;
    return 0.04;
  }
}
