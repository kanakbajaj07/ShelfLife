import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts";
import { useTranslation } from "react-i18next";

interface StockLevelChartProps {
    data: { name: string; quantity: number }[];
}

export default function StockLevelChart({ data }: StockLevelChartProps) {
    const { t } = useTranslation();

    if (!data || data.length === 0) {
        return (
            <div className="bg-white border rounded-xl p-6 h-full flex flex-col">
                <h2 className="text-lg font-semibold mb-2">{t("dashboard.topProductsByStock")}</h2>
                <div className="flex-grow flex items-center justify-center text-gray-500">
                    {t("dashboard.noDataAvailable")}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white border rounded-xl p-6 h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-2">
                {t("dashboard.topProductsByStock")}
            </h2>
            
            <p className="text-gray-500 text-sm mb-6">
                {t("dashboard.highestQuantityItems")}
            </p>

            <div className="flex-grow min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                            dy={10}
                        />
                        
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#6b7280', fontSize: 12 }}
                        />
                        
                        <Tooltip 
                            cursor={{ fill: '#f3f4f6' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ fontWeight: 500 }}
                        />
                        
                        <Bar 
                            dataKey="quantity" 
                            name={t("dashboard.stockLevel")}
                            radius={[6, 6, 0, 0]}
                            barSize={40}
                        >
                            {data.map((_, index) => (
                                <Cell 
                                    key={`cell-${index}`} 
                                    fill="#3b82f6" 
                                    className="transition-all duration-300 hover:opacity-80 outline-none"
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
