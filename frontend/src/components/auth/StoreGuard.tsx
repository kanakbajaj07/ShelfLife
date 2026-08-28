import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import apiClient from "../../api/apiClient";

function StoreGuard() {
    const { dbUser, loading } = useAuth();
    const [isComplete, setIsComplete] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (loading || !dbUser) return;

        if (dbUser.store_id) {
            // Fetch store by store_id
            apiClient.get(`/stores/${dbUser.store_id}`)
                .then((res) => {
                    const storeData = res.data?.data;
                    if (storeData) {
                        setIsComplete(true);
                    } else {
                        setIsComplete(false); // Edge case: no store found
                    }
                })
                .catch((err) => {
                    console.error("Error fetching store in StoreGuard:", err);
                    setError(
                        err.response?.data?.message || 
                        err.message || 
                        "Failed to load store details"
                    );
                });
        } else {
            // No store_id exists
            setIsComplete(false);
        }
    }, [dbUser, loading]);

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="bg-white p-6 rounded-lg shadow-md max-w-lg w-full text-center">
                    <h2 className="text-xl font-semibold text-red-600 mb-2">Error Loading Store</h2>
                    <p className="text-gray-700">{error}</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="mt-6 px-4 py-2 bg-black text-white rounded-md"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (loading || isComplete === null) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading Store Data...</p>
            </div>
        );
    }

    if (!isComplete) {
        return <Navigate to="/store-setup" replace />;
    }

    return <Outlet />;
}

export default StoreGuard;
