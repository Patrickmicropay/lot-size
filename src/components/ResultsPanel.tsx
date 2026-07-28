import type { CalculationResult } from "../types";

interface ResultsPanelProps {
  result: CalculationResult;
}

export default function ResultsPanel({ result }: ResultsPanelProps) {
  return (
    <div>
      <div className="card results-card">
        <div className="card-title">Results</div>
        <div className="result-item">
          <span className="result-label">Raw Lot Size</span>
          <span className="result-value">{result.rawLot}</span>
        </div>
        <div className="result-item">
          <span className="result-label">Rounded Lot Size</span>
          <span className="result-value">{result.roundedLot}</span>
        </div>
        <div className="result-item">
          <span className="result-label">Actual Risk at Rounded Size</span>
          <span className="result-value">{result.actualRisk}</span>
        </div>
        <div className="result-item">
          <span className="result-label">SL Distance</span>
          <span className="result-value">{result.slDistance}</span>
        </div>
        <div className="result-item">
          <span className="result-label">Point Value per Lot</span>
          <span className="result-value">{result.pointValue}</span>
        </div>
      </div>
      {result.warnings.length > 0 && (
        <div className="warnings-section">
          <ul>
            {result.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
