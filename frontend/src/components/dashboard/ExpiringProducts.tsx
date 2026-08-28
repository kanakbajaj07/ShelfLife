import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getAllInventory } from "../../api/inventoryApi";

import {
    getExpiryStatus,
    getDaysRemaining,
} from "../../utils/expiryUtils";


interface InventoryBatch {
    id: string;
    product_id: string;
    product_name?: string;
    batch_number?: string;
    remaining_quantity: number;
    initial_quantity?: number;
    expiry_date: string;
}


function ExpiringProducts() {

    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState<InventoryBatch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

        const fetchExpiringProducts = async () => {

            if (!dbUser?.store_id) {
                setLoading(false);
                return;
            }

            try {

                setLoading(true);
                setError("");

                const response = await getAllInventory(
                    dbUser.store_id
                );

                console.log(
                    "EXPIRING PRODUCTS DATA:",
                    response
                );

                const inventory = response.data || [];


                // Only show expired and expiring-soon products
                const filteredProducts = inventory.filter(
                    (batch: InventoryBatch) => {

                        const status = getExpiryStatus(
                            batch.expiry_date
                        );

                        return (
                            status === "EXPIRED" ||
                            status === "EXPIRING_SOON"
                        );
                    }
                );


                // Sort by expiry date
                // Most urgent products appear first
                filteredProducts.sort(
                    (
                        a: InventoryBatch,
                        b: InventoryBatch
                    ) => {

                        return (
                            new Date(a.expiry_date).getTime() -
                            new Date(b.expiry_date).getTime()
                        );

                    }
                );


                // Dashboard only shows first 5
                setProducts(
                    filteredProducts.slice(0, 5)
                );

            } catch (err) {

                console.error(
                    "Error fetching expiring products:",
                    err
                );

                setError(
                    "Failed to load expiry alerts."
                );

            } finally {

                setLoading(false);

            }

        };


        fetchExpiringProducts();

    }, [dbUser?.store_id]);


    const getStatusBadge = (
        expiryDate: string
    ) => {

        const status =
            getExpiryStatus(expiryDate);


        if (status === "EXPIRED") {

            return (
                <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">
                    Expired
                </span>
            );

        }


        if (status === "EXPIRING_SOON") {

            return (
                <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">
                    Expiring Soon
                </span>
            );

        }


        return (
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                Fresh
            </span>
        );

    };


    const getDaysText = (
        expiryDate: string
    ) => {

        const daysRemaining =
            getDaysRemaining(expiryDate);


        if (daysRemaining < 0) {

            return (
                <span className="text-red-600">
                    Expired{" "}
                    {Math.abs(daysRemaining)}{" "}
                    days ago
                </span>
            );

        }


        if (daysRemaining === 0) {

            return (
                <span className="text-red-600">
                    Expires today
                </span>
            );

        }


        return (
            <span className="text-yellow-600">
                {daysRemaining} days left
            </span>
        );

    };


    return (

        <div className="bg-white border rounded-xl p-5">

            {/* Header */}

            <div className="flex items-center justify-between mb-5">

                <div>

                    <h2 className="text-lg font-semibold">
                        Expiring Products
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Products that need your attention
                    </p>

                </div>


                <button
                    onClick={() =>
                        navigate("/expiry")
                    }
                    className="text-sm text-blue-600 hover:underline"
                >
                    View All
                </button>

            </div>


            {/* Loading */}

            {loading && (

                <div className="py-8 text-center">

                    <p className="text-gray-500">
                        Loading expiry alerts...
                    </p>

                </div>

            )}


            {/* Error */}

            {!loading && error && (

                <div className="py-8 text-center">

                    <p className="text-red-500">
                        {error}
                    </p>

                </div>

            )}


            {/* No expiry products */}

            {!loading &&
                !error &&
                products.length === 0 && (

                    <div className="py-8 text-center">

                        <p className="text-green-600 font-medium">
                            No expiry alerts 🎉
                        </p>

                        <p className="text-sm text-gray-500 mt-1">
                            No products are expired or expiring soon.
                        </p>

                    </div>

                )}


            {/* Product List */}

            {!loading &&
                !error &&
                products.length > 0 && (

                    <div className="space-y-3">

                        {products.map(
                            (product) => (

                                <div
                                    key={product.id}
                                    className="flex items-center justify-between gap-4 border rounded-lg p-4 hover:bg-gray-50 transition"
                                >

                                    {/* Product Information */}

                                    <div className="min-w-0">

                                        <p className="font-medium text-gray-900 truncate">

                                            {product.product_name ||
                                                product.product_id}

                                        </p>


                                        {product.batch_number && (

                                            <p className="text-xs text-gray-500 mt-1">

                                                Batch:{" "}
                                                {product.batch_number}

                                            </p>

                                        )}


                                        <p className="text-xs text-gray-500 mt-1">

                                            Remaining:{" "}
                                            {product.remaining_quantity}

                                        </p>


                                        <p className="text-xs mt-1">

                                            Expiry:{" "}
                                            {new Date(
                                                product.expiry_date
                                            ).toLocaleDateString()}

                                        </p>

                                    </div>


                                    {/* Status */}

                                    <div className="flex flex-col items-end gap-2 shrink-0">

                                        {getStatusBadge(
                                            product.expiry_date
                                        )}

                                        <p className="text-xs">

                                            {getDaysText(
                                                product.expiry_date
                                            )}

                                        </p>


                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/inventory/${product.id}`
                                                )
                                            }
                                            className="text-xs border px-3 py-1 rounded-md hover:bg-gray-100"
                                        >
                                            View
                                        </button>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}


            {/* Manage Expiry */}

            {!loading &&
                !error &&
                products.length > 0 && (

                    <button
                        onClick={() =>
                            navigate("/expiry")
                        }
                        className="w-full mt-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50"
                    >
                        Manage Expiry
                    </button>

                )}

        </div>

    );

}


export default ExpiringProducts;
