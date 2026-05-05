export interface BinInput {
  outerDiameterTop: number;
  innerDiameterTop: number;
  bottomDiameter: number;
  height: number;
  wallThickness: number;
  baseThickness: number;
  inclination: number;
  density: number;
}

export interface PoleInput {
  height: number;
  width: number;
  depth: number;
  pivotHeight: number;
  bracThickness: number;
  density: number;
}

export interface LoadingInput {
  trashMassKg: number;
  gravity: number;
}

export interface CalculationRequest {
  bin: BinInput;
  pole: PoleInput;
  loading: LoadingInput;
}

export interface CentroidResult {}
export interface CoMResult {}
export interface EquilibriumResult {}
export interface StabilityResult {}

export interface CalculationData {
  centroid?: CentroidResult;
  com?: CoMResult;
  equilibrium?: EquilibriumResult;
  stability?: StabilityResult;
}

export interface CalculationResponse {
  success: boolean;
  data: CalculationData | Record<string, never>;
}

export interface MaterialPreset {
  name: string;
  density: number;
}

export type ViewMode = 'desktop' | 'mobile';
export type ActiveTab = 'inputs' | 'results' | 'diagram';
