import type { BinInput, LoadingInput, PoleInput } from './types';

export const DEFAULT_BIN: BinInput = {
  outerDiameterTop: 610,
  innerDiameterTop: 572,
  bottomDiameter:   550,
  height:           850,
  wallThickness:    5.5,
  baseThickness:    6.5,
  inclination:      22,
  density:          955,
};

export const DEFAULT_POLE: PoleInput = {
  height:        1100,
  width:         90,
  depth:         90,
  pivotHeight:   650,
  bracThickness: 45,
  density:       550,
};

export const DEFAULT_LOADING: LoadingInput = {
  trashMassKg: 25,
  gravity:     9.81,
};

export const MATERIAL_PRESETS: Record<string, number> = {
  'HDPE Plastic':            955,
  'Mild Steel':              7850,
  'Aluminum':                2700,
  'Pressure-Treated Timber': 550,
  'Cast Iron':               7200,
  'Custom':                  0,
};
