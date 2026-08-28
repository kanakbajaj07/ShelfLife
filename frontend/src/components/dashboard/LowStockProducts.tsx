import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getAllInventory } from "../../api/inventoryApi";


interface InventoryBatch {

    id: string;

    product_id: string;

    product_name?: string;

    batch_number?: string;

    remaining_quantity: number;

    initial_quantity?: number;

    expiry_date?: string;

}


function LowStockProducts() {

    const { dbUser } = useAuth();

    const navigate = useNavigate();


    const [products, setProducts] =
        useState<InventoryBatch[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    useEffect(() => {

        const loadLowStockProducts = async () => {

            if (!dbUser?.store_id) {

                setLoading(false);

                return;

            }


            try {

                setLoading(true);

                setError("");


                const response =
                    await getAllInventory(
                        dbUser.store_id
                    );


                console.log(
                    "LOW STOCK INVENTORY:",
                    response
                );


                const inventory: InventoryBatch[] =
                    response.data || [];


                /*
                 * LOW STOCK RULE
                 *
                 * If remaining quantity
                 * is 10 or less,
                 * consider it low stock.
                 */

                const lowStock =
                    inventory.filter(
                        (batch) => {

                            return (
                                Number(
                                    batch.remaining_quantity
                                ) <= 10 &&
                                Number(
                                    batch.remaining_quantity
                                ) > 0
                            );

                        }
                    );


                /*
                 * Lowest stock first
                 */

                lowStock.sort(
                    (a, b) => {

                        return (
                            Number(
                                a.remaining_quantity
                            ) -
                            Number(
                                b.remaining_quantity
                            )
                        );

                    }
                );


                /*
                 * Show only 5 products
                 * on dashboard.
                 */

                setProducts(
                    lowStock.slice(0, 5)
                );


            } catch (err) {

                console.error(
                    "Error loading low stock products:",
                    err
                );

                setError(
                    "Failed to load low stock products."
                );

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

                        Low Stock Products

                    </h2>

                    <p className="text-sm text-gray-500 mt-1">

                        Products that may need to be reordered

                    </p>

                </div>


                <button
                    onClick={() =>
                        navigate("/inventory")
                    }
                    className="text-sm text-blue-600 hover:underline"
                >

                    View Inventory

                </button>

            </div>


            {/* Loading */}

            {loading && (

                <div className="py-8 text-center">

                    <p className="text-gray-500">

                        Checking stock levels...

                    </p>

                </div>

            )}


            {/* Error */}

            {!loading &&
                error && (

                    <div className="py-8 text-center">

                        <p className="text-red-500 text-sm">

                            {error}

                        </p>

                    </div>

                )}


            {/* No Low Stock */}

            {!loading &&
                !error &&
                products.length === 0 && (

                    <div className="py-8 text-center">

                        <p className="text-green-600 font-medium">

                            ✓ Stock levels look good

                        </p>

                        <p className="text-sm text-gray-500 mt-1">

                            No products are currently low on stock.

                        </p>

                    </div>

                )}


            {/* Low Stock Products */}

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

                                    {/* Product information */}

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

                                            Initial quantity:{" "}
                                            {product.initial_quantity ??
                                                "N/A"}

                                        </p>

                                    </div>


                                    {/* Quantity */}

                                    <div className="text-right shrink-0">

                                        <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">

                                            {product.remaining_quantity}{" "}
                                            left

                                        </span>


                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/inventory/${product.id}`
                                                )
                                            }
                                            className="block text-xs text-blue-600 hover:underline mt-2 ml-auto"
                                        >

                                            View

                                        </button>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}


            {/* Reorder message */}

            {!loading &&
                !error &&
                products.length > 0 && (

                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">

                        <p className="text-sm text-yellow-800">

                            ⚠️ Some products have low stock.
                            Consider creating a purchase order.

                        </p>

                    </div>

                )}

        </div>

    );

}


export default LowStockProducts;