import { useEffect, useState } from "react";
import { getTopSellingProduct } from "../../api/dashboardApi";
import { generateForecast } from "../../api/forecastApi";

export default function DemandForecastWidget() {
    const [loading, setLoading] = useState(true);
    const [forecastData, setForecastData] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadForecast = async () => {
            try {
                setLoading(true);
                setError(null);

                const productId = await getTopSellingProduct();
                
                if (!productId) {
                    setError("No sales data available for forecast.");
                    return;
                }

                const forecast = await generateForecast(productId, 7);
                
                if (forecast && forecast.forecast) {
                    const data = forecast.forecast.map((item: any) => {
                        // Generate a date for the forecast day (today + item.day)
                        const targetDate = new Date();
                        targetDate.setDate(targetDate.getDate() + item.day);
                        return {
                            date: targetDate.toLocaleDateString("en-IN", { weekday: 'short' }),
                            value: Math.round(Number(item.predicted_quantity))
                        };
                    });
                    setForecastData(data);
                } else {
                    setError("Could not generate forecast.");
                }

            } catch (err: any) {
                console.error("Error loading demand forecast:", err);
                setError(err.response?.data?.message || "Error loading demand forecast.");
            } finally {
                setLoading(false);
            }
        };

        loadForecast();
    }, []);

    return (
        <div className="bg-white border rounded-xl p-5 h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-2">Demand Forecast</h2>
            <p className="text-gray-500 text-sm mb-4">
                AI Projection for Top Product (Next 7 Days)
            </p>

            {loading ? (
                <div className="flex-grow flex items-center justify-center text-gray-500">
                    Loading forecast...
                </div>
            ) : error ? (
                <div className="flex-grow flex items-center justify-center text-gray-500 text-center px-4">
                    {error}
                </div>
            ) : (
                <div className="space-y-3 flex-grow">
                    {forecastData.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                            <span className="font-medium text-gray-700">Day {index + 1} ({item.date})</span>
                            <span className="text-blue-600 font-bold">{item.value} units</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
