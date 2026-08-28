import { useState, useEffect } from "react";
import { notificationPreferenceApi, NotificationPreferences as NotificationPrefsType } from "../../api/notificationPreferenceApi";

export default function NotificationPreferences() {
    const [preferences, setPreferences] = useState<NotificationPrefsType | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        loadPreferences();
    }, []);

    const loadPreferences = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await notificationPreferenceApi.getPreferences();
            setPreferences(res.data);
        } catch (err: any) {
            console.error("Failed to load notification preferences", err);
            setError("Unable to load notification preferences.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (key: keyof NotificationPrefsType) => {
        if (!preferences) return;
        setPreferences(prev => {
            if (!prev) return prev;
            return {
                ...prev,
                [key]: !prev[key]
            };
        });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!preferences) return;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const res = await notificationPreferenceApi.updatePreferences(preferences);
            setPreferences(res.data);
            setMessage("Notification preferences updated successfully.");
            
            // Clear success message after 3 seconds
            setTimeout(() => setMessage(""), 3000);
        } catch (err: any) {
            console.error("Failed to update notification preferences", err);
            setError(err?.response?.data?.message || "Unable to update notification preferences. Your changes were not saved.");
            // Re-load actual preferences to revert optimistic/local state on failure
            await loadPreferences();
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-6">Loading notification preferences...</div>;
    }

    if (!preferences && error) {
        return <div className="p-6 text-red-500">{error}</div>;
    }

    if (!preferences) {
        return null; // Should not happen if API defaults correctly
    }

    // Standard styling for a modern toggle switch (using Tailwind)
    const ToggleSwitch = ({ 
        label, 
        description, 
        checked, 
        onChange 
    }: { 
        label: string; 
        description: string; 
        checked: boolean; 
        onChange: () => void 
    }) => (
        <div className="flex items-center justify-between py-4">
            <div className="flex flex-col max-w-[80%]">
                <span className="text-sm font-medium text-gray-900">{label}</span>
                <span className="text-sm text-gray-500">{description}</span>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={onChange}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                    checked ? 'bg-blue-600' : 'bg-gray-200'
                }`}
            >
                <span className="sr-only">Toggle {label}</span>
                <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                />
            </button>
        </div>
    );

    return (
        <form onSubmit={handleSave} className="bg-white rounded-lg shadow p-6 mt-8">
            <h2 className="text-xl font-semibold mb-1">Notification Settings</h2>
            <p className="text-gray-500 text-sm mb-6">Manage which automatic alerts you wish to receive.</p>

            <div className="divide-y divide-gray-200">
                <ToggleSwitch 
                    label="Low Stock Alerts"
                    description="Receive alerts when inventory falls below the configured threshold"
                    checked={preferences.low_stock_alerts}
                    onChange={() => handleToggle("low_stock_alerts")}
                />

                <ToggleSwitch 
                    label="Out of Stock Alerts"
                    description="Receive alerts when a product reaches zero stock"
                    checked={preferences.out_of_stock_alerts}
                    onChange={() => handleToggle("out_of_stock_alerts")}
                />

                <ToggleSwitch 
                    label="Expiring Soon Alerts"
                    description="Receive alerts when products are approaching expiry"
                    checked={preferences.expiry_alerts}
                    onChange={() => handleToggle("expiry_alerts")}
                />

                <ToggleSwitch 
                    label="Reorder Required Alerts"
                    description="Receive alerts when inventory reaches its reorder threshold"
                    checked={preferences.reorder_alerts}
                    onChange={() => handleToggle("reorder_alerts")}
                />
            </div>

            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
            {message && <p className="text-green-600 text-sm mt-4">{message}</p>}

            <button
                type="submit"
                disabled={saving}
                className="mt-6 px-5 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
            >
                {saving ? "Saving Preferences..." : "Save Preferences"}
            </button>
        </form>
    );
}
