import { useState, useMemo, useEffect, useCallback } from "react";
import type { Instrument, RiskMode, SLMode, Currency, CalculationInput, CalculationResult } from "./types";
import { defaultCustomFields, defaultInstruments } from "./data/defaults";
import { calculate, getCustomInstrument, getSLDistanceDisplay } from "./utils/calculation";
import { useInstrumentsStore } from "./store";
import InstrumentSearch from "./components/InstrumentSearch";
import CustomFields from "./components/CustomFields";
import ParametersPanel from "./components/ParametersPanel";
import ResultsPanel from "./components/ResultsPanel";
import InstrumentsTable from "./components/InstrumentsTable";

const RATE_CACHE_PREFIX = "mt5_fx_rate_";
const RATE_CACHE_TTL = 600000;

function getCachedRate(accountCurrency: string, quoteCurrency: string): number | null {
  try {
    const key = RATE_CACHE_PREFIX + accountCurrency + "_" + quoteCurrency;
    const entry = localStorage.getItem(key);
    if (!entry) return null;
    const parsed = JSON.parse(entry);
    if (Date.now() - parsed.t > RATE_CACHE_TTL) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed.r;
  } catch {
    return null;
  }
}

function setCachedRate(accountCurrency: string, quoteCurrency: string, rate: number): void {
  try {
    const key = RATE_CACHE_PREFIX + accountCurrency + "_" + quoteCurrency;
    localStorage.setItem(key, JSON.stringify({ r: rate, t: Date.now() }));
  } catch {
    // ignore
  }
}

