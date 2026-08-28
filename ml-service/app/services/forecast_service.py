def generate_forecast(sales_data, days=7):

    if not sales_data:
        return {
            "success": False,
            "message": "No sales data provided"
        }

    total_sales = sum(sales_data)

    average_sales = total_sales / len(sales_data)

    forecast = []

    for day in range(1, days + 1):

        predicted_quantity = round(average_sales, 2)

        forecast.append({
            "day": day,
            "predicted_quantity": predicted_quantity
        })

    return {
        "success": True,
        "historical_data": sales_data,
        "average_daily_sales": round(average_sales, 2),
        "forecast_days": days,
        "forecast": forecast
    }