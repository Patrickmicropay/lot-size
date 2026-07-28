import type { Instrument } from "../types";
import { CURRENCIES } from "../types";
import { useState, useCallback } from "react";

interface InstrumentsTableProps {
  instruments: Instrument[];
  onUpdate: (index: number, updated: Instrument) => void;
  onDelete: (index: number) => void;
  onAdd: () => void;
  onReset: () => void;
}

export default function InstrumentsTable({
  instruments,
  onUpdate,
  onDelete,
  onAdd,
  onReset,
}: InstrumentsTableProps) {
  const handleCellChange = useCallback(
    (index: number, field: keyof Instrument, value: number | string | null) => {
      const updated = { ...instruments[index] };
      if (field === "tickValue" && value === null) {
        (updated as Record<string, unknown>)[field] = null;
      } else if (field === "symbol" || field === "category" || field === "quoteCurrency") {
        (updated as Record<string, unknown>)[field] = value as string;
      } else {
        (updated as Record<string, unknown>)[field] = value as number;
      }
      onUpdate(index, updated);
    },
    [instruments, onUpdate],
  );

  return (
    <div className="card table-section">
      <div className="card-title">Instrument Specifications (Editable)</div>
      <p className="table-subtitle">
        Click any cell to edit. Changes are saved automatically to your browser.
      </p>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Symbol</th>
              <th>Category</th>
              <th>Contract Size</th>
              <th>Point/Pip Size</th>
              <th>Tick Size</th>
              <th>Tick Value</th>
              <th>Quote Currency</th>
              <th>Min Lot</th>
              <th>Max Lot</th>
              <th>Lot Step</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {instruments.map((inst, index) => (
              <InstrumentRow
                key={`${inst.symbol}-${index}`}
                inst={inst}
                index={index}
                canDelete={instruments.length > 1}
                onChange={handleCellChange}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-actions">
        <button className="btn btn-success" onClick={onAdd}>
          + Add Instrument
        </button>
        <button className="btn btn-warning" onClick={onReset}>
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}

interface InstrumentRowProps {
  inst: Instrument;
  index: number;
  canDelete: boolean;
  onChange: (
    index: number,
    field: keyof Instrument,
    value: number | string | null,
  ) => void;
  onDelete: (index: number) => void;
}

function InstrumentRow({
  inst,
  index,
  canDelete,
  onChange,
  onDelete,
}: InstrumentRowProps) {
  const [tickValueInput, setTickValueInput] = useState(
    inst.tickValue !== null ? String(inst.tickValue) : "",
  );

  const handleNumberChange = (
    field: keyof Instrument,
    value: string,
  ) => {
    if (value === "") {
      if (field === "tickValue") {
        setTickValueInput("");
        onChange(index, field, null);
      } else {
        onChange(index, field, 0);
      }
      return;
    }
    const num = parseFloat(value);
    if (!Number.isNaN(num)) {
      onChange(index, field, num);
    }
  };

  return (
    <tr>
      <td>
        <input type="number" value={index + 1} readOnly style={{ minWidth: 40 }} />
      </td>
      <td>
        <input
          type="text"
          value={inst.symbol}
          onChange={(e) => onChange(index, "symbol", e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          value={inst.category}
          onChange={(e) => onChange(index, "category", e.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.contractSize}
          onChange={(e) => handleNumberChange("contractSize", e.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.pointSize}
          onChange={(e) => handleNumberChange("pointSize", e.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.tickSize}
          onChange={(e) => handleNumberChange("tickSize", e.target.value)}
        />
      </td>
      <td>
        <input
          type="text"
          step="any"
          placeholder="Enter tick value"
          value={tickValueInput}
          onChange={(e) => {
            setTickValueInput(e.target.value);
            if (e.target.value === "") {
              onChange(index, "tickValue", null);
            } else {
              const num = parseFloat(e.target.value);
              if (!Number.isNaN(num)) {
                onChange(index, "tickValue", num);
              }
            }
          }}
        />
      </td>
      <td>
        <select
          value={inst.quoteCurrency}
          onChange={(e) =>
            onChange(index, "quoteCurrency", e.target.value)
          }
          style={{ minWidth: 80 }}
        >
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.minLot}
          onChange={(e) => handleNumberChange("minLot", e.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.maxLot}
          onChange={(e) => handleNumberChange("maxLot", e.target.value)}
        />
      </td>
      <td>
        <input
          type="number"
          step="any"
          value={inst.lotStep}
          onChange={(e) => handleNumberChange("lotStep", e.target.value)}
        />
      </td>
      <td>
        <button
          className="btn btn-danger"
          disabled={!canDelete}
          onClick={() => onDelete(index)}
          style={canDelete ? undefined : { opacity: 0.4, cursor: "not-allowed" }}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}
