import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAllInventory } from "../api/inventoryApi";
import { createWasteRecord } from "../api/wasteApi";
import { useTranslation } from "react-i18next";

function AddWaste() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();
    const navigate = useNavigate();

    const [batches, setBatches] = useState<any[]>([]);
    const [loadingBatches, setLoadingBatches] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        batch_id: "",
        quantity: "",
        reason: "EXPIRED",
        cost_loss: "",
        notes: ""
    });

    useEffect(() => {
        if (!dbUser?.store_id) return;
        loadBatches();
    }, [dbUser]);

    const loadBatches = async () => {
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        try {
            setLoadingBatches(true);
            const data = await getAllInventory(storeId);
            setBatches(data.data || data || []);
        } catch (error) {
            console.error("Failed to load inventory batches:", error);
        } finally {
            setLoadingBatches(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        if (!formData.batch_id || !formData.quantity || !formData.reason) {
            alert(t("waste.fillRequired", "Please fill in all required fields."));
            return;
        }

        try {
            setSubmitting(true);
            await createWasteRecord({
                store_id: storeId,
                batch_id: formData.batch_id,
                quantity: Number(formData.quantity),
                reason: formData.reason,
                cost_loss: formData.cost_loss ? Number(formData.cost_loss) : null,
                notes: formData.notes
            });
            navigate("/waste");
        } catch (error) {
            console.error("Failed to create waste record:", error);
            alert(t("waste.failedRecord", "Failed to record waste. Please check the quantities and try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">{t("waste.addWaste", "Add Waste Record")}</h1>
                    <p className="text-gray-500 mt-1">{t("waste.addWasteDesc", "Record disposed or expired inventory")}</p>
                </div>
                <button
                    onClick={() => navigate("/waste")}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                    &larr; {t("waste.backToWaste", "Back to Waste")}
                </button>
            </div>
            
            <div className="bg-white border rounded-lg p-6 max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t("waste.inventoryBatch", "Inventory Batch")} <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="batch_id"
                            value={formData.batch_id}
                            onChange={handleChange}
                            required
                            disabled={loadingBatches}
                            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-black"
                        >
                            <option value="">{t("waste.selectBatch", "Select a batch...")}</option>
                            {batches.map(batch => (
                                <option key={batch.id} value={batch.id}>
                                    {batch.product_id || batch.product?.name || t("waste.unknownProduct", "Unknown Product")} 
                                    {" - "} {t("waste.batch", "Batch")} {batch.batch_number} 
                                    {" "} ({batch.remaining_quantity} {t("waste.remaining", "remaining")})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {t("waste.quantityWasted", "Quantity Wasted")} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                min="0.01"
                                step="0.01"
                                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-black"
                                placeholder="e.g. 5"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                {t("waste.costLossInput", "Estimated Cost Loss (₹)")}
                            </label>
                            <input
                                type="number"
                                name="cost_loss"
                                value={formData.cost_loss}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-black"
                                placeholder="e.g. 150.00"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t("waste.reasonInput", "Reason")} <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-black"
                        >
                            <option value="EXPIRED">{t("waste.expired", "Expired")}</option>
                            <option value="DAMAGED">{t("waste.damaged", "Damaged")}</option>
                            <option value="STOLEN">{t("waste.stolen", "Stolen")}</option>
                            <option value="LOST">{t("waste.lost", "Lost")}</option>
                            <option value="QUALITY_ISSUE">{t("waste.qualityIssue", "Quality Issue")}</option>
                            <option value="OTHER">{t("waste.other", "Other")}</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t("waste.additionalNotes", "Additional Notes")}
                        </label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows={3}
                            className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-black"
                            placeholder={t("waste.extraDetails", "Add any extra details...")}
                        ></textarea>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/waste")}
                            className="px-6 py-3 border rounded-lg mr-4 hover:bg-gray-50 font-medium"
                        >
                            {t("waste.cancel", "Cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 font-medium disabled:bg-gray-400"
                        >
                            {submitting ? t("waste.saving", "Saving...") : t("waste.recordWaste", "Record Waste")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddWaste;
