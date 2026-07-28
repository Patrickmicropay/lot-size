import type { RiskMode, SLMode, Currency } from "../types";

interface ParametersPanelProps {
  accountCurrency: Currency;
  conversionVisible: boolean;
  conversionRate: number;
  conversionLabel: string;
  riskMode: RiskMode;
  riskAmount: number;
  accountBalance: number;
  riskPercent: number;
  slMode: SLMode;
  entryPrice: number;
  stopLossPrice: number;
  slDistanceDisplay: string;
  slPoints: number;
  onAccountCurrencyChange: (value: Currency) => void;
  onRiskModeChange: (value: RiskMode) => void;
  onRiskAmountChange: (value: number) => void;
  onAccountBalanceChange: (value: number) => void;
  onRiskPercentChange: (value: number) => void;
  onSLModeChange: (value: SLMode) => void;
  onEntryPriceChange: (value: number) => void;
  onStopLossPriceChange: (value: number) => void;
  onSlPointsChange: (value: number) => void;
}

export default function ParametersPanel({
  accountCurrency,
  conversionVisible,
  conversionRate,
  conversionLabel,
  riskMode,
  riskAmount,
  accountBalance,
  riskPercent,
  slMode,
  entryPrice,
  stopLossPrice,
  slDistanceDisplay,
  slPoints,
  onAccountCurrencyChange,
  onRiskModeChange,
  onRiskAmountChange,
  onAccountBalanceChange,
  onRiskPercentChange,
  onSLModeChange,
  onEntryPriceChange,
  onStopLossPriceChange,
  onSlPointsChange,
}: ParametersPanelProps) {
  return (
    <>
      <div className="form-group">
        <label className="form-label" htmlFor="accountCurrency">
          2. Account Currency
        </label>
        <select
          id="accountCurrency"
          value={accountCurrency}
          onChange={(e) => onAccountCurrencyChange(e.target.value as Currency)}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="JPY">JPY</option>
          <option value="AUD">AUD</option>
          <option value="CAD">CAD</option>
          <option value="CHF">CHF</option>
          <option value="NZD">NZD</option>
        </select>
      </div>

      {conversionVisible && (
        <div className="conversion-info-row">
          <span className="conversion-info-text">
            1 {accountCurrency} = {conversionRate.toFixed(4)} {conversionLabel}
          </span>
          <span className="tooltip-wrapper">
            <span className="tooltip-icon">&#9432;</span>
            <span className="tooltip-popup">
              Live exchange rate fetched automatically from frankfurter.app.
              The pip/point value is converted from the instrument's quote
              currency into your account currency using this rate.
            </span>
          </span>
        </div>
      )}

      <div className="card-title" style={{ marginTop: 20 }}>
        3. Risk Parameters
      </div>

      <div className="segmented-control">
        <input
          type="radio"
          name="riskMode"
          id="riskModeFixed"
          value="fixed"
          checked={riskMode === "fixed"}
          onChange={() => onRiskModeChange("fixed")}
        />
        <label htmlFor="riskModeFixed">Fixed Amount</label>
        <input
          type="radio"
          name="riskMode"
          id="riskModePercent"
          value="percent"
          checked={riskMode === "percent"}
          onChange={() => onRiskModeChange("percent")}
        />
        <label htmlFor="riskModePercent">% of Balance</label>
      </div>

      {riskMode === "fixed" ? (
        <div className="form-group">
          <label className="form-label" htmlFor="riskAmount">
            Risk Amount ({accountCurrency})
          </label>
          <input
            id="riskAmount"
            type="number"
            step="any"
            value={riskAmount}
            onChange={(e) => onRiskAmountChange(parseFloat(e.target.value))}
          />
        </div>
      ) : (
        <>
          <div className="form-group">
            <label className="form-label" htmlFor="accountBalance">
              Account Balance ({accountCurrency})
            </label>
            <input
              id="accountBalance"
              type="number"
              step="any"
              value={accountBalance}
              onChange={(e) =>
                onAccountBalanceChange(parseFloat(e.target.value))
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="riskPercent">
              Risk %
            </label>
            <input
              id="riskPercent"
              type="number"
              step="any"
              value={riskPercent}
              min={0}
              max={100}
              onChange={(e) =>
                onRiskPercentChange(parseFloat(e.target.value))
              }
            />
          </div>
        </>
      )}

      <div className="card-title" style={{ marginTop: 20 }}>
        4. Stop Loss Parameters
      </div>

      <div className="segmented-control">
        <input
          type="radio"
          name="slMode"
          id="slModePrice"
          value="price"
          checked={slMode === "price"}
          onChange={() => onSLModeChange("price")}
        />
        <label htmlFor="slModePrice">Entry &amp; SL Prices</label>
        <input
          type="radio"
          name="slMode"
          id="slModePoints"
          value="points"
          checked={slMode === "points"}
          onChange={() => onSLModeChange("points")}
        />
        <label htmlFor="slModePoints">SL in Points/Pips</label>
      </div>

      {slMode === "price" ? (
        <>
          <div className="form-group">
            <label className="form-label" htmlFor="entryPrice">
              Entry Price
            </label>
            <input
              id="entryPrice"
              type="number"
              step="any"
              value={entryPrice}
              onChange={(e) => onEntryPriceChange(parseFloat(e.target.value))}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="stopLossPrice">
              Stop Loss Price
            </label>
            <input
              id="stopLossPrice"
              type="number"
              step="any"
              value={stopLossPrice}
              onChange={(e) =>
                onStopLossPriceChange(parseFloat(e.target.value))
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label">SL Distance</label>
            <input
              type="text"
              readOnly
              value={slDistanceDisplay}
              placeholder={"\u2014"}
            />
          </div>
        </>
      ) : (
        <div className="form-group">
          <label className="form-label" htmlFor="slPoints">
            SL Distance (Points/Pips)
          </label>
          <input
            id="slPoints"
            type="number"
            step="any"
            value={slPoints}
            onChange={(e) => onSlPointsChange(parseFloat(e.target.value))}
          />
        </div>
      )}
    </>
  );
}
