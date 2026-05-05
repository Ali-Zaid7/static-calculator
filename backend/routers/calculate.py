from fastapi import APIRouter

from models.input_models import CalculationRequest

router = APIRouter()


@router.post("/calculate")
def calculate(request: CalculationRequest):
    return {"success": True, "data": {}}
