import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getInventoryBatchById } from "../api/inventoryApi";
import { getStockMovementsByBatch } from "../api/stockMovementApi";
import { useTranslation } from "react-i18next";

function InventoryDetails() {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();

    const [inventory, setInventory] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const [movements, setMovements] = useState<any[]>([]);
    const [movementLoading, setMovementLoading] = useState(true);

    useEffect(() => {
        if (!id) return;

        loadInventoryDetails();
    }, [id]);

    const loadInventoryDetails = async () => {
        try {
            setLoading(true);
            setMovementLoading(true);

            const response = await getInventoryBatchById(id!);

            console.log("INVENTORY DETAILS:", response);

            setInventory(response.data || response);

            const movementResponse =
                await getStockMovementsByBatch(id!);

            console.log("STOCK MOVEMENTS:", movementResponse);

            setMovements(
                movementResponse.data || movementResponse
            );

        } catch (error) {
            console.error(
                "Error fetching inventory details:",
                error
            );
        } finally {
            setLoading(false);
            setMovementLoading(false);
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="p-6">
                <p>{t("inventory.loadingDetails", "Loading inventory details...")}</p>
            </div>
        );
    }

    // Not found
    if (!inventory) {
        return (
            <div className="p-6 space-y-4">

                <p className="text-red-500">
                    {t("inventory.notFound", "Inventory batch not found.")}
                </p>

                <button
                    onClick={() => navigate("/inventory")}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                    &larr; {t("inventory.backToInventory", "Back to Inventory")}
                </button>

            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>
                    <h1 className="text-3xl font-bold">
                        {t("inventory.inventoryDetails", "Inventory Details")}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        {t("inventory.detailsDescription", "View complete information about this inventory batch")}
                    </p>
                </div>

                <button
                    onClick={() => navigate("/inventory")}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                    &larr; {t("inventory.backToInventory", "Back to Inventory")}
                </button>

            </div>


            {/* Basic Information */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-6">
                    {t("inventory.batchInformation", "Batch Information")}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Product */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.productName", "Product Name")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.product_name ||
                                inventory.product?.name ||
                                inventory.product_id ||
                                "N/A"}
                        </p>
                    </div>


                    {/* Batch */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.batch", "Batch Number")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.batch_number || "N/A"}
                        </p>
                    </div>


                    {/* Status */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.status", "Status")}
                        </p>

                        <span className="inline-block mt-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                            {inventory.status || "N/A"}
                        </span>
                    </div>


                    {/* Initial Quantity */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.initialQuantity", "Initial Quantity")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.initial_quantity ?? 0}
                        </p>
                    </div>


                    {/* Remaining Quantity */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.remainingQuantity", "Remaining Quantity")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.remaining_quantity ?? 0}
                        </p>
                    </div>


                    {/* Buying Price */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.buyingPrice", "Buying Price")}
                        </p>

                        <p className="font-semibold mt-1">
                            ₹
                            {Number(
                                inventory.buying_price || 0
                            ).toFixed(2)}
                        </p>
                    </div>


                    {/* Selling Price */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.sellingPrice", "Selling Price")}
                        </p>

                        <p className="font-semibold mt-1">
                            ₹
                            {Number(
                                inventory.selling_price || 0
                            ).toFixed(2)}
                        </p>
                    </div>


                    {/* Purchase Date */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.purchaseDate", "Purchase Date")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.purchase_date
                                ? new Date(
                                      inventory.purchase_date
                                  ).toLocaleDateString()
                                : "N/A"}
                        </p>
                    </div>


                    {/* Expiry Date */}

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("inventory.expiryDate", "Expiry Date")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.expiry_date
                                ? new Date(
                                      inventory.expiry_date
                                  ).toLocaleDateString()
                                : "N/A"}
                        </p>
                    </div>

                </div>

            </div>


            {/* Quantity Summary */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="bg-white border rounded-lg p-5">

                    <p className="text-sm text-gray-500">
                        {t("inventory.initialQuantity", "Initial Quantity")}
                    </p>

                    <p className="text-2xl font-bold mt-2">
                        {inventory.initial_quantity ?? 0}
                    </p>

                </div>


                <div className="bg-white border rounded-lg p-5">

                    <p className="text-sm text-gray-500">
                        {t("inventory.remainingQuantity", "Remaining Quantity")}
                    </p>

                    <p className="text-2xl font-bold mt-2">
                        {inventory.remaining_quantity ?? 0}
                    </p>

                </div>


                <div className="bg-white border rounded-lg p-5">

                    <p className="text-sm text-gray-500">
                        {t("inventory.soldUsed", "Sold / Used")}
                    </p>

                    <p className="text-2xl font-bold mt-2">
                        {Math.max(
                            0,
                            Number(inventory.initial_quantity || 0) -
                            Number(inventory.remaining_quantity || 0)
                        )}
                    </p>

                </div>

            </div>


            {/* Dates */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-5">
                    {t("inventory.importantDates", "Important Dates")}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div>

                        <p className="text-sm text-gray-500">
                            {t("inventory.purchaseDate", "Purchase Date")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.purchase_date
                                ? new Date(
                                      inventory.purchase_date
                                  ).toLocaleDateString()
                                : "N/A"}
                        </p>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500">
                            {t("inventory.expiryDate", "Expiry Date")}
                        </p>

                        <p className="font-semibold mt-1">
                            {inventory.expiry_date
                                ? new Date(
                                      inventory.expiry_date
                                  ).toLocaleDateString()
                                : "N/A"}
                        </p>

                    </div>

                </div>

            </div>


            {/* Prices */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-5">
                    {t("inventory.pricing", "Pricing")}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div>

                        <p className="text-sm text-gray-500">
                            {t("inventory.buyingPrice", "Buying Price")}
                        </p>

                        <p className="text-lg font-semibold mt-1">
                            ₹
                            {Number(
                                inventory.buying_price || 0
                            ).toFixed(2)}
                        </p>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500">
                            {t("inventory.sellingPrice", "Selling Price")}
                        </p>

                        <p className="text-lg font-semibold mt-1">
                            ₹
                            {Number(
                                inventory.selling_price || 0
                            ).toFixed(2)}
                        </p>

                    </div>


                    <div>

                        <p className="text-sm text-gray-500">
                            {t("inventory.potentialValue", "Potential Value")}
                        </p>

                        <p className="text-lg font-semibold mt-1">
                            ₹
                            {(
                                Number(
                                    inventory.remaining_quantity || 0
                                ) *
                                Number(
                                    inventory.selling_price || 0
                                )
                            ).toFixed(2)}
                        </p>

                    </div>

                </div>

            </div>

            {/* Stock Movement History */}
            <div className="bg-white border rounded-lg overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-xl font-semibold">
                        {t("inventory.stockMovementHistory", "Stock Movement History")}
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">
                        {t("inventory.stockMovementDesc", "Track all quantity changes for this batch")}
                    </p>
                </div>

                {movementLoading ? (
                    <div className="p-6 text-center text-gray-500">
                        {t("inventory.loadingMovements", "Loading stock movements...")}
                    </div>
                ) : movements.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                        {t("inventory.noMovements", "No stock movements found.")}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="text-left p-4">{t("inventory.type", "Type")}</th>
                                    <th className="text-left p-4">{t("inventory.quantity", "Quantity")}</th>
                                    <th className="text-left p-4">{t("inventory.reason", "Reason")}</th>
                                    <th className="text-left p-4">{t("inventory.date", "Date")}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {movements.map((movement) => (
                                    <tr key={movement.id} className="border-b last:border-b-0">
                                        <td className="p-4">
                                            <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                                                {movement.movement_type}
                                            </span>
                                        </td>
                                        <td className="p-4 font-semibold">
                                            {movement.quantity}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {movement.reason || "N/A"}
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {movement.created_at
                                                ? new Date(movement.created_at).toLocaleString()
                                                : "N/A"}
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

export default InventoryDetails;