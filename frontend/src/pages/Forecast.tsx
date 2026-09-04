import { useEffect, useState } from "react";
import { generateForecast } from "../api/forecastApi";
import { getAllProducts } from "../api/productApi";
import { useAuth } from "../context/AuthContext";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { useTranslation } from "react-i18next";

interface Product {
    id: string;
    name: string;
}

function Forecast() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();

    const [products, setProducts] = useState<Product[]>([]);
    const [productId, setProductId] = useState("");
    const [forecastDays, setForecastDays] = useState(7);

    const [forecast, setForecast] = useState<any>(null);

    const [loadingProducts, setLoadingProducts] =
        useState(true);

    const [loadingForecast, setLoadingForecast] =
        useState(false);

    const [error, setError] = useState("");


    useEffect(() => {
        if (dbUser?.store_id) {
            loadProducts();
        }
    }, [dbUser?.store_id]);

    const loadProducts = async () => {

        if (!dbUser?.store_id) return;

        try {

            setLoadingProducts(true);
            setError("");

            const response = await getAllProducts(dbUser.store_id);

            setProducts(
                response.data || []
            );

        } catch (error) {

            console.error(
                "Error loading products:",
                error
            );

            setError(
                "Unable to load products"
            );

        } finally {

            setLoadingProducts(false);

        }
    };

    const handleGenerateForecast = async () => {

        if (!productId) {
            setError(t("forecast.selectProductErr", "Please select a product"));
            return;
        }

        try {

            setLoadingForecast(true);
            setError("");
            setForecast(null);

            const result =
                await generateForecast(
                    productId,
                    forecastDays
                );

            setForecast(result);

        } catch (error: any) {

            console.error(
                "Forecast error:",
                error
            );

            setError(
                error?.response?.data?.message || t("forecast.generateForecastErr", "Unable to generate forecast")
            );

        } finally {

            setLoadingForecast(false);

        }
    };

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-semibold">
                    {t("forecast.title", "Demand Forecast")}
                </h1>

                <p className="text-gray-500 mt-1">
                    {t("forecast.description", "Predict future product demand using your sales history.")}
                </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>

                        <label className="block text-sm font-medium mb-2">
                            {t("forecast.productLabel", "Product")}
                        </label>

                        <select
                            value={productId}
                            onChange={(e) =>
                                setProductId(e.target.value)
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value="">
                                {t("forecast.selectProduct", "Select a product")}
                            </option>

                            {products.map((product) => (
                                <option
                                    key={product.id}
                                    value={product.id}
                                >
                                    {product.name}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div>

                        <label className="block text-sm font-medium mb-2">
                            {t("forecast.forecastDaysLabel", "Forecast Days")}
                        </label>

                        <select
                            value={forecastDays}
                            onChange={(e) =>
                                setForecastDays(
                                    Number(e.target.value)
                                )
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value={7}>
                                {t("forecast.7days", "7 days")}
                            </option>

                            <option value={14}>
                                {t("forecast.14days", "14 days")}
                            </option>

                            <option value={30}>
                                {t("forecast.30days", "30 days")}
                            </option>

                        </select>

                    </div>

                </div>

                <button
                    onClick={handleGenerateForecast}
                    disabled={loadingForecast || loadingProducts}
                    className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                >
                    {loadingForecast
                        ? t("forecast.generating", "Generating...")
                        : t("forecast.generateForecast", "Generate Forecast")}
                </button>

                {error && (
                    <p className="text-red-500 text-sm mt-4">
                        {error}
                    </p>
                )}

            </div>

            {forecast && (
                <div className="bg-white rounded-lg shadow p-6">

                    <h2 className="text-lg font-semibold mb-6">
                        {t("forecast.forecastResult", "Forecast Result")}
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                            <p className="text-sm text-gray-500">
                                {t("forecast.forecastPeriod", "Forecast Period")}
                            </p>
                            <p className="text-2xl font-bold text-blue-700">
                                {forecast.forecast_days} {t("forecast.days", "days")}
                            </p>
                        </div>

                        <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                            <p className="text-sm text-gray-500">
                                {t("forecast.totalPredicted", "Total Predicted")}
                            </p>
                            <p className="text-2xl font-bold text-emerald-700">
                                {forecast.total_forecast_demand || 0} {t("forecast.units", "units")}
                            </p>
                        </div>

                        <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                            <p className="text-sm text-gray-500">
                                {t("forecast.avgDailySales", "Average Daily")}
                            </p>
                            <p className="text-2xl font-bold text-amber-700">
                                {forecast.average_daily_sales} {t("forecast.units", "units")}
                            </p>
                        </div>

                        <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                            <p className="text-sm text-gray-500">
                                {t("forecast.trend", "Trend")}
                            </p>
                            <p className="text-2xl font-bold text-purple-700 capitalize">
                                {String(t(`forecast.trend_${forecast.trend_direction}`, forecast.trend_direction || 'stable'))}
                            </p>
                        </div>

                    </div>

                    <h3 className="font-medium mb-3">
                        {t("forecast.forecastChart", "Forecast Chart")}
                    </h3>

                    <div className="w-full h-80 mb-8">

                        <ResponsiveContainer width="100%" height="100%">

                            <LineChart
                                data={forecast.forecast}
                                margin={{
                                    top: 10,
                                    right: 20,
                                    left: 10,
                                    bottom: 10,
                                }}
                            >

                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis
                                    dataKey="day"
                                    label={{
                                        value: "Day",
                                        position: "insideBottom",
                                        offset: -5,
                                    }}
                                />

                                <YAxis
                                    label={{
                                        value: "Quantity",
                                        angle: -90,
                                        position: "insideLeft",
                                    }}
                                />

                                <Tooltip />

                                <Line
                                    type="monotone"
                                    dataKey="predicted_quantity"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    dot
                                />

                            </LineChart>

                        </ResponsiveContainer>

                    </div>

                    <h3 className="font-medium mb-3">
                        {t("forecast.dailyForecast", "Daily Forecast")}
                    </h3>

                    <div className="space-y-3 mb-8">

                        {forecast.forecast?.map(
                            (item: any) => {
                                const d = new Date(item.date);
                                const dayName = item.day_name || d.toLocaleDateString("en-IN", { weekday: 'long' });
                                const dateStr = d.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' });
                                
                                let badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-200";
                                if (item.demand_level === 'LOW') badgeClass = "bg-slate-100 text-slate-800 border-slate-200";
                                else if (item.demand_level === 'HIGH') badgeClass = "bg-amber-100 text-amber-800 border-amber-200";
                                else if (item.demand_level === 'PEAK') badgeClass = "bg-rose-100 text-rose-800 border-rose-200 font-bold";

                                return (
                                    <div
                                        key={item.day}
                                        className="flex justify-between items-center border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-bold text-gray-800">{dayName}</span>
                                            <span className="text-sm text-gray-500">{dateStr}</span>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <span className={`text-[11px] px-2 py-1 rounded border ${badgeClass}`}>
                                                {String(t(`forecast.level_${item.demand_level}`, item.demand_level))}
                                            </span>
                                            <span className="font-semibold text-lg w-24 text-right">
                                                {item.predicted_quantity} {t("forecast.units", "units")}
                                            </span>
                                        </div>
                                    </div>
                                );
                            }
                        )}

                    </div>
                    
                    <h3 className="font-medium text-gray-800 border-b pb-2 mb-4">
                        {t("forecast.theoryTitle", "Forecast Theory & Insights")}
                    </h3>
                    
                    <div className="bg-gray-50 border rounded-lg p-5 mb-8 space-y-6">
                        
                        <div>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                {t("forecast.summaryTitle", "Forecast Summary")}
                            </h4>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {t("forecast.summaryText", "Based on recent sales history, the system estimates the expected demand for the next {{days}} days.", { days: forecast.forecast_days })}
                            </p>
                        </div>

                        <div>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                {t("forecast.methodTitle", "Forecast Method")}
                            </h4>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {forecast.explanation}
                            </p>
                        </div>

                        <div>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                {t("forecast.insightsTitle", "Key Insights")}
                            </h4>
                            <ul className="text-sm text-gray-700 space-y-1.5 list-disc list-inside">
                                <li>{t("forecast.expectedTotal", "Expected total demand: {{total}} units", { total: forecast.total_forecast_demand || 0 })}</li>
                                <li>{t("forecast.avgDaily", "Average daily demand: {{avg}} units", { avg: forecast.average_daily_sales })}</li>
                                {forecast.highest_demand_day && <li>{t("forecast.highestExpected", "Highest expected demand on: {{day}}", { day: forecast.highest_demand_day })}</li>}
                                {forecast.lowest_demand_day && <li>{t("forecast.lowestExpected", "Lowest expected demand on: {{day}}", { day: forecast.lowest_demand_day })}</li>}
                                <li>{t("forecast.demandTrend", "Demand trend: {{trend}}", { trend: String(t(`forecast.trend_${forecast.trend_direction}`, forecast.trend_direction || 'stable')) })}</li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                {t("forecast.confidenceTitle", "Confidence / Data Quality")}
                            </h4>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {t("forecast.confidenceText", "Forecast confidence is {{level}} ({{score}}%) based on available historical sales data.", { 
                                    level: forecast.confidence >= 70 ? 'High' : forecast.confidence >= 40 ? 'Medium' : 'Low',
                                    score: forecast.confidence
                                })}
                            </p>
                        </div>

                    </div>

                    {forecast.practical_recommendation && (
                        <>
                            <h3 className="font-medium mb-3">
                                {t("forecast.recommendationTitle", "Practical Recommendation")}
                            </h3>
                            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-5 flex items-start gap-4">
                                <svg className="w-6 h-6 text-indigo-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <p className="text-indigo-900 font-medium">
                                    {forecast.practical_recommendation}
                                </p>
                            </div>
                        </>
                    )}

                </div>
            )}

        </div>
    );
}

export default Forecast;