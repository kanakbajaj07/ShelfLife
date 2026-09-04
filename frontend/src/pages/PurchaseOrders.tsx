import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    getPurchaseOrders,
    createPurchaseOrder
} from "../api/purchaseOrderApi";
import {
    createPurchaseOrderItem
} from "../api/purchaseOrderItemApi";
import { getAllProducts } from "../api/productApi";
import { getAllSuppliers } from "../api/supplierApi";
import { useTranslation } from "react-i18next";

function PurchaseOrders() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);

    // Dropdown Data
    const [products, setProducts] = useState<any[]>([]);
    const [suppliers, setSuppliers] = useState<any[]>([]);

    // Form states
    const [orderNumber, setOrderNumber] = useState("");
    const [supplierId, setSupplierId] = useState("");
    const [orderDate, setOrderDate] = useState("");
    const [expectedDeliveryDate, setExpectedDeliveryDate] = useState("");
    const [notes, setNotes] = useState("");

    // Items being created
    const [orderItems, setOrderItems] = useState([
        {
            productId: "",
            quantity: 0,
            buyingPrice: 0
        }
    ]);

    useEffect(() => {
        if (!dbUser?.store_id) return;
        loadPurchaseOrders();
        loadSuppliers();
    }, [dbUser]);

    const loadSuppliers = async () => {
        if (!dbUser?.store_id) return;

        try {

            const data = await getAllSuppliers(dbUser.store_id);

            console.log("SUPPLIERS:", data);

            setSuppliers(data.data || data);

        } catch (error) {
            console.error("Error fetching suppliers:", error);
        }
    };

    const loadPurchaseOrders = async () => {
        const storeId = dbUser?.store_id;
        if (!storeId) return;

        try {
            setLoading(true);
            const [ordersData, productsData] = await Promise.all([
                getPurchaseOrders(storeId),
                getAllProducts(storeId)
            ]);

            setOrders(ordersData);
            setProducts(productsData.data || productsData);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = () => {
        setOrderItems([...orderItems, { productId: "", quantity: 0, buyingPrice: 0 }]);
    };

    const handleRemoveProduct = (index: number) => {
        const newItems = orderItems.filter((_, i) => i !== index);
        setOrderItems(newItems);
    };

    const handleUpdateItem = (index: number, field: string, value: any) => {
        const newItems = [...orderItems];
        newItems[index] = { ...newItems[index], [field]: value };
        setOrderItems(newItems);
    };

    const handleCreateOrder = async () => {
        if (!dbUser?.store_id) {
            alert("Store ID not found");
            return;
        }

        if (!orderNumber || !supplierId || !orderDate) {
            alert(t("purchases.fillRequired", "Please fill all required fields"));
            return;
        }

        const validItems = orderItems.filter(item => item.productId && item.quantity > 0);
        if (validItems.length === 0) {
            alert(t("purchases.validProduct", "Please add at least one valid product with a quantity greater than 0"));
            return;
        }

        const productIds = validItems.map(i => i.productId);
        if (new Set(productIds).size !== productIds.length) {
            alert(t("purchases.duplicateProducts", "Duplicate products are not allowed. Please combine quantities for the same product."));
            return;
        }

        const invalidPrice = validItems.find(item => item.buyingPrice < 0);
        if (invalidPrice) {
            alert(t("purchases.negativePrice", "Buying price cannot be negative"));
            return;
        }

        try {
            const totalAmount = orderItems.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.buyingPrice)), 0);

            // 1. Create Purchase Order
            const newOrder = await createPurchaseOrder({
                store_id: dbUser.store_id,
                supplier_id: supplierId,
                order_number: orderNumber,
                order_date: orderDate,
                expected_delivery_date: expectedDeliveryDate || null,
                notes: notes || null,
                total_amount: totalAmount,
                status: "PENDING"
            });

            // 2. Create Order Items
            for (const item of validItems) {
                await createPurchaseOrderItem({
                    purchase_order_id: newOrder.id,
                    product_id: item.productId,
                    quantity: Number(item.quantity),
                    unit_price: Number(item.buyingPrice),
                    total_price: Number(item.quantity) * Number(item.buyingPrice)
                });
            }

            // Reload to get updated data with items if needed, or just append
            const orderWithTotal = { ...newOrder, total_amount: totalAmount };
            setOrders((prev: any) => [...prev, orderWithTotal]);

            // Reset form
            setOrderNumber("");
            setSupplierId("");
            setOrderDate("");
            setExpectedDeliveryDate("");
            setNotes("");
            setOrderItems([{ productId: "", quantity: 0, buyingPrice: 0 }]);
            setShowForm(false);
            alert(t("purchases.createSuccess", "Purchase Order created successfully"));
        } catch (error: any) {
            console.error("Create Purchase Order Error:", error);
            alert(error?.response?.data?.message || "Failed to create purchase order");
        }
    };

    const totalAmount = orderItems.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.buyingPrice)), 0);

    if (loading) {
        return (
            <div className="p-6">
                <p>{t("purchases.loadingOrders", "Loading purchase orders...")}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">{t("purchases.title", "Purchase Orders")}</h1>
                    <p className="text-gray-500 mt-1">{t("purchases.description", "Manage orders placed with suppliers")}</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                    {t("purchases.createBtn", "+ Create Purchase Order")}
                </button>
            </div>

            {/* Create Purchase Order Form */}
            {showForm && (
                <div className="bg-white border rounded-lg p-6 max-w-4xl">
                    <h2 className="text-xl font-semibold mb-6">{t("purchases.createFormTitle", "Create Purchase Order")}</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left Side: Order Information */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-700 border-b pb-2 mb-4">
                                {t("purchases.orderInformation", "Order Information")}
                            </h3>

                            <div>
                                <label className="block text-sm font-medium mb-1">{t("purchases.orderNumberReq", "Order Number *")}</label>
                                <input
                                    type="text"
                                    value={orderNumber}
                                    onChange={(e) => setOrderNumber(e.target.value)}
                                    className="w-full border rounded-lg px-3 py-2"
                                    placeholder="PO-001"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">{t("purchases.supplierReq", "Supplier *")}</label>
                                <select
                                    value={supplierId}
                                    onChange={(e) => setSupplierId(e.target.value)}
                                    className="w-full border rounded-lg px-3 py-2"
                                >
                                    <option value="">{t("purchases.selectSupplier", "Select Supplier")}</option>
                                    {suppliers.map(s => (
                                        <option key={s.id} value={s.id}>{s.name || s.id}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">{t("purchases.orderDateReq", "Order Date *")}</label>
                                <input
                                    type="date"
                                    value={orderDate}
                                    onChange={(e) => setOrderDate(e.target.value)}
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">{t("purchases.expectedDelivery", "Expected Delivery Date")}</label>
                                <input
                                    type="date"
                                    value={expectedDeliveryDate}
                                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">{t("purchases.notes", "Notes")}</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="w-full border rounded-lg px-3 py-2 h-24"
                                    placeholder={t("purchases.optionalNotes", "Optional notes...")}
                                />
                            </div>
                        </div>

                        {/* Right Side: Order Items */}
                        <div>
                            <h3 className="font-semibold text-gray-700 border-b pb-2 mb-4">
                                {t("purchases.orderItems", "Order Items")}
                            </h3>

                            <div className="space-y-4">
                                {orderItems.map((item, index) => (
                                    <div key={index} className="flex gap-2 items-center bg-gray-50 p-3 rounded-lg border">
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.product", "Product")}</label>
                                            <select
                                                value={item.productId}
                                                onChange={(e) => handleUpdateItem(index, 'productId', e.target.value)}
                                                className="w-full min-w-[120px] border rounded px-2 py-1 text-sm"
                                            >
                                                <option value="">{t("purchases.selectDown", "Select ▼")}</option>
                                                {products.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="w-20">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.quantity", "Quantity")}</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => handleUpdateItem(index, 'quantity', e.target.value)}
                                                className="w-full border rounded px-2 py-1 text-sm"
                                            />
                                        </div>
                                        <div className="w-24">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.buyingPrice", "Buying Price")}</label>
                                            <div className="relative">
                                                <span className="absolute left-2 top-1 text-sm text-gray-500">₹</span>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={item.buyingPrice}
                                                    onChange={(e) => handleUpdateItem(index, 'buyingPrice', e.target.value)}
                                                    className="w-full border rounded pl-5 pr-2 py-1 text-sm"
                                                />
                                            </div>
                                        </div>
                                        <div className="w-20 pt-5">
                                            <div className="text-sm font-semibold text-right">
                                                ₹{(Number(item.quantity) * Number(item.buyingPrice)) || 0}
                                            </div>
                                        </div>
                                        <div className="w-20 pt-5">
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveProduct(index)}
                                                className="px-2 py-1 text-red-600 hover:bg-red-50 rounded"
                                            >
                                                {t("purchases.remove", "Remove")}
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    onClick={handleAddProduct}
                                    className="text-blue-500 text-sm font-medium hover:underline"
                                >
                                    {t("purchases.addProduct", "+ Add Product")}
                                </button>
                            </div>

                            <div className="mt-6 border-t pt-4">
                                <div className="flex justify-between items-center text-lg font-bold">
                                    <span>{t("purchases.totalAmountTitle", "Total Amount:")}</span>
                                    <span>₹{totalAmount}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex gap-3 justify-end border-t pt-6">
                        <button
                            onClick={() => setShowForm(false)}
                            className="px-6 py-2 border rounded-lg hover:bg-gray-50"
                        >
                            {t("purchases.cancel", "Cancel")}
                        </button>
                        <button
                            onClick={handleCreateOrder}
                            className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                        >
                            {t("purchases.createFormTitle", "Create Purchase Order")}
                        </button>
                    </div>
                </div>
            )}

            {/* Purchase Orders Table */}
            <div className="bg-white border rounded-lg overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-100 border-b">
                            <th className="text-left p-4">{t("purchases.orderNumber", "Order Number")}</th>
                            <th className="text-left p-4">{t("purchases.supplier", "Supplier")}</th>
                            <th className="text-left p-4">{t("purchases.orderDate", "Order Date")}</th>
                            <th className="text-left p-4">{t("purchases.amount", "Amount")}</th>
                            <th className="text-left p-4">{t("purchases.status", "Status")}</th>
                            <th className="text-left p-4">{t("purchases.actions", "Actions")}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="p-6 text-center">{t("purchases.loadingOrders", "Loading purchase orders...")}</td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-6 text-center">{t("purchases.noOrders", "No purchase orders found.")}</td>
                            </tr>
                        ) : (
                            orders.map((order) => {
                                const supplier = suppliers.find(s => s.id === order.supplier_id);
                                return (
                                    <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                                        <td className="p-4">{order.order_number}</td>
                                        <td className="p-4">{supplier ? supplier.name : order.supplier_id}</td>
                                        <td className="p-4">{new Date(order.order_date).toLocaleDateString()}</td>
                                        <td className="p-4">₹{order.total_amount ?? 0}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${order.status === 'RECEIVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => navigate(`/purchase-orders/${order.id}`)}
                                                className="px-3 py-1 border rounded-lg hover:bg-gray-100 text-sm font-medium"
                                            >
                                                {t("purchases.view", "View")}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default PurchaseOrders;