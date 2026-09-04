import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllInventory } from "../api/inventoryApi";
import { useAuth } from "../context/AuthContext";
import {
    getExpiryStatus,
    getDaysRemaining
} from "../utils/expiryUtils";
import { useTranslation } from "react-i18next";

function Inventory() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { dbUser } = useAuth();

    const [batches, setBatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Search and filter states
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [expiryFilter, setExpiryFilter] = useState("ALL");


    // Fetch inventory
    useEffect(() => {

        const fetchBatches = async () => {

            if (dbUser?.store_id) {

                try {

                    const response =
                        await getAllInventory(dbUser.store_id);

                    setBatches(response.data || []);

                } catch (error) {

                    console.error(
                        "Failed to fetch inventory batches:",
                        error
                    );

                } finally {

                    setLoading(false);

                }

            } else {

                setLoading(false);

            }
        };

        fetchBatches();

    }, [dbUser]);


    // Filter inventory
    const filteredBatches = batches.filter((batch) => {

        const daysRemaining =
            getDaysRemaining(batch.expiry_date);

        const expiryStatus =
            getExpiryStatus(batch.expiry_date);


        // -------------------------
        // Search
        // -------------------------

        const searchText = search.toLowerCase();

        const productName = (batch.product_name || batch.product?.name || batch.product_id || "").toLowerCase();
        const batchNumber = (batch.batch_number || "").toLowerCase();

        const matchesSearch =
            productName.includes(searchText) ||
            batchNumber.includes(searchText);


        if (!matchesSearch) {
            return false;
        }


        // -------------------------
        // Status filter
        // -------------------------

        let matchesStatus = true;

        if (statusFilter === "FRESH") {

            matchesStatus =
                expiryStatus === "FRESH" &&
                batch.remaining_quantity > 0;

        }

        if (statusFilter === "EXPIRING_SOON") {

            matchesStatus =
                expiryStatus === "EXPIRING_SOON" &&
                batch.remaining_quantity > 0;

        }

        if (statusFilter === "EXPIRED") {

            matchesStatus =
                expiryStatus === "EXPIRED";

        }

        if (statusFilter === "OUT_OF_STOCK") {

            matchesStatus =
                Number(batch.remaining_quantity) <= 0;

        }


        if (!matchesStatus) {
            return false;
        }


        // -------------------------
        // Expiry filter
        // -------------------------

        let matchesExpiry = true;

        if (expiryFilter === "7_DAYS") {

            matchesExpiry =
                daysRemaining >= 0 &&
                daysRemaining <= 7;

        }

        if (expiryFilter === "30_DAYS") {

            matchesExpiry =
                daysRemaining >= 0 &&
                daysRemaining <= 30;

        }

        if (expiryFilter === "EXPIRED") {

            matchesExpiry =
                daysRemaining < 0;

        }


        return matchesExpiry;

    });


    // Clear filters
    const clearFilters = () => {

        setSearch("");
        setStatusFilter("ALL");
        setExpiryFilter("ALL");

    };


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>

                    <h1 className="text-2xl font-bold">
                        {t("inventory.title", "Inventory")}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        {t("inventory.description", "Manage inventory batches and expiry dates")}
                    </p>

                </div>


                {dbUser?.role_name !== "Employee" && (
                    <button
                        onClick={() => navigate("/inventory/new")}
                        className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                    >
                        {t("inventory.addInventory", "Add Inventory")}
                    </button>
                )}

            </div>


            {/* Search and Filters */}

            <div className="bg-white border rounded-xl p-4">

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                    {/* Search */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("inventory.search", "Search")}
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder={t("inventory.searchPlaceholder", "Product Name or Batch...")}
                            className="w-full border rounded-lg px-3 py-2"
                        />

                    </div>


                    {/* Status */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("inventory.status", "Status")}
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value="ALL">
                                {t("inventory.all", "All")}
                            </option>

                            <option value="FRESH">
                                {t("inventory.fresh", "Fresh")}
                            </option>

                            <option value="EXPIRING_SOON">
                                {t("inventory.expiringSoon", "Expiring Soon")}
                            </option>

                            <option value="EXPIRED">
                                {t("inventory.expired", "Expired")}
                            </option>

                            <option value="OUT_OF_STOCK">
                                {t("inventory.outOfStock", "Out of Stock")}
                            </option>

                        </select>

                    </div>


                    {/* Expiry */}

                    <div>

                        <label className="block text-sm font-medium mb-1">
                            {t("inventory.expiry", "Expiry")}
                        </label>

                        <select
                            value={expiryFilter}
                            onChange={(e) =>
                                setExpiryFilter(e.target.value)
                            }
                            className="w-full border rounded-lg px-3 py-2"
                        >

                            <option value="ALL">
                                {t("inventory.all", "All")}
                            </option>

                            <option value="7_DAYS">
                                {t("inventory.expiringWithin7", "Expiring within 7 days")}
                            </option>

                            <option value="30_DAYS">
                                {t("inventory.expiringWithin30", "Expiring within 30 days")}
                            </option>

                            <option value="EXPIRED">
                                {t("inventory.alreadyExpired", "Already Expired")}
                            </option>

                        </select>

                    </div>


                    {/* Clear */}

                    <div className="flex items-end">

                        <button
                            onClick={clearFilters}
                            className="w-full border rounded-lg px-3 py-2 hover:bg-gray-50"
                        >
                            {t("inventory.clearFilters", "Clear Filters")}
                        </button>

                    </div>

                </div>

            </div>


            {/* Result Count */}

            {!loading && (

                <div className="text-sm text-gray-500">

                    {t("inventory.showing", "Showing ")}
                    <span className="font-semibold text-gray-800">
                        {filteredBatches.length}
                    </span>{" "}
                    {t("inventory.of", "of ")}
                    <span className="font-semibold text-gray-800">
                        {batches.length}
                    </span>{" "}
                    {t("inventory.inventoryBatches", "inventory batches")}

                </div>

            )}


            {/* Inventory Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <table className="w-full">

                    <thead className="bg-gray-50 border-b">

                        <tr>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.productName", "Product Name")}
                            </th>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.batch", "Batch")}
                            </th>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.quantity", "Quantity (Rem/Init)")}
                            </th>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.expiryDate", "Expiry Date")}
                            </th>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.status", "Status")}
                            </th>

                            <th className="text-left p-4 font-medium text-gray-600">
                                {t("inventory.action", "Action")}
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {loading ? (

                            <tr>

                                <td
                                    colSpan={6}
                                    className="p-6 text-center text-gray-500"
                                >
                                    {t("inventory.loading", "Loading inventory...")}
                                </td>

                            </tr>

                        ) : filteredBatches.length === 0 ? (

                            <tr>

                                <td
                                    colSpan={6}
                                    className="p-6 text-center text-gray-500"
                                >

                                    {t("inventory.noBatches", "No inventory batches match your filters.")}

                                </td>

                            </tr>

                        ) : (

                            filteredBatches.map((batch) => {

                                const daysRemaining =
                                    getDaysRemaining(
                                        batch.expiry_date
                                    );

                                const expiryStatus =
                                    getExpiryStatus(
                                        batch.expiry_date
                                    );


                                return (

                                    <tr
                                        key={batch.id}
                                        className="border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                                    >

                                        {/* Product */}

                                        <td className="p-4 text-gray-800 font-medium">

                                            {batch.product_name || batch.product_id}

                                        </td>


                                        {/* Batch */}

                                        <td className="p-4 text-gray-600">

                                            {batch.batch_number}

                                        </td>


                                        {/* Quantity */}

                                        <td className="p-4 text-gray-600">

                                            {batch.remaining_quantity}
                                            {" / "}
                                            {batch.initial_quantity}

                                        </td>


                                        {/* Expiry */}

                                        <td className="p-4 text-gray-600">

                                            {daysRemaining < 0

                                                ? t("inventory.expiredDaysAgo", { days: Math.abs(daysRemaining) })

                                                : daysRemaining === 0

                                                    ? t("inventory.expiresToday")

                                                    : t("inventory.daysRemaining", { days: daysRemaining })

                                            }

                                        </td>


                                        {/* Status */}

                                        <td className="p-4">

                                            {Number(batch.remaining_quantity) <= 0 && (

                                                <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                                                    {t("inventory.outOfStock", "Out of Stock")}
                                                </span>

                                            )}

                                            {Number(batch.remaining_quantity) > 0 &&
                                                expiryStatus === "EXPIRED" && (

                                                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                                                        {t("inventory.expired", "Expired")}
                                                    </span>

                                                )}

                                            {Number(batch.remaining_quantity) > 0 &&
                                                expiryStatus === "EXPIRING_SOON" && (

                                                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-700">
                                                        {t("inventory.expiringSoon", "Expiring Soon")}
                                                    </span>

                                                )}

                                            {Number(batch.remaining_quantity) > 0 &&
                                                expiryStatus === "FRESH" && (

                                                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                                                        {t("inventory.fresh", "Fresh")}
                                                    </span>

                                                )}

                                        </td>


                                        {/* Action */}

                                        <td className="p-4">

                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/inventory/${batch.id}`
                                                    )
                                                }
                                                className="px-3 py-1 border rounded-lg hover:bg-gray-100 text-sm"
                                            >
                                                {t("inventory.view", "View")}
                                            </button>

                                        </td>

                                    </tr>

                                );

                            })

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

}

export default Inventory;