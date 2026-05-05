import { create } from 'zustand';

import { DEFAULT_BIN, DEFAULT_LOADING, DEFAULT_POLE } from './constants';
import type {
  ActiveTab,
  BinInput,
  CalculationResponse,
  LoadingInput,
  PoleInput,
  ViewMode,
} from './types';

interface StaticsState {
  binInputs: BinInput;
  poleInputs: PoleInput;
  loadingInputs: LoadingInput;
  results: CalculationResponse | null;

  viewMode: ViewMode;
  activeTab: ActiveTab;
  isARActive: boolean;
  isComparisonMode: boolean;
  isGeminiOpen: boolean;

  setBinInputs: (next: Partial<BinInput>) => void;
  setPoleInputs: (next: Partial<PoleInput>) => void;
  setLoadingInputs: (next: Partial<LoadingInput>) => void;
  setBinMaterial: (presetName: string) => void;
  setPoleMaterial: (presetName: string) => void;
  setResults: (results: CalculationResponse | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveTab: (tab: ActiveTab) => void;
  toggleAR: () => void;
  toggleComparisonMode: () => void;
  toggleGemini: () => void;
}

export const useStore = create<StaticsState>(() => ({
  binInputs:     { ...DEFAULT_BIN },
  poleInputs:    { ...DEFAULT_POLE },
  loadingInputs: { ...DEFAULT_LOADING },
  results:       null,

  viewMode:         'desktop',
  activeTab:        'inputs',
  isARActive:       false,
  isComparisonMode: false,
  isGeminiOpen:     false,

  setBinInputs:         () => {},
  setPoleInputs:        () => {},
  setLoadingInputs:     () => {},
  setBinMaterial:       () => {},
  setPoleMaterial:      () => {},
  setResults:           () => {},
  setViewMode:          () => {},
  setActiveTab:         () => {},
  toggleAR:             () => {},
  toggleComparisonMode: () => {},
  toggleGemini:         () => {},
}));
