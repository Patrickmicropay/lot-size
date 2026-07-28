import type { CalculationInput, CalculationResult, Instrument } from "../types";

export function calculate(input: CalculationInput): CalculationResult {
  const empty: CalculationResult = {
    rawLot: "\u2014",
    roundedLot: "\u2014",
    actualRisk: "\u2014",
    slDistance: "\u2014",
    pointValue: "\u2014",
    warnings: [],
  };

  const { instrument: inst, accountCurrency, conversionRate, riskMode, riskAmount, accountBalance, riskPercent, slMode, entryPrice, stopLossPrice, slPoints: directSlPoints } = input;

  if (!inst) return empty;

  const slPoints = slMode === "points"
    ? directSlPoints
    : Math.abs(entryPrice - stopLossPrice) / inst.pointSize;

  const warnings: string[] = [];

  if (Number.isNaN(slPoints) || slPoints <= 0) {
    warnings.push(
      "Stop loss distance is zero \u2014 check your entry and SL prices.",
    );
  }

  let valuePerPointPerLot: number;
  const tickVal = inst.tickValue !== null && inst.tickValue !== undefined
    ? Number(inst.tickValue)
    : null;

  if (tickVal !== null && tickVal > 0 && inst.tickSize > 0) {
    valuePerPointPerLot = (tickVal / inst.tickSize) * inst.pointSize;
  } else {
    valuePerPointPerLot = inst.contractSize * inst.pointSize;
  }

  if (inst.quoteCurrency !== accountCurrency && slPoints > 0) {
    if (conversionRate <= 0) {
      warnings.push("Conversion rate must be greater than zero.");
      return { ...empty, slDistance: slPoints.toFixed(2), warnings };
    }
    valuePerPointPerLot = valuePerPointPerLot / conversionRate;
  }

  if (slPoints <= 0 || valuePerPointPerLot <= 0) {
    if (inst.category && inst.category.includes("synthetic")) {
      warnings.push(syntheticWarning);
    }
    return {
      ...empty,
      slDistance: slPoints > 0 ? slPoints.toFixed(2) : "0.00",
      pointValue: valuePerPointPerLot.toFixed(4),
      warnings,
    };
  }

  const risk = riskMode === "percent"
    ? accountBalance * (riskPercent / 100)
    : riskAmount;

  const rawLotSize = risk / (slPoints * valuePerPointPerLot);

  let roundedLotSize = Math.floor(rawLotSize / inst.lotStep) * inst.lotStep;
  roundedLotSize = Math.round(roundedLotSize * 100) / 100;

  const actualRisk = roundedLotSize * slPoints * valuePerPointPerLot;

  if (roundedLotSize < inst.minLot) {
    warnings.push(
      `Calculated lot size (${roundedLotSize.toFixed(2)}) is below the instrument's minimum (${inst.minLot.toFixed(2)}). Consider increasing your risk or using a wider stop loss.`,
    );
  }

  if (roundedLotSize > inst.maxLot) {
    warnings.push(
      `Calculated lot size exceeds the maximum (${inst.maxLot.toFixed(2)}). Reduce risk or tighten stop loss.`,
    );
  }

  if (inst.category && inst.category.includes("synthetic")) {
    warnings.push(syntheticWarning);
  }

  return {
    rawLot: rawLotSize.toFixed(6),
    roundedLot: roundedLotSize.toFixed(2),
    actualRisk: actualRisk.toFixed(2),
    slDistance: slPoints.toFixed(2),
    pointValue: valuePerPointPerLot.toFixed(4),
    warnings,
  };
}

export function getCustomInstrument(
  fields: Omit<Instrument, "symbol" | "category">,
): Instrument {
  return {
    symbol: "Custom",
    category: "custom",
    ...fields,
  };
}

export function getSLDistanceDisplay(
  slMode: "price" | "points",
  entryPrice: number,
  stopLossPrice: number,
  pointSize: number,
): string {
  if (slMode !== "price") return "";
  const distance = Math.abs(entryPrice - stopLossPrice);
  if (Number.isNaN(distance)) return "";
  if (pointSize > 0 && distance > 0) {
    const points = distance / pointSize;
    return `${distance.toFixed(6)} (${points.toFixed(2)} points)`;
  }
  return distance.toFixed(6);
}

const syntheticWarning =
  "\u26A0 Synthetic Index selected. Contract specifications for synthetic indices vary by broker and account type. Verify the contract size, tick size, and tick value in your MT5 terminal (Market Watch \u2192 right-click symbol \u2192 Specification \u2192 Contract specification tab) before placing any trade.";
