from typing import List, Dict, Any

class SimpleAverageModel:
    """
    A simple forecasting model that computes the average of historical sales
    and projects it forward for the requested number of days.
    """

    def generate_forecast(
        self,
        sales_data: list[float],
        forecast_days: int
    ) -> Dict[str, Any]:
        if not sales_data:
            raise ValueError("Sales data cannot be empty")

        average_sales = sum(sales_data) / len(sales_data)

        # If there is only one sales value,
        # there is no trend to calculate.
        if len(sales_data) == 1:
            trend = 0
        else:
            # Compare the first and last sales values.
            trend = (
                sales_data[-1] - sales_data[0]
            ) / (len(sales_data) - 1)

        forecast = []

        for day in range(1, forecast_days + 1):

            predicted_quantity = (
                average_sales + (trend * day)
            )

            # Demand cannot be negative.
            predicted_quantity = max(
                0,
                predicted_quantity
            )

            forecast.append({
                "day": day,
                "predicted_quantity": round(
                    predicted_quantity,
                    2
                )
            })

        return {
            "success": True,
            "forecast_days": forecast_days,
            "average_daily_sales": round(
                average_sales,
                2
            ),
            "forecast": forecast
        }

# Instantiate a global instance to be used by the API
model = SimpleAverageModel()
