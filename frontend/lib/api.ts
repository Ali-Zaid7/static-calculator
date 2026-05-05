import axios from 'axios';

import type {
  BinInput,
  CalculationRequest,
  CalculationResponse,
  LoadingInput,
  PoleInput,
} from './types';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

function toSnakeCaseBin(bin: BinInput) {
  return {
    outer_diameter_top: bin.outerDiameterTop,
    inner_diameter_top: bin.innerDiameterTop,
    bottom_diameter:    bin.bottomDiameter,
    height:             bin.height,
    wall_thickness:     bin.wallThickness,
    base_thickness:     bin.baseThickness,
    inclination_deg:    bin.inclination,
    density:            bin.density,
  };
}

function toSnakeCasePole(pole: PoleInput) {
  return {
    height:         pole.height,
    width:          pole.width,
    depth:          pole.depth,
    pivot_height:   pole.pivotHeight,
    brac_thickness: pole.bracThickness,
    density:        pole.density,
  };
}

function toSnakeCaseLoading(loading: LoadingInput) {
  return {
    trash_mass_kg: loading.trashMassKg,
    gravity:       loading.gravity,
  };
}

export async function calculateAll(
  bin: BinInput,
  pole: PoleInput,
  loading: LoadingInput,
): Promise<CalculationResponse> {
  const body = {
    bin:     toSnakeCaseBin(bin),
    pole:    toSnakeCasePole(pole),
    loading: toSnakeCaseLoading(loading),
  } satisfies {
    bin: ReturnType<typeof toSnakeCaseBin>;
    pole: ReturnType<typeof toSnakeCasePole>;
    loading: ReturnType<typeof toSnakeCaseLoading>;
  };
  const response = await api.post<CalculationResponse>('/calculate', body);
  return response.data;
}

export type { CalculationRequest };
