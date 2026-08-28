import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../api/productApi";
import { useAuth } from "../context/AuthContext";

function AddProduct() {

    const navigate = useNavigate();
    const { dbUser } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        sku: "",
        barcode: "",
        unit: "",
        shelf_life_days: "",
        is_perishable: true,
    });
    
    const [error, setError] = useState<string | null>(null);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement
        >
    ) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
        // Clear error when user starts typing again
        if (error) setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!dbUser?.store_id) {
            setError("Store ID not found. Please log in again.");
            return;
        }

        try {
            const productData = {
                name: formData.name,
                sku: formData.sku,
                barcode: formData.barcode || undefined,
                unit: formData.unit,
                shelf_life_days: Number(formData.shelf_life_days),
                is_perishable: formData.is_perishable,
                store_id: dbUser.store_id,
            };

            const response = await createProduct(productData);

            console.log("Product created successfully:", response);
            navigate("/products", { state: { successMessage: "Product created successfully!" } });

        } catch (err: any) {
            console.error("Failed to create product:", err);
            
            // Extract error message from backend response if available
            const errorMessage = err.response?.data?.message || "Failed to create product. Please try again.";
            setError(errorMessage);
        }
    };

    return (
        <div className="max-w-3xl">

            <h1 className="text-2xl font-bold">
                Add New Product
            </h1>

            <p className="text-gray-500 mt-1">
                Add a new product to your store
            </p>

            {error && (
                <div className="bg-red-50 text-red-500 p-4 rounded-lg mt-4 border border-red-100">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="bg-white border rounded-xl p-6 mt-6 space-y-5"
            >

                {/* Product Name */}
                <div>

                    <label className="block mb-2 font-medium">
                        Product Name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Milk"
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* SKU */}
                <div>

                    <label className="block mb-2 font-medium">
                        SKU
                    </label>

                    <input
                        type="text"
                        name="sku"
                        value={formData.sku}
                        onChange={handleChange}
                        placeholder="e.g. MILK-001"
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Barcode */}
                <div>

                    <label className="block mb-2 font-medium">
                        Barcode
                    </label>

                    <input
                        type="text"
                        name="barcode"
                        value={formData.barcode}
                        onChange={handleChange}
                        placeholder="Product barcode"
                        className="w-full border rounded-lg px-4 py-2"
                    />

                </div>


                {/* Unit */}
                <div>

                    <label className="block mb-2 font-medium">
                        Unit
                    </label>

                    <input
                        type="text"
                        name="unit"
                        value={formData.unit}
                        onChange={handleChange}
                        placeholder="e.g. litre, kg, piece"
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Shelf Life */}
                <div>

                    <label className="block mb-2 font-medium">
                        Shelf Life (Days)
                    </label>

                    <input
                        type="number"
                        name="shelf_life_days"
                        value={
                            formData.shelf_life_days
                        }
                        onChange={handleChange}
                        placeholder="e.g. 7"
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Perishable */}
                <div className="flex items-center gap-2">

                    <input
                        type="checkbox"
                        name="is_perishable"
                        checked={
                            formData.is_perishable
                        }
                        onChange={handleChange}
                    />

                    <label>
                        This product is perishable
                    </label>

                </div>


                {/* Buttons */}
                <div className="flex gap-3 pt-4">

                    <button
                        type="submit"
                        className="px-5 py-2 bg-black text-white rounded-lg"
                    >
                        Create Product
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            navigate("/products")
                        }
                        className="px-5 py-2 border rounded-lg"
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </div>
    );
}

export default AddProduct;