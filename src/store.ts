import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Instrument } from "./types";
import { defaultInstruments } from "./data/defaults";

interface InstrumentsState {
  instruments: Instrument[];
  selectedValue: string;
  showTable: boolean;
  setInstruments: (instruments: Instrument[]) => void;
  setSelectedValue: (value: string) => void;
  toggleShowTable: () => void;
}

export const useInstrumentsStore = create<InstrumentsState>()(
  persist(
    (set) => ({
      instruments: defaultInstruments,
      selectedValue: "",
      showTable: false,
      setInstruments: (instruments) => set({ instruments }),
      setSelectedValue: (selectedValue) => set({ selectedValue }),
      toggleShowTable: () => set((s) => ({ showTable: !s.showTable })),
    }),
    {
      name: "mt5-lot-calc-store",
      partialize: (state) => ({
        instruments: state.instruments,
        selectedValue: state.selectedValue,
      }),
    },
  ),
);
