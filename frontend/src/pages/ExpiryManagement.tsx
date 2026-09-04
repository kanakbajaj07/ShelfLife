import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAllInventory } from "../api/inventoryApi";
import { useAuth } from "../context/AuthContext";

import {
    getExpiryStatus,
    getDaysRemaining,
} from "../utils/expiryUtils";
import { useTranslation } from "react-i18next";

function ExpiryManagement() {
    const { t } = useTranslation();

    const navigate = useNavigate();
    const { dbUser } = useAuth();

    const [batches, setBatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [filter, setFilter] = useState<
        "ALL" | "EXPIRED" | "EXPIRING_SOON" | "FRESH"
    >("ALL");

    useEffect(() => {

        const loadInventory = async () => {

            if (!dbUser?.store_id) {
                setLoading(false);
                return;
            }

            try {

                setLoading(true);

                const response =
                    await getAllInventory(dbUser.store_id);

                setBatches(response.data || []);

            } catch (error) {

                console.error(
                    "Failed to fetch inventory:",
                    error
                );

            } finally {

                setLoading(false);

            }
        };

        loadInventory();

    }, [dbUser?.store_id]);


    /*
     * Calculate expiry statistics
     */

    const expiryStats = useMemo(() => {

        let expired = 0;
        let expiringSoon = 0;
        let fresh = 0;

        batches.forEach((batch) => {

            const status =
                getExpiryStatus(batch.expiry_date);

            if (status === "EXPIRED") {
                expired++;
            }

            if (status === "EXPIRING_SOON") {
                expiringSoon++;
            }

            if (status === "FRESH") {
                fresh++;
            }

        });

        return {
            total: batches.length,
            expired,
            expiringSoon,
            fresh,
        };

    }, [batches]);


    /*
     * Filter batches
     */

    const filteredBatches = useMemo(() => {

        if (filter === "ALL") {
            return batches;
        }

        return batches.filter((batch) => {

            return (
                getExpiryStatus(batch.expiry_date) ===
                filter
            );

        });

    }, [batches, filter]);


    /*
     * Status badge
     */

    const getStatusBadge = (status: string) => {

        if (status === "EXPIRED") {

            return (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                    {t("expiry.expired", "Expired")}
                </span>
            );

        }

        if (status === "EXPIRING_SOON") {

            return (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-700">
                    {t("expiry.expiringSoon", "Expiring Soon")}
                </span>
            );

        }

        return (
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                {t("expiry.fresh", "Fresh")}
            </span>
        );

    };


    /*
     * Days remaining text
     */

    const getDaysText = (days: number) => {

        if (days < 0) {

            return (
                <span className="text-red-600 font-medium">
                    {t("expiry.expiredDaysAgo", { days: Math.abs(days) })}
                </span>
            );

        }

        if (days === 0) {

            return (
                <span className="text-red-600 font-medium">
                    {t("expiry.expiresToday", "Expires today")}
                </span>
            );

        }

        if (days <= 7) {

            return (
                <span className="text-yellow-600 font-medium">
                    {t("expiry.daysRemaining", { days: days })}
                </span>
            );

        }

        return (
            <span className="text-green-600 font-medium">
                {t("expiry.daysRemaining", { days: days })}
            </span>
        );

    };


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>

                    <h1 className="text-3xl font-bold">
                        {t("expiry.title", "Expiry Management")}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        {t("expiry.description", "Monitor products approaching expiry")}
                    </p>

                </div>

                <button
                    onClick={() => navigate("/inventory")}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                    {t("expiry.viewInventory", "View Inventory")}
                </button>

            </div>


            {/* Statistics */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                {/* Total */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        {t("expiry.totalBatches", "Total Batches")}
                    </p>

                    <p className="text-3xl font-bold mt-2">
                        {expiryStats.total}
                    </p>

                </div>


                {/* Expired */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        {t("expiry.expired", "Expired")}
                    </p>

                    <p className="text-3xl font-bold text-red-600 mt-2">
                        {expiryStats.expired}
                    </p>

                </div>


                {/* Expiring */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        {t("expiry.expiringSoon", "Expiring Soon")}
                    </p>

                    <p className="text-3xl font-bold text-yellow-600 mt-2">
                        {expiryStats.expiringSoon}
                    </p>

                </div>


                {/* Fresh */}

                <div className="bg-white border rounded-xl p-5">

                    <p className="text-sm text-gray-500">
                        {t("expiry.fresh", "Fresh")}
                    </p>

                    <p className="text-3xl font-bold text-green-600 mt-2">
                        {expiryStats.fresh}
                    </p>

                </div>

            </div>


            {/* Filters */}

            <div className="bg-white border rounded-xl p-4">

                <div className="flex flex-wrap gap-3">

                    <button
                        onClick={() => setFilter("ALL")}
                        className={`px-4 py-2 rounded-lg ${
                            filter === "ALL"
                                ? "bg-black text-white"
                                : "bg-gray-100 hover:bg-gray-200"
                        }`}
                    >
                        {t("expiry.all", "All")}
                    </button>

                    <button
                        onClick={() =>
                            setFilter("EXPIRED")
                        }
                        className={`px-4 py-2 rounded-lg ${
                            filter === "EXPIRED"
                                ? "bg-red-600 text-white"
                                : "bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                    >
                        {t("expiry.expired", "Expired")}
                    </button>

                    <button
                        onClick={() =>
                            setFilter("EXPIRING_SOON")
                        }
                        className={`px-4 py-2 rounded-lg ${
                            filter === "EXPIRING_SOON"
                                ? "bg-yellow-500 text-white"
                                : "bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                        }`}
                    >
                        {t("expiry.expiringSoon", "Expiring Soon")}
                    </button>

                    <button
                        onClick={() => setFilter("FRESH")}
                        className={`px-4 py-2 rounded-lg ${
                            filter === "FRESH"
                                ? "bg-green-600 text-white"
                                : "bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                    >
                        {t("expiry.fresh", "Fresh")}
                    </button>

                </div>

            </div>


            {/* Table */}

            <div className="bg-white border rounded-xl overflow-hidden">

                <div className="p-5 border-b">

                    <h2 className="text-lg font-semibold">
                        {t("expiry.details", "Expiry Details")}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        {t("expiry.batchesFound", { count: filteredBatches.length })}
                    </p>

                </div>


                {loading ? (

                    <div className="p-10 text-center text-gray-500">
                        {t("expiry.loading", "Loading expiry information...")}
                    </div>

                ) : filteredBatches.length === 0 ? (

                    <div className="p-10 text-center">

                        <p className="text-gray-500">
                            {t("expiry.noBatches", "No inventory batches found for this filter.")}
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full">

                            <thead className="bg-gray-50 border-b">

                                <tr>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.productName", "Product")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.batch", "Batch")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.remainingQty", "Remaining Qty")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.expiryDate", "Expiry Date")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.daysRemainingTitle", "Days Remaining")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.status", "Status")}
                                    </th>

                                    <th className="text-left p-4 font-medium text-gray-600">
                                        {t("expiry.action", "Action")}
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredBatches.map((batch) => {

                                    const daysRemaining =
                                        getDaysRemaining(
                                            batch.expiry_date
                                        );

                                    const status =
                                        getExpiryStatus(
                                            batch.expiry_date
                                        );

                                    return (

                                        <tr
                                            key={batch.id}
                                            className="border-b last:border-b-0 hover:bg-gray-50"
                                        >

                                            {/* Product */}

                                            <td className="p-4">

                                                <p className="font-medium">
                                                    {batch.product_name ||
                                                        batch.product?.name ||
                                                        batch.product_id ||
                                                        "N/A"}
                                                </p>

                                            </td>


                                            {/* Batch */}

                                            <td className="p-4 text-gray-600">

                                                {batch.batch_number ||
                                                    "N/A"}

                                            </td>


                                            {/* Quantity */}

                                            <td className="p-4">

                                                {batch.remaining_quantity ??
                                                    0}

                                            </td>


                                            {/* Expiry */}

                                            <td className="p-4 text-gray-600">

                                                {batch.expiry_date
                                                    ? new Date(
                                                          batch.expiry_date
                                                      ).toLocaleDateString(
                                                          "en-IN"
                                                      )
                                                    : "N/A"}

                                            </td>


                                            {/* Days */}

                                            <td className="p-4">

                                                {getDaysText(
                                                    daysRemaining
                                                )}

                                            </td>


                                            {/* Status */}

                                            <td className="p-4">

                                                {getStatusBadge(
                                                    status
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
                                                    className="text-sm px-3 py-2 border rounded-lg hover:bg-gray-100"
                                                >
                                                    {t("expiry.view", "View")}
                                                </button>

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>

    );

}

export default ExpiryManagement;