import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from "react";
import type { Instrument } from "../types";

interface InstrumentSearchProps {
  instruments: Instrument[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

export default function InstrumentSearch({
  instruments,
  selectedValue,
  onSelect,
}: InstrumentSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sorted = [...instruments].sort((a, b) =>
    a.symbol.localeCompare(b.symbol),
  );

  const filtered = searchText
    ? sorted.filter((i) =>
        i.symbol.toLowerCase().includes(searchText.toLowerCase()),
      )
    : sorted;

  const displayValue =
    selectedValue === "__custom__"
      ? "Custom..."
      : selectedValue === ""
        ? ""
        : selectedValue;

  const handleSelect = useCallback(
    (value: string) => {
      onSelect(value);
      setIsOpen(false);
      setSearchText("");
      setHighlightIndex(-1);
      inputRef.current?.blur();
    },
    [onSelect],
  );

  const open = useCallback(() => {
    setIsOpen(true);
    setHighlightIndex(-1);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setHighlightIndex(-1);
    setSearchText("");
  }, []);

  const moveHighlight = useCallback(
    (direction: "up" | "down") => {
      const max = filtered.length;
      setHighlightIndex((prev) => {
        if (direction === "down") {
          return prev < max - 1 ? prev + 1 : prev;
        }
        return prev > -1 ? prev - 1 : -1;
      });
    },
    [filtered.length],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!isOpen) open();
        moveHighlight("down");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!isOpen) open();
        moveHighlight("up");
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (isOpen && highlightIndex >= 0 && highlightIndex < filtered.length) {
          handleSelect(filtered[highlightIndex].symbol);
        }
      } else if (e.key === "Escape") {
        close();
      }
    },
    [isOpen, highlightIndex, filtered, open, moveHighlight, handleSelect, close],
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        close();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [close]);

  const highlightText = (text: string) => {
    if (!searchText) return text;
    const idx = text.toLowerCase().indexOf(searchText.toLowerCase());
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark>{text.slice(idx, idx + searchText.length)}</mark>
        {text.slice(idx + searchText.length)}
      </>
    );
  };

  return (
    <div className="searchable-select" ref={wrapperRef}>
      <input
        ref={inputRef}
        type="text"
        placeholder="Search or select instrument..."
        autoComplete="off"
        value={isOpen && searchText !== "" ? searchText : displayValue}
        onChange={(e) => {
          setSearchText(e.target.value);
          setIsOpen(true);
          setHighlightIndex(-1);
        }}
        onFocus={() => {
          open();
          inputRef.current?.select();
        }}
        onBlur={() => {
          setTimeout(() => {
            if (isOpen) {
              const active = document.activeElement;
              if (!wrapperRef.current?.contains(active)) {
                close();
              }
            }
          }, 200);
        }}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <div className="searchable-dropdown open">
          {filtered.length === 0 && searchText ? (
            <div
              className="searchable-item"
              style={{ color: "var(--text-muted)", cursor: "default" }}
            >
              No instruments match "{searchText}"
            </div>
          ) : (
            filtered.map((inst, i) => (
              <div
                key={inst.symbol}
                className={`searchable-item${i === highlightIndex ? " active" : ""}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(inst.symbol);
                }}
                onMouseEnter={() => setHighlightIndex(i)}
              >
                {highlightText(inst.symbol)}
              </div>
            ))
          )}
          <div className="searchable-separator" />
          <div
            className="searchable-item"
            onMouseDown={(e) => {
              e.preventDefault();
              handleSelect("__custom__");
            }}
          >
            Custom...
          </div>
        </div>
      )}
    </div>
  );
}
