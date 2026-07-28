import { CURRENCIES } from "../types";

interface CustomFieldsProps {
  visible: boolean;
  contractSize: number;
  pointSize: number;
  tickSize: number;
  tickValue: number;
  quoteCurrency: string;
  minLot: number;
  maxLot: number;
  lotStep: number;
  onChange: (field: string, value: number | string) => void;
}

export default function CustomFields({
  visible,
  contractSize,
  pointSize,
  tickSize,
  tickValue,
  quoteCurrency,
  minLot,
  maxLot,
  lotStep,
  onChange,
}: CustomFieldsProps) {
  return (
    <div className={`custom-fields${visible ? " visible" : ""}`}>
      <div className="custom-fields-grid">
        <div className="form-group">
          <label className="form-label">Contract Size</label>
          <input
            type="number"
            step="any"
            value={contractSize}
            onChange={(e) => onChange("contractSize", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Point/Pip Size</label>
          <input
            type="number"
            step="any"
            value={pointSize}
            onChange={(e) => onChange("pointSize", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Tick Size</label>
          <input
            type="number"
            step="any"
            value={tickSize}
            onChange={(e) => onChange("tickSize", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">
            Tick Value (optional, leave 0 to auto-calc)
          </label>
          <input
            type="number"
            step="any"
            value={tickValue}
            onChange={(e) => onChange("tickValue", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Quote Currency</label>
          <select
            value={quoteCurrency}
            onChange={(e) => onChange("quoteCurrency", e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Min Lot</label>
          <input
            type="number"
            step="any"
            value={minLot}
            onChange={(e) => onChange("minLot", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Max Lot</label>
          <input
            type="number"
            step="any"
            value={maxLot}
            onChange={(e) => onChange("maxLot", parseFloat(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Lot Step</label>
          <input
            type="number"
            step="any"
            value={lotStep}
            onChange={(e) => onChange("lotStep", parseFloat(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
}
