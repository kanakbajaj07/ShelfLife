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
import { useTranslation } from "react-i18next";

function Dashboard() {
    const { t } = useTranslation();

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
                <p className="text-gray-500">{t("dashboard.loading")}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <DashboardHeader userName={dbUser?.display_name || t("dashboard.user")} />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <StatCard
                    title={t("dashboard.totalProducts")}
                    value={summary?.total_products ?? 0}
                    description={t("dashboard.totalProductsDesc")}
                />
                <StatCard
                    title={t("dashboard.currentInventory")}
                    value={summary?.total_stock ?? 0}
                    description={t("dashboard.currentInventoryDesc")}
                />
                <StatCard
                    title={t("dashboard.todaySales")}
                    value={`₹${Number(summary?.today_sales ?? 0).toLocaleString("en-IN")}`}
                    description={t("dashboard.todaySalesDesc")}
                />
                <StatCard
                    title={t("dashboard.todayPurchases")}
                    value={`₹${Number(summary?.today_purchases ?? 0).toLocaleString("en-IN")}`}
                    description={t("dashboard.todayPurchasesDesc")}
                />
                <StatCard
                    title={t("dashboard.todayWaste")}
                    value={`₹${Number(summary?.today_waste ?? 0).toLocaleString("en-IN")}`}
                    description={t("dashboard.todayWasteDesc")}
                />
                <StatCard
                    title={t("dashboard.lowStockProducts")}
                    value={summary?.low_stock_products ?? 0}
                    description={t("dashboard.lowStockProductsDesc")}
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

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {dbUser?.role_name !== "Employee" && (
                    <div>
                        <DemandForecastWidget />
                    </div>
                )}
                <div className={dbUser?.role_name !== "Employee" ? "xl:col-span-1" : "xl:col-span-2"}>
                    <RecentActivity />
                </div>
            </div>

            <LowStockProducts />
        </div>
    );
}

export default Dashboard;