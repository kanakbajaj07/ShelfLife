from pydantic import BaseModel, Field
from typing import List


class ForecastRequest(BaseModel):

    sales_data: List[float] = Field(
        ...,
        min_length=1,
        description="Historical daily sales quantities"
    )

    forecast_days: int = Field(
        default=7,
        ge=1,
        le=90,
        description="Number of future days to forecast"
    )