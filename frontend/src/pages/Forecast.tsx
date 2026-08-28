import { useEffect, useState } from "react";
import { generateForecast } from "../api/forecastApi";
import { getAllProducts } from "../api/productApi";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/apiClient";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

interface Product {
    id: string;
    name: string;
}

function Forecast() {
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
            setError("Please select a product");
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
                error?.response?.data?.message || "Unable to generate forecast"
            );

        } finally {

            setLoadingForecast(false);

        }
    };

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-semibold">
                    Demand Forecast
                </h1>

                <p className="text-gray-500 mt-1">
                    Predict future product demand using
                    your sales history.
                </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>

                        <label className="block text-sm font-medium mb-2">
                            Product
                        </label>

                        <select
                            value={productId}
                            onChange={(e) =>
                                setProductId(e.target.value)
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value="">
                                Select a product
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
                            Forecast Days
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
                                7 days
                            </option>

                            <option value={14}>
                                14 days
                            </option>

                            <option value={30}>
                                30 days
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
                        ? "Generating..."
                        : "Generate Forecast"}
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
                        Forecast Result
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

                        <div className="bg-blue-50 rounded-lg p-4">
                            <p className="text-sm text-gray-500">
                                Average Daily Sales
                            </p>

                            <p className="text-2xl font-bold text-blue-700">
                                {forecast.average_daily_sales} units
                            </p>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-sm text-gray-500">
                                Forecast Period
                            </p>

                            <p className="text-2xl font-bold">
                                {forecast.forecast_days} days
                            </p>
                        </div>

                    </div>

                    <h3 className="font-medium mb-3">
                        Forecast Chart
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
                        Daily Forecast
                    </h3>

                    <div className="space-y-2">

                        {forecast.forecast?.map(
                            (item: {
                                day: number;
                                predicted_quantity: number;
                            }) => (
                                <div
                                    key={item.day}
                                    className="flex justify-between items-center border-b py-3"
                                >
                                    <span>
                                        Day {item.day}
                                    </span>

                                    <span className="font-semibold">
                                        {item.predicted_quantity} units
                                    </span>
                                </div>
                            )
                        )}

                    </div>

                </div>
            )}

        </div>
    );
}

export default Forecast;