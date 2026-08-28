import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getAllWasteRecords } from "../api/wasteApi";
import { useNavigate } from "react-router-dom";

function Waste() {

    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [records, setRecords] = useState<any[]>([]);

    useEffect(() => {

        if (!dbUser?.store_id) return;

        loadWaste();

    }, [dbUser]);

    const loadWaste = async () => {
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        try {

            console.log("STORE ID:", storeId);

            const data = await getAllWasteRecords(
                storeId
            );

            console.log("WASTE DATA:", data);

            setRecords(data.data || data || []);

        } catch (err) {

            console.log("WASTE ERROR:", err);

        }

    };

    return (

        <div className="p-6">

            <div className="flex items-center justify-between mb-6">

                <div>
                    <h1 className="text-3xl font-bold">
                        Waste Management
                    </h1>

                    <p className="text-gray-500 mt-1">
                        Track and manage wasted inventory
                    </p>
                </div>

                <button
                    onClick={() => navigate("/waste/new")}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                    + Add Waste
                </button>

            </div>

            <table className="w-full border">

                <thead>

                    <tr className="bg-gray-200">

                        <th className="p-3">Reason</th>

                        <th className="p-3">Quantity</th>

                        <th className="p-3">Cost Loss</th>

                        <th className="p-3">Disposed At</th>

                    </tr>

                </thead>

                <tbody>

                    {records.map((item: any) => (

                        <tr key={item.id}>

                            <td className="p-3">
                                {item.reason}
                            </td>

                            <td className="p-3">
                                {item.quantity}
                            </td>

                            <td className="p-3">
                                ₹{item.cost_loss}
                            </td>

                            <td className="p-3">
                                {new Date(item.disposed_at).toLocaleDateString()}
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    );
}

export default Waste;