async function fetchRate(accountCurrency: Currency, quoteCurrency: string): Promise<number | null> {
  const cached = getCachedRate(accountCurrency, quoteCurrency);
  if (cached !== null) return cached;

  try {
    const res = await fetch(
      `https://api.frankfurter.app/latest?from=${accountCurrency}&to=${quoteCurrency}`,
    );
    if (!res.ok) return null;
    const data = await res.json();
    const rate = data?.rates?.[quoteCurrency];
    if (typeof rate === "number" && rate > 0) {
      setCachedRate(accountCurrency, quoteCurrency, rate);
      return rate;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const instruments = useInstrumentsStore((s) => s.instruments);
  const setInstruments = useInstrumentsStore((s) => s.setInstruments);
  const selectedValue = useInstrumentsStore((s) => s.selectedValue);
  const setSelectedValue = useInstrumentsStore((s) => s.setSelectedValue);
  const showTable = useInstrumentsStore((s) => s.showTable);
  const toggleShowTable = useInstrumentsStore((s) => s.toggleShowTable);

  const [customFields, setCustomFields] = useState(defaultCustomFields);
  const [accountCurrency, setAccountCurrency] = useState<Currency>("USD");
  const [conversionRate, setConversionRate] = useState(1);
  const [riskMode, setRiskMode] = useState<RiskMode>("fixed");
  const [riskAmount, setRiskAmount] = useState(100);
  const [accountBalance, setAccountBalance] = useState(10000);
  const [riskPercent, setRiskPercent] = useState(1);
  const [slMode, setSLMode] = useState<SLMode>("price");
  const [entryPrice, setEntryPrice] = useState(1.05);
  const [stopLossPrice, setStopLossPrice] = useState(1.045);
  const [slPoints, setSlPoints] = useState(50);

  const selectedInstrument = useMemo<Instrument | null>(() => {
    if (selectedValue === "__custom__") {
      return getCustomInstrument(customFields);
    }
    return instruments.find((i) => i.symbol === selectedValue) ?? null;
  }, [selectedValue, customFields, instruments]);

  const conversionVisible = useMemo(() => {
    if (!selectedInstrument) return false;
    return selectedInstrument.quoteCurrency !== accountCurrency;
  }, [selectedInstrument, accountCurrency]);

  const conversionRateLabel = useMemo(() => {
    if (!selectedInstrument) return "";
    return selectedInstrument.quoteCurrency;
  }, [selectedInstrument]);

  useEffect(() => {
    if (!conversionVisible || !selectedInstrument) return;

    const quoteCurrency = selectedInstrument.quoteCurrency;

    const cached = getCachedRate(accountCurrency, quoteCurrency);
    if (cached !== null) {
      setConversionRate(cached);
      return;
    }

    let cancelled = false;

    fetchRate(accountCurrency, quoteCurrency).then((rate) => {
      if (cancelled) return;
      if (rate !== null) {
        setConversionRate(rate);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [conversionVisible, selectedInstrument, accountCurrency]);

  const slDistanceDisplay = useMemo(() => {
    if (slMode !== "price") return "";
    const pointSize = selectedInstrument?.pointSize ?? 0;
    return getSLDistanceDisplay(slMode, entryPrice, stopLossPrice, pointSize);
  }, [slMode, entryPrice, stopLossPrice, selectedInstrument]);

  const result = useMemo<CalculationResult>(() => {
    if (!selectedInstrument) {
      return {
        rawLot: "\u2014",
        roundedLot: "\u2014",
        actualRisk: "\u2014",
        slDistance: "\u2014",
        pointValue: "\u2014",
        warnings: [],
      };
    }
    const input: CalculationInput = {
      instrument: selectedInstrument,
      accountCurrency,
      conversionRate,
      riskMode,
      riskAmount,
      accountBalance,
      riskPercent,
      slMode,
      entryPrice,
      stopLossPrice,
      slPoints,
    };
    return calculate(input);
  }, [
    selectedInstrument,
    accountCurrency,
    conversionRate,
    riskMode,
    riskAmount,
    accountBalance,
    riskPercent,
    slMode,
    entryPrice,
    stopLossPrice,
    slPoints,
  ]);

  const handleCustomFieldChange = useCallback(
    (field: string, value: number | string) => {
      setCustomFields((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleInstrumentUpdate = useCallback(
    (index: number, updated: Instrument) => {
      setInstruments(instruments.map((inst, i) => (i === index ? updated : inst)));
    },
    [instruments, setInstruments],
  );

  const handleInstrumentDelete = useCallback(
    (index: number) => {
      if (instruments.length <= 1) return;
      setInstruments(instruments.filter((_, i) => i !== index));
    },
    [instruments, setInstruments],
  );

  const handleInstrumentAdd = useCallback(() => {
    const newInst: Instrument = {
      symbol: "NEW",
      category: "forex",
      contractSize: 100000,
      pointSize: 0.0001,
      tickSize: 0.00001,
      tickValue: 1.0,
      quoteCurrency: "USD",
      minLot: 0.01,
      maxLot: 100,
      lotStep: 0.01,
    };
    setInstruments([...instruments, newInst]);
  }, [instruments, setInstruments]);

  const handleReset = useCallback(() => {
    if (confirm("Reset all instruments to default values? This cannot be undone.")) {
      setInstruments([...defaultInstruments]);
    }
  }, [setInstruments]);

  return (
    <div className="container">
      <header>
        <h1>MJ's MT5 Lot Size Calculator</h1>
      </header>

      <div className="main-grid">
        <div className="card">
          <div className="card-title">Input Parameters</div>

          <div className="form-group">
            <label className="form-label">1. Instrument</label>
            <InstrumentSearch
              instruments={instruments}
              selectedValue={selectedValue}
              onSelect={setSelectedValue}
            />
          </div>

          <CustomFields
            visible={selectedValue === "__custom__"}
            contractSize={customFields.contractSize}
            pointSize={customFields.pointSize}
            tickSize={customFields.tickSize}
            tickValue={customFields.tickValue ?? 0}
            quoteCurrency={customFields.quoteCurrency}
            minLot={customFields.minLot}
            maxLot={customFields.maxLot}
            lotStep={customFields.lotStep}
            onChange={handleCustomFieldChange}
          />

          <ParametersPanel
            accountCurrency={accountCurrency}
            conversionVisible={conversionVisible}
            conversionRate={conversionRate}
            conversionLabel={conversionRateLabel}
            riskMode={riskMode}
            riskAmount={riskAmount}
            accountBalance={accountBalance}
            riskPercent={riskPercent}
            slMode={slMode}
            entryPrice={entryPrice}
            stopLossPrice={stopLossPrice}
            slDistanceDisplay={slDistanceDisplay}
            slPoints={slPoints}
            onAccountCurrencyChange={setAccountCurrency}
            onRiskModeChange={setRiskMode}
            onRiskAmountChange={setRiskAmount}
            onAccountBalanceChange={setAccountBalance}
            onRiskPercentChange={setRiskPercent}
            onSLModeChange={setSLMode}
            onEntryPriceChange={setEntryPrice}
            onStopLossPriceChange={setStopLossPrice}
            onSlPointsChange={setSlPoints}
          />
        </div>

        <ResultsPanel result={result} />
      </div>

      <div className="toggle-table-row">
        <button className="btn btn-toggle-table" onClick={toggleShowTable}>
          {showTable ? "Hide" : "Edit"} Instrument Specifications
        </button>
      </div>

      {showTable && (
        <InstrumentsTable
          instruments={instruments}
          onUpdate={handleInstrumentUpdate}
          onDelete={handleInstrumentDelete}
          onAdd={handleInstrumentAdd}
          onReset={handleReset}
        />
      )}

      <footer>
        <p>
          Always verify contract specifications directly in your broker's MT5
          terminal: Market Watch right-click symbol Specification "Contract
          specification" tab. Confirm the Contract Size, Tick Size, and Tick
          Value before trading.
        </p>
        <p>
          Point/pip terminology varies by instrument: Forex (5-digit brokers):
          1 pip = 10 MT5 points. XAUUSD: 1 point = 0.01. Synthetic indices: use
          the Tick Size from MT5 specification.
        </p>
      </footer>
    </div>
  );
}
