import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createInventoryBatch } from "../api/inventoryApi";
import { getAllProducts } from "../api/productApi";
import { useTranslation } from "react-i18next";

function AddInventory() {
    const { t } = useTranslation();

    const navigate = useNavigate();

    const { dbUser } = useAuth();


    const [formData, setFormData] = useState({

        product_id: "",

        batch_number: "",

        quantity: "",

        purchase_date: "",

        expiry_date: "",

    });

    const [products, setProducts] = useState<any[]>([]);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        const fetchProducts = async () => {
            if (dbUser?.store_id) {
                try {
                    const res = await getAllProducts(dbUser.store_id);
                    setProducts(res.data || []);
                } catch (err) {
                    console.error("Failed to fetch products", err);
                }
            }
        };
        fetchProducts();
    }, [dbUser]);


    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {

        const {
            name,
            value
        } = e.target;


        setFormData({

            ...formData,

            [name]: value,

        });

    };


    const handleSubmit = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();
        setError("");

        if (!dbUser?.store_id) {
            setError("Store ID not found");
            return;
        }

        try {

            const inventoryData = {
                product_id: formData.product_id,
                batch_number: formData.batch_number,
                initial_quantity: Number(formData.quantity),
                remaining_quantity: Number(formData.quantity),
                purchase_date: formData.purchase_date,
                expiry_date: formData.expiry_date,
                store_id: dbUser.store_id,
            };

            const response = await createInventoryBatch(inventoryData);

            console.log(
                "Inventory batch created:",
                response
            );

            navigate("/inventory");

        } catch (err: any) {
            console.error("Failed to create inventory batch:", err);
            const errorMessage = err.response?.data?.message || "Failed to create inventory batch. Please check your inputs.";
            setError(errorMessage);
        }
    };


    return (

        <div className="max-w-3xl">

            <h1 className="text-2xl font-bold">
                {t("inventory.addInventory", "Add Inventory")}
            </h1>

            <p className="text-gray-500 mt-1">
                {t("inventory.addInventoryDesc", "Add a new inventory batch")}
            </p>

            {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="bg-white border rounded-xl p-6 mt-6 space-y-5"
            >

                {/* Product ID */}

                <div>

                    <label className="block mb-2 font-medium">
                        {t("inventory.productName", "Product")}
                    </label>

                    <select
                        name="product_id"
                        value={formData.product_id}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-4 py-2 bg-white"
                        required
                    >
                        <option value="" disabled>{t("inventory.selectProduct", "Select a product")}</option>
                        {products.map((product) => (
                            <option key={product.id} value={product.id}>
                                {product.name} (SKU: {product.sku})
                            </option>
                        ))}
                    </select>

                </div>


                {/* Batch Number */}

                <div>

                    <label className="block mb-2 font-medium">
                        {t("inventory.batch", "Batch Number")}
                    </label>

                    <input
                        type="text"
                        name="batch_number"
                        value={
                            formData.batch_number
                        }
                        onChange={
                            handleChange
                        }
                        placeholder={t("inventory.egBatch", "e.g. MILK-BATCH-001")}
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Quantity */}

                <div>

                    <label className="block mb-2 font-medium">
                        {t("inventory.quantity", "Quantity")}
                    </label>

                    <input
                        type="number"
                        name="quantity"
                        value={
                            formData.quantity
                        }
                        onChange={
                            handleChange
                        }
                        placeholder={t("inventory.egQuantity", "e.g. 100")}
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Purchase Date */}

                <div>

                    <label className="block mb-2 font-medium">
                        {t("inventory.purchaseDate", "Purchase Date")}
                    </label>

                    <input
                        type="date"
                        name="purchase_date"
                        value={
                            formData.purchase_date
                        }
                        onChange={
                            handleChange
                        }
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Expiry Date */}

                <div>

                    <label className="block mb-2 font-medium">
                        {t("inventory.expiryDate", "Expiry Date")}
                    </label>

                    <input
                        type="date"
                        name="expiry_date"
                        value={
                            formData.expiry_date
                        }
                        onChange={
                            handleChange
                        }
                        className="w-full border rounded-lg px-4 py-2"
                        required
                    />

                </div>


                {/* Buttons */}

                <div className="flex gap-3 pt-4">

                    <button
                        type="submit"
                        className="px-5 py-2 bg-black text-white rounded-lg"
                    >
                        {t("inventory.createInventory", "Create Inventory")}
                    </button>


                    <button
                        type="button"
                        onClick={() =>
                            navigate("/inventory")
                        }
                        className="px-5 py-2 border rounded-lg"
                    >
                        {t("inventory.cancel", "Cancel")}
                    </button>

                </div>

            </form>

        </div>

    );

}

export default AddInventory;