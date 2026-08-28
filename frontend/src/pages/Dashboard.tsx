import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import StatCard from "../components/dashboard/StatCard";
import InventoryChart from "../components/dashboard/InventoryChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import LowStockProducts from "../components/dashboard/LowStockProducts";
import SalesTrendChart from "../components/dashboard/SalesTrendChart";
import DemandForecastWidget from "../components/dashboard/DemandForecastWidget";

import { useEffect, useState } from "react";
import { getDashboardStats } from "../api/dashboardApi";
import type { DashboardStatsData } from "../api/dashboardApi";
import { getSalesTrend } from "../api/reportApi";

function Dashboard() {
    const { dbUser } = useAuth();
    const [summary, setSummary] = useState<DashboardStatsData | null>(null);
    const [salesTrend, setSalesTrend] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                setLoading(true);
                const summaryData = await getDashboardStats();
                const endDate = new Date().toISOString().split("T")[0];
                const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
                const trendData = await getSalesTrend(startDate, endDate);
                
                setSummary(summaryData);
                setSalesTrend(trendData);
            } catch (error) {
                console.error("Error fetching dashboard summary:", error);
            } finally {
                setLoading(false);
            }
        };
        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-gray-500">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <DashboardHeader userName={dbUser?.display_name || "User"} />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <StatCard
                    title="Total Products"
                    value={summary?.total_products ?? 0}
                    description="Active products"
                />
                <StatCard
                    title="Current Inventory"
                    value={summary?.total_stock ?? 0}
                    description="Total items in stock"
                />
                <StatCard
                    title="Today's Sales"
                    value={`₹${Number(summary?.today_sales ?? 0).toLocaleString("en-IN")}`}
                    description="Revenue from sales today"
                />
                <StatCard
                    title="Today's Purchases"
                    value={`₹${Number(summary?.today_purchases ?? 0).toLocaleString("en-IN")}`}
                    description="Purchases made today"
                />
                <StatCard
                    title="Today's Waste"
                    value={`₹${Number(summary?.today_waste ?? 0).toLocaleString("en-IN")}`}
                    description="Cost of items wasted today"
                />
                <StatCard
                    title="Low Stock Products"
                    value={summary?.low_stock_products ?? 0}
                    description="Products below reorder point"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <InventoryChart
                    healthy={summary?.healthy_products ?? 0}
                    lowStock={summary?.low_stock_products ?? 0}
                    outOfStock={summary?.out_of_stock_products ?? 0}
                />
                <SalesTrendChart data={salesTrend} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                {dbUser?.role_name !== "Employee" && (
                    <div>
                        <DemandForecastWidget />
                    </div>
                )}
                <div className={dbUser?.role_name !== "Employee" ? "xl:col-span-2" : "xl:col-span-3"}>
                    <RecentActivity />
                </div>
            </div>

            <LowStockProducts />
        </div>
    );
}

export default Dashboard;