import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getLowStockProducts } from "../../api/dashboardApi";
import { useTranslation } from "react-i18next";

interface LowStockDashboardItem {
    product_id: string;
    product_name: string;
    current_stock: number;
    minimum_stock_level: number;
}

function LowStockProducts() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState<LowStockDashboardItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadLowStockProducts = async () => {
            if (!dbUser?.store_id) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data = await getLowStockProducts();
                
                // Ensure data is sorted by current_stock
                const sortedData = [...data].sort((a, b) => 
                    Number(a.current_stock) - Number(b.current_stock)
                );
                
                // Show only top 5 products on dashboard
                setProducts(sortedData.slice(0, 5));
            } catch (err) {
                console.error("Error loading low stock products:", err);
                setError("Failed to load low stock products.");
            } finally {
                setLoading(false);
            }
        };

        loadLowStockProducts();
    }, [dbUser?.store_id]);

    return (
        <div className="bg-white border rounded-xl p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div>
                    <h2 className="text-lg font-semibold">
                        {t("dashboard.lowStockProducts")}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {t("dashboard.lowStockProductsDesc", "Products below reorder point")}
                    </p>
                </div>
                <button
                    onClick={() => navigate("/inventory")}
                    className="text-sm text-blue-600 hover:underline"
                >
                    {t("dashboard.viewInventory")}
                </button>
            </div>

            {/* Loading */}
            {loading && (
                <div className="py-8 text-center">
                    <p className="text-gray-500">
                        {t("dashboard.checkingStock")}
                    </p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="py-8 text-center">
                    <p className="text-red-500 text-sm">{error}</p>
                </div>
            )}

            {/* No Low Stock */}
            {!loading && !error && products.length === 0 && (
                <div className="py-8 text-center">
                    <p className="text-green-600 font-medium">
                        ✓ {t("dashboard.stockLooksGood")}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                        {t("dashboard.noLowStock")}
                    </p>
                </div>
            )}

            {/* Low Stock Products */}
            {!loading && !error && products.length > 0 && (
                <div className="space-y-3">
                    {products.map((product) => (
                        <div
                            key={product.product_id}
                            className="flex items-center justify-between gap-4 border rounded-lg p-4 hover:bg-gray-50 transition"
                        >
                            {/* Product information */}
                            <div className="min-w-0">
                                <p className="font-medium text-gray-900 truncate">
                                    {product.product_name || product.product_id}
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                    Reorder Point: {product.minimum_stock_level}
                                </p>
                            </div>

                            {/* Quantity */}
                            <div className="text-right shrink-0">
                                <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
                                    {product.current_stock} {t("dashboard.left")}
                                </span>

                                <button
                                    onClick={() => navigate("/inventory")}
                                    className="block text-xs text-blue-600 hover:underline mt-2 ml-auto"
                                >
                                    {t("dashboard.viewButton")}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Reorder message */}
            {!loading && !error && products.length > 0 && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                        {t("dashboard.lowStockWarning")}
                    </p>
                </div>
            )}
        </div>
    );
}

export default LowStockProducts;