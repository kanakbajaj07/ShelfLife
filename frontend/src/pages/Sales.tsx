import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getSales } from "../api/salesApi";

function Sales() {

    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        if (!dbUser?.store_id) return;

        loadSales();

    }, [dbUser]);

    const loadSales = async () => {
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        try {

            setLoading(true);

            const data = await getSales(
                storeId
            );

            console.log("SALES:", data);

            setSales(data);

        } catch (error) {

            console.error(
                "Error fetching sales:",
                error
            );

        } finally {

            setLoading(false);

        }
    };


    if (loading) {

        return (
            <div className="p-6">
                <p>Loading sales...</p>
            </div>
        );

    }


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>

                    <h1 className="text-3xl font-bold">
                        Sales
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Manage sales and transactions
                    </p>

                </div>


                <button
                    onClick={() => navigate("/sales/new")}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                    + Create Sale
                </button>

            </div>


            {/* Sales Table */}

            <div className="bg-white border rounded-lg overflow-hidden">

                <table className="w-full">

                    <thead>

                        <tr className="bg-gray-100 border-b">

                            <th className="text-left p-4">
                                Sale Number
                            </th>

                            <th className="text-left p-4">
                                Sale Date
                            </th>

                            <th className="text-left p-4">
                                Payment Method
                            </th>

                            <th className="text-left p-4">
                                Total Amount
                            </th>

                            <th className="text-left p-4">
                                Status
                            </th>

                            <th className="text-left p-4">
                                Actions
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {sales.length === 0 ? (

                            <tr>

                                <td
                                    colSpan={6}
                                    className="p-6 text-center text-gray-500"
                                >
                                    No sales found.
                                </td>

                            </tr>

                        ) : (

                            sales.map((sale) => (

                                <tr
                                    key={sale.id}
                                    className="border-b last:border-0 hover:bg-gray-50"
                                >

                                    <td className="p-4">
                                        {sale.sale_number}
                                    </td>


                                    <td className="p-4">
                                        {new Date(
                                            sale.sale_date
                                        ).toLocaleDateString()}
                                    </td>


                                    <td className="p-4">
                                        {sale.payment_method || "-"}
                                    </td>


                                    <td className="p-4 font-medium">
                                        ₹{Number(
                                            sale.total_amount || 0
                                        ).toFixed(2)}
                                    </td>


                                    <td className="p-4">

                                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">

                                            {sale.status}

                                        </span>

                                    </td>


                                    <td className="p-4">

                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/sales/${sale.id}`
                                                )
                                            }
                                            className="px-3 py-1 border rounded-lg hover:bg-gray-100 text-sm"
                                        >
                                            View
                                        </button>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

}

export default Sales;