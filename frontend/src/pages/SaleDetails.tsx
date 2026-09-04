import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSaleById } from "../api/salesApi";
import { useTranslation } from "react-i18next";

function SaleDetails() {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();

    const [sale, setSale] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;

        loadSale();
    }, [id]);

    const loadSale = async () => {
        try {
            setLoading(true);

            const response = await getSaleById(id!);

            console.log("SALE DETAILS:", response);

            setSale(response.data || response);

        } catch (error) {
            console.error("Error fetching sale:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <p>{t("sales.loadingDetails", "Loading sale details...")}</p>
            </div>
        );
    }

    if (!sale) {
        return (
            <div className="p-6">
                <p className="text-red-500">
                    {t("sales.notFound", "Sale not found.")}
                </p>

                <button
                    onClick={() => navigate("/sales")}
                    className="mt-4 px-4 py-2 bg-black text-white rounded-lg"
                >
                    {t("sales.backToSales", "Back to Sales")}
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>
                    <h1 className="text-3xl font-bold">
                        {t("sales.saleDetails", "Sale Details")}
                    </h1>

                    <p className="text-gray-500 mt-1">
                        {t("sales.detailsDesc", "View complete sale information")}
                    </p>
                </div>

                <button
                    onClick={() => navigate("/sales")}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                    &larr; {t("sales.backToSales", "Back to Sales")}
                </button>

            </div>


            {/* Sale Information */}

            <div className="bg-white border rounded-lg p-6">

                <h2 className="text-xl font-semibold mb-5">
                    {t("sales.saleInformation", "Sale Information")}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.saleNumber", "Sale Number")}
                        </p>

                        <p className="font-semibold mt-1">
                            {sale.sale_number}
                        </p>
                    </div>


                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.saleDate", "Sale Date")}
                        </p>

                        <p className="font-semibold mt-1">
                            {new Date(
                                sale.sale_date
                            ).toLocaleDateString()}
                        </p>
                    </div>


                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.paymentMethod", "Payment Method")}
                        </p>

                        <p className="font-medium text-gray-900">
                            {sale.payment_method ? (t(`sales.payment_${sale.payment_method.toLowerCase()}`, sale.payment_method) as string) : (t("sales.notSpecified", "Not specified") as string)}
                        </p>
                    </div>


                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.status", "Status")}
                        </p>

                        <span className="inline-block mt-1 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                            {t(`sales.status_${sale.status.toLowerCase()}`, sale.status) as string}
                        </span>
                    </div>


                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.createdAt", "Created At")}
                        </p>

                        <p className="font-semibold mt-1">
                            {sale.created_at
                                ? new Date(
                                      sale.created_at
                                  ).toLocaleString()
                                : "-"}
                        </p>
                    </div>


                    <div>
                        <p className="text-sm text-gray-500">
                            {t("sales.notes", "Notes")}
                        </p>

                        <p className="font-semibold mt-1">
                            {sale.notes || t("sales.noNotes", "No notes")}
                        </p>
                    </div>

                </div>

            </div>


            {/* Sale Items */}

            <div className="bg-white border rounded-lg overflow-hidden">

                <div className="p-6 border-b">

                    <h2 className="text-xl font-semibold">
                        {t("sales.saleItems", "Sale Items")}
                    </h2>

                </div>


                <table className="w-full">

                    <thead>

                        <tr className="bg-gray-100 border-b">

                            <th className="text-left p-4">
                                {t("sales.product", "Product")}
                            </th>

                            <th className="text-left p-4">
                                {t("sales.quantity", "Quantity")}
                            </th>

                            <th className="text-left p-4">
                                {t("sales.unitPrice", "Unit Price")}
                            </th>

                            <th className="text-left p-4">
                                {t("sales.discount", "Discount")}
                            </th>

                            <th className="text-left p-4">
                                {t("sales.total", "Total")}
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {sale.items?.length > 0 ? (

                            sale.items.map(
                                (item: any, index: number) => (

                                    <tr
                                        key={item.id || index}
                                        className="border-b last:border-0"
                                    >

                                        <td className="p-4">

                                            {item.product_name ||
                                                item.product_id}

                                        </td>


                                        <td className="p-4">
                                            {item.quantity}
                                        </td>


                                        <td className="p-4">
                                            ₹
                                            {Number(
                                                item.unit_price
                                            ).toFixed(2)}
                                        </td>


                                        <td className="p-4">
                                            {item.discount_percent || 0}%
                                        </td>


                                        <td className="p-4 font-medium">
                                            ₹
                                            {Number(
                                                item.total_price
                                            ).toFixed(2)}
                                        </td>

                                    </tr>

                                )
                            )

                        ) : (

                            <tr>

                                <td
                                    colSpan={5}
                                    className="p-6 text-center text-gray-500"
                                >
                                    {t("sales.noItems", "No sale items found.")}
                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>


            {/* Payment Summary */}

            <div className="bg-white border rounded-lg p-6">

                <div className="max-w-md ml-auto space-y-3">

                    <div className="flex justify-between">

                        <span className="text-gray-600">
                            {t("sales.subtotal", "Subtotal")}
                        </span>

                        <span>
                            ₹
                            {Number(
                                sale.subtotal || 0
                            ).toFixed(2)}
                        </span>

                    </div>


                    <div className="flex justify-between">

                        <span className="text-gray-600">
                            {t("sales.discount", "Discount")}
                        </span>

                        <span>
                            ₹
                            {Number(
                                sale.discount_amount || 0
                            ).toFixed(2)}
                        </span>

                    </div>


                    <div className="flex justify-between">

                        <span className="text-gray-600">
                            {t("sales.tax", "Tax")}
                        </span>

                        <span>
                            ₹
                            {Number(
                                sale.tax_amount || 0
                            ).toFixed(2)}
                        </span>

                    </div>


                    <div className="border-t pt-3 flex justify-between text-xl font-bold">

                        <span>
                            {t("sales.total", "Total")}
                        </span>

                        <span>
                            ₹
                            {Number(
                                sale.total_amount || 0
                            ).toFixed(2)}
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default SaleDetails;