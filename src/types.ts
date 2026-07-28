export interface Instrument {
  symbol: string;
  category: string;
  contractSize: number;
  pointSize: number;
  tickSize: number;
  tickValue: number | null;
  quoteCurrency: string;
  minLot: number;
  maxLot: number;
  lotStep: number;
}

export const CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "AUD",
  "CAD",
  "CHF",
  "NZD",
] as const;

export type Currency = (typeof CURRENCIES)[number];

export type RiskMode = "fixed" | "percent";

export type SLMode = "price" | "points";

export interface CalculationInput {
  instrument: Instrument;
  accountCurrency: Currency;
  conversionRate: number;
  riskMode: RiskMode;
  riskAmount: number;
  accountBalance: number;
  riskPercent: number;
  slMode: SLMode;
  entryPrice: number;
  stopLossPrice: number;
  slPoints: number;
}

export interface CalculationResult {
  rawLot: string;
  roundedLot: string;
  actualRisk: string;
  slDistance: string;
  pointValue: string;
  warnings: string[];
}
