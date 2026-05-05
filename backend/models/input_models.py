from pydantic import BaseModel, Field


class BinInput(BaseModel):
    outer_diameter_top: float = Field(610, ge=100, le=2000)
    inner_diameter_top: float = Field(572, ge=100, le=2000)
    bottom_diameter: float = Field(550, ge=100, le=2000)
    height: float = Field(850, ge=100, le=5000)
    wall_thickness: float = Field(5.5, ge=1, le=50)
    base_thickness: float = Field(6.5, ge=1, le=50)
    inclination_deg: float = Field(22, ge=0, le=45)
    density: float = Field(955, ge=100, le=20000)


class PoleInput(BaseModel):
    height: float = Field(1100, ge=100, le=5000)
    width: float = Field(90, ge=10, le=500)
    depth: float = Field(90, ge=10, le=500)
    pivot_height: float = Field(650, ge=0, le=5000)
    brac_thickness: float = Field(45, ge=5, le=200)
    density: float = Field(550, ge=100, le=20000)


class LoadingInput(BaseModel):
    trash_mass_kg: float = Field(25, ge=0, le=500)
    gravity: float = Field(9.81, ge=9, le=10)


class CalculationRequest(BaseModel):
    bin: BinInput
    pole: PoleInput
    loading: LoadingInput
