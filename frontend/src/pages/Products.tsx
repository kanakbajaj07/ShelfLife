import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { getAllProducts } from "../api/productApi";
import { getAllCategories } from "../api/categoryApi";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";

function Products() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const { dbUser } = useAuth();
    
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Search and filter states
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [successMessage, setSuccessMessage] = useState<string | null>(
        location.state?.successMessage || null
    );

    // Clear success message after 3 seconds
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => {
                setSuccessMessage(null);
                // Clean up history state so it doesn't show again on reload
                navigate(".", { replace: true, state: {} });
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, navigate]);

    useEffect(() => {
        const fetchData = async () => {
            if (!dbUser?.store_id) return;
            try {
                const [productsRes, categoriesRes] = await Promise.all([
                    getAllProducts(dbUser.store_id),
                    getAllCategories(dbUser.store_id)
                ]);
                setProducts(productsRes.data || productsRes || []);
                setCategories(categoriesRes.data || categoriesRes || []);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [dbUser?.store_id]);

    // Filter products
    const filteredProducts = products.filter((product) => {
        // Search filter
        const searchText = search.toLowerCase();
        const matchesSearch = 
            (product.name || "").toLowerCase().includes(searchText) ||
            (product.sku || "").toLowerCase().includes(searchText);
            
        // Category filter
        const matchesCategory = categoryId ? product.category_id === categoryId : true;
        
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-6 relative">

            {successMessage && (
                <div className="bg-green-50 text-green-600 border border-green-200 p-4 rounded-lg flex items-center justify-between shadow-sm">
                    <span className="font-medium">{successMessage}</span>
                    <button onClick={() => setSuccessMessage(null)} className="text-green-500 hover:text-green-700">
                        &times;
                    </button>
                </div>
            )}

            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        {t("products.title")}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {t("products.description")}
                    </p>
                </div>
                {dbUser?.role_name !== "Employee" && (
                    <button
                        onClick={() => navigate("/products/new")}
                        className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                    >
                        {t("products.addNew")}
                    </button>
                )}
            </div>

            {/* Search and Filter */}
            <div className="bg-white border rounded-xl p-4">
                <div className="flex gap-4">
                    <input
                        type="text"
                        placeholder={t("products.search")}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border rounded-lg px-4 py-2 flex-1"
                    />
                    <select 
                        className="border rounded-lg px-4 py-2"
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                    >
                        <option value="">{t("products.allCategories", "All Categories")}</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-white border rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-6 text-gray-500 text-center">{t("products.loading")}</div>
                ) : filteredProducts.length === 0 ? (
                    <div className="p-6 text-gray-500 text-center">{t("products.noProducts", "No products found.")}</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">{t("products.productName")}</th>
                                    <th className="p-4 font-medium text-gray-600">{t("products.sku")}</th>
                                    <th className="p-4 font-medium text-gray-600">{t("products.barcode")}</th>
                                    <th className="p-4 font-medium text-gray-600">{t("products.unit")}</th>
                                    <th className="p-4 font-medium text-gray-600">{t("products.shelfLife")}</th>
                                    <th className="p-4 font-medium text-gray-600">{t("products.perishable")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredProducts.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{product.name}</td>
                                        <td className="p-4 text-gray-500">{product.sku}</td>
                                        <td className="p-4 text-gray-500">{product.barcode || "-"}</td>
                                        <td className="p-4 text-gray-700">{product.unit}</td>
                                        <td className="p-4 text-gray-700">{product.shelf_life_days}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.is_perishable ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-800"}`}>
                                                {product.is_perishable ? t("products.yes") : t("products.no")}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}

export default Products;