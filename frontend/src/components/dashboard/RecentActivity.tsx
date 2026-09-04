import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getRecentActivity } from "../../api/dashboardApi";
import { useTranslation } from "react-i18next";

export default function RecentActivity() {
    const { t } = useTranslation();

    const { dbUser } = useAuth();
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivity = async () => {
            if (!dbUser?.store_id) return;
            try {
                setLoading(true);
                const data = await getRecentActivity();
                setActivities(data || []);
            } catch (error) {
                console.error("Error fetching recent activity:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchActivity();
    }, [dbUser?.store_id]);

    const getActivityIcon = (type: string) => {
        switch (type) {
            case "SALE":
                return <span className="text-green-500 text-lg">💰</span>;
            case "PURCHASE_ORDER":
                return <span className="text-blue-500 text-lg">📦</span>;
            case "STOCK_MOVEMENT":
                return <span className="text-purple-500 text-lg">🔄</span>;
            default:
                return <span className="text-gray-500 text-lg">📝</span>;
        }
    };

    const getActivityDescription = (activity: any) => {
        switch (activity.type) {
            case "SALE":
                return (
                    <span>
                        {t("dashboard.newSaleFor")}{" "}
                        <span className="font-medium text-gray-900">
                            ₹{Number(activity.amount).toLocaleString("en-IN")}
                        </span>
                    </span>
                );
            case "PURCHASE_ORDER":
                return (
                    <span>
                        {t("dashboard.newPurchaseOrderFor")}{" "}
                        <span className="font-medium text-gray-900">
                            ₹{Number(activity.amount).toLocaleString("en-IN")}
                        </span>
                    </span>
                );
            case "STOCK_MOVEMENT":
                return (
                    <span>
                        {t("dashboard.stock")} {activity.metadata?.toLowerCase()} {t("dashboard.of")}{" "}
                        <span className="font-medium text-gray-900">
                            {activity.amount}
                        </span>{" "}
                        {t("dashboard.items")}
                    </span>
                );
            default:
                return t("dashboard.unknownActivity");
        }
    };

    return (
        <div className="bg-white border rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-5">{t("dashboard.recentActivity")}</h2>
            
            {loading ? (
                <div className="py-8 text-center text-gray-500">
                    {t("dashboard.loading")}
                </div>
            ) : activities.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                    {t("dashboard.noRecentActivity")}
                </div>
            ) : (
                <div className="space-y-4">
                    {activities.map((activity, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition">
                            <div className="shrink-0 pt-1">
                                {getActivityIcon(activity.type)}
                            </div>
                            <div>
                                <p className="text-sm text-gray-800">
                                    {getActivityDescription(activity)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {new Date(activity.date).toLocaleString("en-IN", {
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
