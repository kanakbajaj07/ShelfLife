import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPurchaseOrderById, updatePurchaseOrder, receivePurchaseOrder } from "../api/purchaseOrderApi";
import { getPurchaseOrderItems, createPurchaseOrderItem, deletePurchaseOrderItem } from "../api/purchaseOrderItemApi";
import { getAllProducts } from "../api/productApi";
import { getAllSuppliers } from "../api/supplierApi";
import { useTranslation } from "react-i18next";

function PurchaseOrderDetails() {
    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { dbUser } = useAuth();

    const [order, setOrder] = useState<any>(null);
    const [orderItems, setOrderItems] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Add Item Modal State
    const [showAddItem, setShowAddItem] = useState(false);
    const [newItem, setNewItem] = useState({ productId: "", quantity: 0, buyingPrice: 0 });

    // Receive Modal State
    const [showReceiveModal, setShowReceiveModal] = useState(false);
    const [receiveItems, setReceiveItems] = useState<any[]>([]);

    useEffect(() => {
        if (!id || !dbUser?.store_id) return;
        loadData();
    }, [id, dbUser]);

    const loadData = async () => {
        if (!dbUser?.store_id) return;
        try {
            setLoading(true);
            const [orderData, itemsData, productsData, suppliersData] = await Promise.all([
                getPurchaseOrderById(id!),
                getPurchaseOrderItems(id!),
                getAllProducts(dbUser.store_id),
                getAllSuppliers(dbUser.store_id)
            ]);

            setOrder(orderData);
            setOrderItems(itemsData);
            setProducts(productsData.data || productsData);
            setSuppliers(suppliersData.data || suppliersData);
        } catch (error) {
            console.error("Error fetching purchase order details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = async () => {
        if (!newItem.productId || newItem.quantity <= 0 || newItem.buyingPrice < 0) {
            alert(t("purchases.provideValidProduct", "Please provide a valid product, quantity > 0, and a non-negative buying price."));
            return;
        }

        const isDuplicate = orderItems.some(i => i.product_id === newItem.productId);
        if (isDuplicate) {
            alert(t("purchases.productAlreadyInOrder", "This product is already in the purchase order. Please remove it first or add a different product."));
            return;
        }

        try {
            const addedItem = await createPurchaseOrderItem({
                purchase_order_id: id,
                product_id: newItem.productId,
                quantity: newItem.quantity,
                unit_price: newItem.buyingPrice,
                total_price: newItem.quantity * newItem.buyingPrice
            });

            const updatedItems = [...orderItems, addedItem];
            setOrderItems(updatedItems);
            setShowAddItem(false);
            setNewItem({ productId: "", quantity: 0, buyingPrice: 0 });

            // Recalculate total amount
            const newTotal = updatedItems.reduce((sum, item) => sum + Number(item.total_price || 0), 0);
            await updatePurchaseOrder(id!, { total_amount: newTotal });
            setOrder((prev: any) => ({ ...prev, total_amount: newTotal }));

        } catch (error: any) {
            console.error("Error adding item:", error);
            alert(error?.response?.data?.message || "Failed to add item");
        }
    };

    const handleRemoveItem = async (itemId: string) => {
        if (!window.confirm(t("purchases.confirmRemove", "Are you sure you want to remove this item?"))) return;

        try {
            await deletePurchaseOrderItem(itemId);
            
            const updatedItems = orderItems.filter(i => i.id !== itemId);
            setOrderItems(updatedItems);

            // Recalculate total amount
            const newTotal = updatedItems.reduce((sum, item) => sum + Number(item.total_price || 0), 0);
            await updatePurchaseOrder(id!, { total_amount: newTotal });
            setOrder((prev: any) => ({ ...prev, total_amount: newTotal }));

        } catch (error) {
            console.error("Error removing item:", error);
            alert("Failed to remove item");
        }
    };

    const openReceiveModal = () => {
        const initReceiveItems = orderItems.map(item => {
            const today = new Date().toISOString().split('T')[0];
            return {
                product_id: item.product_id,
                batch_number: `BATCH-${Date.now().toString().slice(-6)}`,
                received_quantity: item.quantity,
                purchase_date: order.order_date ? new Date(order.order_date).toISOString().split('T')[0] : today,
                expiry_date: "",
                buying_price: item.unit_price || 0
            };
        });
        setReceiveItems(initReceiveItems);
        setShowReceiveModal(true);
    };

    const handleReceiveUpdate = (index: number, field: string, value: any) => {
        const newItems = [...receiveItems];
        newItems[index] = { ...newItems[index], [field]: value };
        setReceiveItems(newItems);
    };

    const submitReceiveOrder = async () => {
        // Validate
        for (const item of receiveItems) {
            if (!item.batch_number || !item.expiry_date || !item.purchase_date) {
                alert("Please fill in batch number, purchase date, and expiry date for all items.");
                return;
            }
            if (new Date(item.expiry_date) <= new Date(item.purchase_date)) {
                alert("Expiry date must be after purchase date for all items.");
                return;
            }
        }

        try {
            await receivePurchaseOrder(id!, { items: receiveItems });
            setOrder((prev: any) => ({ ...prev, status: "RECEIVED" }));
            setShowReceiveModal(false);
            alert("Purchase Order successfully received. Inventory has been updated!");
        } catch (error: any) {
            console.error("Error receiving order:", error);
            alert(error?.response?.data?.message || "Failed to receive purchase order");
        }
    };

    if (loading) {
        return <div className="p-6"><p>{t("purchases.loadingOrders", "Loading purchase order...")}</p></div>;
    }

    if (!order) {
        return (
            <div className="p-6">
                <p className="text-red-500">{t("purchases.notFound", "Purchase order not found.")}</p>
                <button onClick={() => navigate("/purchase-orders")} className="mt-4 px-4 py-2 bg-black text-white rounded-lg">
                    {t("purchases.backToPurchases", "Back to Purchase Orders")}
                </button>
            </div>
        );
    }

    const supplierName = suppliers.find(s => s.id === order.supplier_id)?.name || order.supplier_id;

    return (
        <div className="space-y-6 relative">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">{t("purchases.detailsTitle", "Purchase Order Details")}</h1>
                    <p className="text-gray-500 mt-1">{t("purchases.detailsDesc", "View purchase order information")}</p>
                </div>
                <button onClick={() => navigate("/purchase-orders")} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                    &larr; {t("purchases.back", "Back")}
                </button>
            </div>

            {/* Purchase Order Information */}
            <div className="bg-white border rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-6">{t("purchases.orderInformation", "Order Information")}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.orderNumber", "Order Number")}</p>
                        <p className="font-medium mt-1">{order.order_number}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.supplier", "Supplier")}</p>
                        <p className="font-medium mt-1">{supplierName}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.orderDate", "Order Date")}</p>
                        <p className="font-medium mt-1">
                            {new Date(order.order_date).toLocaleDateString()}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.status", "Status")}</p>
                        <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${order.status === 'RECEIVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {order.status}
                        </span>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.expectedDelivery", "Expected Delivery")}</p>
                        <p className="font-medium mt-1">
                            {order.expected_delivery_date
                                ? new Date(order.expected_delivery_date).toLocaleDateString()
                                : t("purchases.notSpecified", "Not specified")}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t("purchases.totalAmount", "Total Amount")}</p>
                        <p className="font-medium mt-1 text-lg">₹{order.total_amount ?? 0}</p>
                    </div>
                </div>
            </div>

            {/* Purchase Order Items */}
            <div className="bg-white border rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold">{t("purchases.orderItems", "Purchase Order Items")}</h2>
                        <p className="text-gray-500 text-sm mt-1">{t("purchases.productsIncluded", "Products included in this purchase order")}</p>
                    </div>
                    {order.status === "PENDING" && (
                        <button onClick={() => setShowAddItem(true)} className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800">
                            {t("purchases.addItem", "+ Add Item")}
                        </button>
                    )}
                </div>

                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-100 border-b">
                                <th className="text-left p-4">{t("purchases.product", "Product")}</th>
                                <th className="text-left p-4">{t("purchases.quantity", "Quantity")}</th>
                                <th className="text-left p-4">{t("purchases.buyingPrice", "Buying Price")}</th>
                                <th className="text-left p-4">{t("purchases.total", "Total")}</th>
                                {order.status === "PENDING" && <th className="text-left p-4">{t("purchases.actions", "Actions")}</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {orderItems.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-6 text-center text-gray-500">{t("purchases.noItems", "No items added yet.")}</td>
                                </tr>
                            ) : (
                                orderItems.map((item) => {
                                    const productName = products.find(p => p.id === item.product_id)?.name || item.product_id;
                                    return (
                                        <tr key={item.id} className="border-b last:border-0 hover:bg-gray-50">
                                            <td className="p-4 font-medium">{productName}</td>
                                            <td className="p-4">{item.quantity}</td>
                                            <td className="p-4">₹{item.unit_price}</td>
                                            <td className="p-4 font-medium">₹{item.total_price}</td>
                                            {order.status === "PENDING" && (
                                                <td className="p-4">
                                                    <button onClick={() => handleRemoveItem(item.id)} className="text-red-600 hover:underline text-sm font-medium">
                                                        {t("purchases.remove", "Remove")}
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Add Item Inline Form */}
                {showAddItem && (
                    <div className="mt-4 p-4 border rounded-lg bg-gray-50 flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label className="block text-sm font-medium mb-1">{t("purchases.product", "Product")}</label>
                            <select
                                value={newItem.productId}
                                onChange={(e) => setNewItem({ ...newItem, productId: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2"
                            >
                                <option value="">{t("purchases.selectDown", "Select ▼")}</option>
                                {products.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="w-32">
                            <label className="block text-sm font-medium mb-1">{t("purchases.quantity", "Quantity")}</label>
                            <input
                                type="number"
                                min="1"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                                className="w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                        <div className="w-32">
                            <label className="block text-sm font-medium mb-1">{t("purchases.priceRupee", "Price (₹)")}</label>
                            <input
                                type="number"
                                min="0"
                                value={newItem.buyingPrice}
                                onChange={(e) => setNewItem({ ...newItem, buyingPrice: Number(e.target.value) })}
                                className="w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                        <div className="w-32 pb-2 font-bold text-lg">
                            {t("purchases.totalRupee", "Total: ₹")}{newItem.quantity * newItem.buyingPrice}
                        </div>
                        <div className="flex gap-2 pb-1">
                            <button onClick={handleAddItem} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t("purchases.save", "Save")}</button>
                            <button onClick={() => setShowAddItem(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">{t("purchases.cancel", "Cancel")}</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
                {order.status === "PENDING" && (
                    <button onClick={openReceiveModal} className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 shadow-sm">
                        {t("purchases.receiveOrderBtn", "Receive Purchase Order")}
                    </button>
                )}
            </div>

            {/* Receive Modal */}
            {showReceiveModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <h2 className="text-2xl font-bold mb-2">{t("purchases.receiveOrderBtn", "Receive Purchase Order")}</h2>
                        <p className="text-gray-600 mb-6">{t("purchases.assignBatchDesc", "Assign batch tracking information to update inventory.")}</p>

                        <div className="space-y-6">
                            {receiveItems.map((item, index) => {
                                const productName = products.find(p => p.id === item.product_id)?.name || item.product_id;
                                return (
                                    <div key={index} className="p-4 border rounded-lg bg-gray-50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
                                        <div className="lg:col-span-1">
                                            <p className="font-bold">{productName}</p>
                                            <p className="text-sm text-gray-500">{t("purchases.qty", "Qty: ")}{item.received_quantity}</p>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.batchNumber", "Batch Number")}</label>
                                            <input
                                                type="text"
                                                value={item.batch_number}
                                                onChange={(e) => handleReceiveUpdate(index, 'batch_number', e.target.value)}
                                                className="w-full border rounded px-2 py-1 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.purchaseDate", "Purchase Date")}</label>
                                            <input
                                                type="date"
                                                value={item.purchase_date}
                                                onChange={(e) => handleReceiveUpdate(index, 'purchase_date', e.target.value)}
                                                className="w-full border rounded px-2 py-1 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.expiryDate", "Expiry Date")}</label>
                                            <input
                                                type="date"
                                                value={item.expiry_date}
                                                onChange={(e) => handleReceiveUpdate(index, 'expiry_date', e.target.value)}
                                                className="w-full border rounded px-2 py-1 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">{t("purchases.buyingPrice", "Buying Price")}</label>
                                            <div className="font-medium text-sm pt-1">₹{item.buying_price}</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button onClick={() => setShowReceiveModal(false)} className="px-5 py-2 border rounded-lg hover:bg-gray-50">
                                {t("purchases.cancel", "Cancel")}
                            </button>
                            <button onClick={submitReceiveOrder} className="px-5 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700">
                                {t("purchases.confirmUpdate", "Confirm & Update Inventory")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PurchaseOrderDetails;