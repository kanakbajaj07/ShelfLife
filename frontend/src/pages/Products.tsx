import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { getAllProducts } from "../api/productApi";
import { useAuth } from "../context/AuthContext";

function Products() {
    const navigate = useNavigate();
    const location = useLocation();
    const { dbUser } = useAuth();
    
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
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
        const fetchProducts = async () => {
            if (!dbUser?.store_id) return;
            try {
                const response = await getAllProducts(dbUser.store_id);
                setProducts(response.data || []);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [dbUser?.store_id]);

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
                        Products
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Manage all products in your store
                    </p>
                </div>
                {dbUser?.role_name !== "Employee" && (
                    <button
                        onClick={() => navigate("/products/new")}
                        className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                    >
                        Add New Product
                    </button>
                )}
            </div>

            {/* Search and Filter */}
            <div className="bg-white border rounded-xl p-4">
                <div className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Search products..."
                        className="border rounded-lg px-4 py-2 flex-1"
                    />
                    <select className="border rounded-lg px-4 py-2">
                        <option>All Categories</option>
                    </select>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-white border rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-6 text-gray-500 text-center">Loading products...</div>
                ) : products.length === 0 ? (
                    <div className="p-6 text-gray-500 text-center">No products found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead>
                                <tr className="bg-gray-50 border-b">
                                    <th className="p-4 font-medium text-gray-600">Product Name</th>
                                    <th className="p-4 font-medium text-gray-600">SKU</th>
                                    <th className="p-4 font-medium text-gray-600">Barcode</th>
                                    <th className="p-4 font-medium text-gray-600">Unit</th>
                                    <th className="p-4 font-medium text-gray-600">Shelf Life (Days)</th>
                                    <th className="p-4 font-medium text-gray-600">Perishable</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{product.name}</td>
                                        <td className="p-4 text-gray-500">{product.sku}</td>
                                        <td className="p-4 text-gray-500">{product.barcode || "-"}</td>
                                        <td className="p-4 text-gray-700">{product.unit}</td>
                                        <td className="p-4 text-gray-700">{product.shelf_life_days}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.is_perishable ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-800"}`}>
                                                {product.is_perishable ? "Yes" : "No"}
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