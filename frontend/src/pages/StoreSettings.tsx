import { useEffect, useState } from "react";
import apiClient from "../api/apiClient";
import NotificationPreferences from "../components/settings/NotificationPreferences";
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

function StoreSettings() {
    const { t } = useTranslation();

    const [store, setStore] = useState<Store | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        store_type: "",
        address: "",
        city: "",
        country: "",
        timezone: "",
        currency: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        loadStore();
    }, []);

    const loadStore = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiClient.get("/stores");

            const storeData = response.data?.data?.[0];

            if (!storeData) {
                setError("Store not found");
                return;
            }

            setStore(storeData);

            setFormData({
                name: storeData.name || "",
                store_type: storeData.store_type || "",
                address: storeData.address || "",
                city: storeData.city || "",
                country: storeData.country || "",
                timezone: storeData.timezone || "",
                currency: storeData.currency || "",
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
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (!store?.id) {
            setError("Store ID not found");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const response = await apiClient.put(
                `/stores/${store.id}`,
                formData
            );

            const updatedStore = response.data?.data;

            setStore(updatedStore);

            setMessage("Store details updated successfully.");

        } catch (error: any) {
            console.error("Error updating store:", error);

            setError(
                error?.response?.data?.message ||
                "Unable to update store"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                {t("settings.loadingStoreDetails", "Loading store details...")}
            </div>
        );
    }

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-2xl font-semibold">
                    {t("settings.storeSettingsTitle", "Store Settings")}
                </h1>

                <p className="text-gray-500 mt-1">
                    {t("settings.manageStoreDesc", "Manage your store information.")}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="bg-white rounded-lg shadow p-6"
            >

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.storeNameLabel", "Store Name")}
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.storeTypeLabel", "Store Type")}
                        </label>

                        <input
                            type="text"
                            name="store_type"
                            value={formData.store_type}
                            onChange={handleChange}
                            placeholder="e.g. Grocery"
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.addressLabel", "Address")}
                        </label>

                        <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.cityLabel", "City")}
                        </label>

                        <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.countryLabel", "Country")}
                        </label>

                        <input
                            type="text"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.timezoneLabel", "Timezone")}
                        </label>

                        <input
                            type="text"
                            name="timezone"
                            value={formData.timezone}
                            onChange={handleChange}
                            placeholder="Asia/Kolkata"
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            {t("settings.currencyLabel", "Currency")}
                        </label>

                        <input
                            type="text"
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                            placeholder="INR"
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>

                </div>

                {error && (
                    <p className="text-red-500 text-sm mt-4">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="text-green-600 text-sm mt-4">
                        {message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="mt-6 px-5 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                >
                    {saving
                        ? t("settings.saving", "Saving...")
                        : t("settings.saveStoreDetails", "Save Store Details")}
                </button>

            </form>

            <NotificationPreferences />

        </div>
    );
}

export default StoreSettings;