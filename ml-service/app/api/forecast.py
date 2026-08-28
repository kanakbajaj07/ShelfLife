from fastapi import APIRouter, HTTPException
from app.schemas.forecast import ForecastRequest
from app.ml.forecast_model import model

router = APIRouter(
    prefix="/forecast",
    tags=["Forecast"]
)

@router.post("/")
def generate_forecast(request: ForecastRequest):
    try:
        # The schema automatically validates min_length=1, numeric values, and days between 1-90
        return model.generate_forecast(request.sales_data, request.forecast_days)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred while generating the forecast")