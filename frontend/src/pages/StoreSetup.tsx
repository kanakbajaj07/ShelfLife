import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";

interface Store {
    id: string;
    name: string;
    store_type: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    timezone: string | null;
    currency: string | null;
}

function StoreSetup() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [store, setStore] = useState<Store | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        store_type: "",
        address: "",
        city: "",
        country: "",
        timezone: "Asia/Kolkata",
        currency: "INR",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadStore();
    }, [dbUser]);

    const loadStore = async () => {
        if (!dbUser?.store_id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await apiClient.get(`/stores/${dbUser.store_id}`);
            const storeData = response.data?.data;

            if (!storeData) {
                setError("Store not found. Please contact support.");
                return;
            }

            setStore(storeData);
            setFormData({
                name: storeData.name || "",
                store_type: storeData.store_type || "",
                address: storeData.address || "",
                city: storeData.city || "",
                country: storeData.country || "",
                timezone: storeData.timezone || "Asia/Kolkata",
                currency: storeData.currency || "INR",
            });

        } catch (error: any) {
            console.error("Error loading store:", error);
            setError(
                error?.response?.data?.message ||
                "Unable to load store details"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            if (store?.id || dbUser?.store_id) {
                const targetId = store?.id || dbUser?.store_id;
                await apiClient.put(`/stores/${targetId}`, formData);
            } else {
                // If creating a new store for the user
                await apiClient.post(`/stores`, formData);
            }
            
            // Redirect to dashboard after completing setup
            navigate("/dashboard");

        } catch (error: any) {
            console.error("Error updating store:", error);
            setError(
                error?.response?.data?.message ||
                "Unable to complete store setup"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p>{t("storeSetup.loadingStoreDetails", "Loading store details...")}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center">
            <div className="max-w-2xl w-full">
                <div className="mb-6 text-center">
                    <h1 className="text-3xl font-bold">
                        {t("storeSetup.welcome", "Welcome to ShelfLife!")}
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">
                        {t("storeSetup.completeDetails", "Please complete your store details to get started.")}
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-white rounded-lg shadow-lg p-8"
                >
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t("storeSetup.storeNameLabel", "Store Name")}
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder={t("storeSetup.placeholderStoreName", "Enter store name")}
                                className="w-full border rounded-lg px-3 py-2"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t("storeSetup.storeTypeLabel", "Store Type")}
                            </label>
                            <input
                                type="text"
                                name="store_type"
                                value={formData.store_type}
                                onChange={handleChange}
                                placeholder={t("storeSetup.placeholderStoreType", "e.g. Grocery, Pharmacy")}
                                className="w-full border rounded-lg px-3 py-2"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t("storeSetup.addressLabel", "Address")}
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder={t("storeSetup.placeholderAddress", "Enter store address")}
                                className="w-full border rounded-lg px-3 py-2"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t("storeSetup.cityLabel", "City")}
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Mumbai"
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t("storeSetup.countryLabel", "Country")}
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={formData.country}
                                    onChange={handleChange}
                                    placeholder="India"
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t("storeSetup.timezoneLabel", "Timezone")}
                                </label>
                                <input
                                    type="text"
                                    name="timezone"
                                    value={formData.timezone}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t("storeSetup.currencyLabel", "Currency")}
                                </label>
                                <input
                                    type="text"
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm mt-4 text-center">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-8 w-full py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
                    >
                        {saving ? t("storeSetup.saving", "Saving...") : t("storeSetup.completeSetup", "Complete Setup")}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default StoreSetup;
