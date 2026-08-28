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


interface Recommendation {

    id: string;

    type: "EXPIRY" | "LOW_STOCK" | "EXPIRED";

    title: string;

    message: string;

    priority: "HIGH" | "MEDIUM";

    batchId: string;

}


function AIRecommendations() {

    const { dbUser } = useAuth();

    const navigate = useNavigate();


    const [recommendations, setRecommendations] =
        useState<Recommendation[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    useEffect(() => {

        const generateRecommendations = async () => {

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


                const inventory: InventoryBatch[] =
                    response.data || [];


                console.log(
                    "AI RECOMMENDATION INVENTORY:",
                    inventory
                );


                const generatedRecommendations:
                    Recommendation[] = [];


                inventory.forEach(
                    (batch) => {

                        const productName =
                            batch.product_name ||
                            batch.product_id;


                        const daysRemaining =
                            getDaysRemaining(
                                batch.expiry_date
                            );


                        const expiryStatus =
                            getExpiryStatus(
                                batch.expiry_date
                            );


                        /*
                         * RULE 1
                         * Product is already expired
                         */

                        if (
                            expiryStatus ===
                            "EXPIRED"
                        ) {

                            generatedRecommendations.push({

                                id:
                                    `expired-${batch.id}`,

                                type:
                                    "EXPIRED",

                                title:
                                    `Remove ${productName}`,

                                message:
                                    `${productName} has expired. Remove this batch from active inventory.`,

                                priority:
                                    "HIGH",

                                batchId:
                                    batch.id,

                            });

                        }


                        /*
                         * RULE 2
                         * Product will expire within 7 days
                         */

                        else if (
                            expiryStatus ===
                            "EXPIRING_SOON"
                        ) {

                            generatedRecommendations.push({

                                id:
                                    `expiry-${batch.id}`,

                                type:
                                    "EXPIRY",

                                title:
                                    `Discount ${productName}`,

                                message:
                                    `${productName} expires in ${daysRemaining} ${daysRemaining === 1
                                        ? "day"
                                        : "days"
                                    }. Consider offering a discount.`,

                                priority:
                                    "HIGH",

                                batchId:
                                    batch.id,

                            });

                        }


                        /*
                         * RULE 3
                         * Low stock
                         */

                        if (
                            batch.remaining_quantity <=
                            10 &&
                            batch.remaining_quantity > 0
                        ) {

                            generatedRecommendations.push({

                                id:
                                    `stock-${batch.id}`,

                                type:
                                    "LOW_STOCK",

                                title:
                                    `Reorder ${productName}`,

                                message:
                                    `Only ${batch.remaining_quantity} units remain. Consider creating a purchase order.`,

                                priority:
                                    "MEDIUM",

                                batchId:
                                    batch.id,

                            });

                        }

                    }
                );


                /*
                 * HIGH priority recommendations first
                 */

                generatedRecommendations.sort(
                    (a, b) => {

                        if (
                            a.priority ===
                            "HIGH" &&
                            b.priority !==
                            "HIGH"
                        ) {

                            return -1;

                        }


                        if (
                            a.priority !==
                            "HIGH" &&
                            b.priority ===
                            "HIGH"
                        ) {

                            return 1;

                        }


                        return 0;

                    }
                );


                /*
                 * Dashboard only displays
                 * the first 5 recommendations
                 */

                setRecommendations(
                    generatedRecommendations.slice(
                        0,
                        5
                    )
                );


            } catch (err) {

                console.error(
                    "Error generating AI recommendations:",
                    err
                );

                setError(
                    "Unable to generate recommendations."
                );

            } finally {

                setLoading(false);

            }

        };


        generateRecommendations();

    }, [dbUser?.store_id]);


    const getIcon = (
        type: Recommendation["type"]
    ) => {

        switch (type) {

            case "EXPIRED":

                return "🔴";

            case "EXPIRY":

                return "🟡";

            case "LOW_STOCK":

                return "📦";

            default:

                return "💡";

        }

    };


    const getPriorityClass = (
        priority: Recommendation["priority"]
    ) => {

        if (
            priority === "HIGH"
        ) {

            return "bg-red-100 text-red-700";

        }

        return "bg-yellow-100 text-yellow-700";

    };


    return (

        <div className="bg-white p-6 rounded-lg shadow border border-blue-100">

            {/* Header */}

            <div className="flex items-center justify-between mb-4">

                <div>

                    <h3 className="text-lg font-medium text-blue-800">

                        AI Recommendations

                    </h3>

                    <p className="text-xs text-gray-500 mt-1">

                        Inventory-based suggestions

                    </p>

                </div>

            </div>


            {/* Loading */}

            {loading && (

                <p className="text-gray-500 text-sm">

                    Analyzing inventory...

                </p>

            )}


            {/* Error */}

            {!loading &&
                error && (

                    <p className="text-red-500 text-sm">

                        {error}

                    </p>

                )}


            {/* No recommendations */}

            {!loading &&
                !error &&
                recommendations.length === 0 && (

                    <div className="py-5">

                        <p className="text-green-600 text-sm font-medium">

                            ✓ No recommendations right now.

                        </p>

                        <p className="text-gray-500 text-xs mt-1">

                            Your inventory currently looks healthy.

                        </p>

                    </div>

                )}


            {/* Recommendations */}

            {!loading &&
                !error &&
                recommendations.length > 0 && (

                    <div className="space-y-4">

                        {recommendations.map(
                            (recommendation) => (

                                <div
                                    key={
                                        recommendation.id
                                    }
                                    className="border rounded-lg p-3"
                                >

                                    <div className="flex items-start gap-3">

                                        {/* Icon */}

                                        <div className="text-lg">

                                            {getIcon(
                                                recommendation.type
                                            )}

                                        </div>


                                        {/* Content */}

                                        <div className="flex-1">

                                            <div className="flex items-start justify-between gap-2">

                                                <p className="text-sm font-medium text-gray-900">

                                                    {
                                                        recommendation.title
                                                    }

                                                </p>


                                                <span
                                                    className={`text-xs px-2 py-1 rounded-full ${getPriorityClass(
                                                        recommendation.priority
                                                    )}`}
                                                >

                                                    {
                                                        recommendation.priority
                                                    }

                                                </span>

                                            </div>


                                            <p className="text-xs text-gray-500 mt-1">

                                                {
                                                    recommendation.message
                                                }

                                            </p>


                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/inventory/${recommendation.batchId}`
                                                    )
                                                }
                                                className="text-xs text-blue-600 hover:underline mt-2"
                                            >

                                                View Inventory

                                            </button>

                                        </div>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

        </div>

    );

}


export default AIRecommendations;
