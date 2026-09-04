import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { useTranslation } from "react-i18next";

interface InventoryChartProps {
    healthy: number;
    lowStock: number;
    outOfStock: number;
}

function InventoryChart({
    healthy,
    lowStock,
    outOfStock,
}: InventoryChartProps) {
    const { t } = useTranslation();

    // Define data with specific colors mapped to their categories
    const data = [
        { name: t("dashboard.healthy"), value: healthy, color: "#22c55e" },
        { name: t("dashboard.lowStockChart"), value: lowStock, color: "#eab308" },
        { name: t("dashboard.outOfStockChart"), value: outOfStock, color: "#ef4444" },
    ];

    const totalInventory = healthy + lowStock + outOfStock;

    // If total inventory is 0, we render a placeholder ring, otherwise render the real data (including 0s)
    const pieData = totalInventory > 0
        ? data
        : [{ name: t("dashboard.noInventory"), value: 1, color: "#f3f4f6" }];

    return (
        <div className="bg-white border rounded-xl p-6 h-full flex flex-col">
            <h2 className="text-lg font-semibold mb-2">
                {t("dashboard.inventoryStatus")}
            </h2>

            <p className="text-gray-500 text-sm mb-6">
                {t("dashboard.inventoryBreakdown")}
            </p>

            <div className="flex-grow min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={75}
                            outerRadius={105}
                            paddingAngle={totalInventory > 0 ? 4 : 0}
                            stroke="none"
                        >
                            {pieData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.color}
                                    className="transition-all duration-300 hover:opacity-80 outline-none"
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ fontWeight: 500 }}
                            formatter={(value: any, name: any) => [value, name === t("dashboard.noInventory") ? t("dashboard.product") : name]}
                        />

                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default InventoryChart;