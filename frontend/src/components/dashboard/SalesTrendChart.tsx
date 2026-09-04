import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import { useTranslation } from "react-i18next";

interface SalesTrendChartProps {
    data: {
        date: string;
        revenue: number;
    }[];
}

function SalesTrendChart({
    data
}: SalesTrendChartProps) {
    const { t } = useTranslation();


    const formattedData = data.map((item) => ({
        ...item,
        displayDate: new Date(
            item.date
        ).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short"
        })
    }));

    return (
        <div className="bg-white border rounded-xl p-5">

            <div className="mb-5">
                <h2 className="text-lg font-semibold">
                    {t("dashboard.salesTrendTitle")}
                </h2>
                <p className="text-sm text-gray-500">
                    {t("dashboard.revenueGenerated")}
                </p>
            </div>

            <div className="h-80">
                {formattedData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500">
                        {t("dashboard.noSalesData")}
                    </div>
                ) : (

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <LineChart
                            data={formattedData}
                            margin={{
                                top: 10,
                                right: 20,
                                left: 10,
                                bottom: 10
                            }}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="displayDate"
                            />

                            <YAxis />

                            <Tooltip
                                formatter={(value) =>
                                    `₹${Number(value).toLocaleString("en-IN")}`
                                }
                            />

                            <Line
                                type="monotone"
                                dataKey="revenue"
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                            />

                        </LineChart>

                    </ResponsiveContainer>

                )}

            </div>

        </div>
    );
}

export default SalesTrendChart;