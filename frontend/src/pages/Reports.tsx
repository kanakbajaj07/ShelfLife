import { useEffect, useState } from "react";
import {
    getSalesReport,
    getPurchaseReport,
    getInventoryReport,
    getWasteReport,
    getBusinessSummary
} from "../api/reportApi";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line
} from "recharts";
import { useTranslation } from "react-i18next";

type Tab = "sales" | "purchases" | "inventory" | "waste" | "summary";

export default function Reports() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<Tab>("sales");
    const [loading, setLoading] = useState(false);
    
    // Dates
    const today = new Date().toISOString().split("T")[0];
    const [startDate, setStartDate] = useState(
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    );
    const [endDate, setEndDate] = useState(today);

    // Data states
    const [salesData, setSalesData] = useState<any>(null);
    const [purchaseData, setPurchaseData] = useState<any>(null);
    const [inventoryData, setInventoryData] = useState<any>(null);
    const [wasteData, setWasteData] = useState<any>(null);
    const [summaryData, setSummaryData] = useState<any>(null);

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        if (!startDate || !endDate) return;
        setLoading(true);
        try {
            if (activeTab === "sales") setSalesData(await getSalesReport(startDate, endDate));
            if (activeTab === "purchases") setPurchaseData(await getPurchaseReport(startDate, endDate));
            if (activeTab === "inventory") setInventoryData(await getInventoryReport());
            if (activeTab === "waste") setWasteData(await getWasteReport(startDate, endDate));
            if (activeTab === "summary") setSummaryData(await getBusinessSummary(startDate, endDate));
        } catch (error) {
            console.error("Error loading report:", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePreset = (days: number) => {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - days);
        setEndDate(end.toISOString().split("T")[0]);
        setStartDate(start.toISOString().split("T")[0]);
    };

    const handleThisMonth = () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        setStartDate(start.toISOString().split("T")[0]);
        setEndDate(now.toISOString().split("T")[0]);
    };

    const exportCsv = (data: any[], filename: string) => {
        if (!data || data.length === 0) return;
        const headers = Object.keys(data[0]).join(",");
        const rows = data.map(row => Object.values(row).map(val => `"${val}"`).join(","));
        const csv = [headers, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.setAttribute("hidden", "");
        a.setAttribute("href", url);
        a.setAttribute("download", `${filename}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">{t("reports.title", "Reports")}</h1>
                    <p className="text-gray-500 mt-1">{t("reports.description", "Detailed analytics and store performance")}</p>
                </div>
                
                {activeTab !== "inventory" && (
                    <div className="flex flex-wrap items-center gap-3 bg-white p-3 border rounded-lg">
                        <button onClick={() => handlePreset(0)} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200">{t("reports.today", "Today")}</button>
                        <button onClick={() => handlePreset(7)} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200">{t("reports.last7Days", "Last 7 Days")}</button>
                        <button onClick={handleThisMonth} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200">{t("reports.thisMonth", "This Month")}</button>
                        <div className="flex items-center gap-2 border-l pl-3">
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded px-2 py-1 text-sm" />
                            <span className="text-gray-500">{t("reports.to", "to")}</span>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded px-2 py-1 text-sm" />
                            <button onClick={loadData} className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">{t("reports.apply", "Apply")}</button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex border-b overflow-x-auto hide-scrollbar">
                {(["sales", "purchases", "inventory", "waste", "summary"] as Tab[]).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                            activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                        }`}
                    >
                        {t(`reports.${tab}ReportBtn`, `${tab.charAt(0).toUpperCase() + tab.slice(1)} Report`)}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center p-12 text-gray-500">{t("reports.loadingReport", "Loading report data...")}</div>
            ) : (
                <div className="animate-fade-in space-y-6">
                    {/* SALES REPORT */}
                    {activeTab === "sales" && salesData && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.totalRevenue", "Total Revenue")}</p>
                                    <p className="text-3xl font-bold mt-1">₹{salesData.total_revenue}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.itemsSold", "Items Sold")}</p>
                                    <p className="text-3xl font-bold mt-1">{salesData.total_quantity_sold}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.transactions", "Transactions")}</p>
                                    <p className="text-3xl font-bold mt-1">{salesData.number_of_sales}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.salesTrend", "Sales Trend")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={salesData.sales_by_date}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <RechartsTooltip />
                                                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.topSellingProducts", "Top Selling Products")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={salesData.top_selling_products} layout="vertical" margin={{ left: 50 }}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                                <XAxis type="number" />
                                                <YAxis type="category" dataKey="product_name" />
                                                <RechartsTooltip />
                                                <Bar dataKey="quantity" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* PURCHASES REPORT */}
                    {activeTab === "purchases" && purchaseData && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.totalPurchaseCost", "Total Purchase Cost")}</p>
                                    <p className="text-3xl font-bold mt-1">₹{purchaseData.total_purchase_amount}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.itemsPurchased", "Items Purchased")}</p>
                                    <p className="text-3xl font-bold mt-1">{purchaseData.total_quantity_purchased}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.orders", "Orders")}</p>
                                    <p className="text-3xl font-bold mt-1">{purchaseData.number_of_purchases}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.purchaseTrend", "Purchase Trend")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={purchaseData.purchases_by_date}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <RechartsTooltip />
                                                <Line type="monotone" dataKey="amount" stroke="#16a34a" strokeWidth={3} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.topPurchasedProducts", "Top Purchased Products")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={purchaseData.top_purchased_products} layout="vertical" margin={{ left: 50 }}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                                <XAxis type="number" />
                                                <YAxis type="category" dataKey="product_name" />
                                                <RechartsTooltip />
                                                <Bar dataKey="quantity" fill="#22c55e" radius={[0, 4, 4, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* INVENTORY REPORT */}
                    {activeTab === "inventory" && inventoryData && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.inventoryValue", "Inventory Value")}</p>
                                    <p className="text-3xl font-bold mt-1">₹{inventoryData.inventory_value}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.totalItems", "Total Items")}</p>
                                    <p className="text-3xl font-bold mt-1">{inventoryData.total_stock_quantity}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.lowStock", "Low Stock")}</p>
                                    <p className="text-3xl font-bold mt-1 text-yellow-600">{inventoryData.low_stock_count}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.outOfStock", "Out of Stock")}</p>
                                    <p className="text-3xl font-bold mt-1 text-red-600">{inventoryData.out_of_stock_count}</p>
                                </div>
                            </div>

                            <div className="bg-white border rounded-xl overflow-hidden">
                                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                                    <h3 className="font-semibold">{t("reports.currentStockTable", "Current Stock Table")}</h3>
                                    <button 
                                        onClick={() => exportCsv(inventoryData.table_data, "inventory_report")}
                                        className="text-sm bg-black text-white px-3 py-1.5 rounded hover:bg-gray-800"
                                    >
                                        {t("reports.exportCsv", "Export CSV")}
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 border-b">
                                            <tr>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.product", "Product")}</th>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.sku", "SKU")}</th>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.stock", "Stock")}</th>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.min", "Min")}</th>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.status", "Status")}</th>
                                                <th className="p-4 font-medium text-gray-500">{t("reports.valueRupee", "Value (₹)")}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {inventoryData.table_data.map((row: any, i: number) => (
                                                <tr key={i} className="border-b last:border-0 hover:bg-gray-50">
                                                    <td className="p-4 font-medium">{row.product_name}</td>
                                                    <td className="p-4 text-gray-500">{row.sku}</td>
                                                    <td className="p-4">{row.current_stock}</td>
                                                    <td className="p-4">{row.minimum_stock}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            row.status === 'Healthy' ? 'bg-green-100 text-green-700' :
                                                            row.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                        }`}>
                                                            {row.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">₹{row.value}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* WASTE REPORT */}
                    {activeTab === "waste" && wasteData && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.totalWasteCost", "Total Waste Cost")}</p>
                                    <p className="text-3xl font-bold mt-1 text-red-600">₹{wasteData.total_waste_value}</p>
                                </div>
                                <div className="bg-white p-5 rounded-xl border">
                                    <p className="text-gray-500">{t("reports.totalItemsWasted", "Total Items Wasted")}</p>
                                    <p className="text-3xl font-bold mt-1">{wasteData.total_waste_quantity}</p>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.wasteReasons", "Waste Reasons")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={wasteData.waste_by_reason} margin={{ bottom: 20 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="reason" />
                                                <YAxis />
                                                <RechartsTooltip />
                                                <Bar dataKey="quantity" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-white p-5 rounded-xl border h-80 flex flex-col">
                                    <h3 className="font-semibold mb-4">{t("reports.wasteTrend", "Waste Trend")}</h3>
                                    <div className="flex-grow">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={wasteData.waste_by_date}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="date" />
                                                <YAxis />
                                                <RechartsTooltip />
                                                <Line type="monotone" dataKey="quantity" stroke="#dc2626" strokeWidth={3} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* BUSINESS SUMMARY */}
                    {activeTab === "summary" && summaryData && (
                        <div className="max-w-3xl mx-auto mt-8">
                            <div className="bg-white p-8 rounded-2xl border shadow-sm">
                                <h2 className="text-2xl font-bold mb-8 text-center">{t("reports.businessSummary", "Business Summary (Estimated Profit)")}</h2>
                                
                                <div className="space-y-4 text-lg">
                                    <div className="flex justify-between items-center pb-4 border-b">
                                        <span className="text-gray-600">{t("reports.totalRevenueSales", "Total Revenue (Sales)")}</span>
                                        <span className="font-semibold text-green-600">₹{summaryData.total_revenue}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-4 border-b">
                                        <span className="text-gray-600">{t("reports.totalPurchaseCost", "Total Purchase Cost")}</span>
                                        <span className="font-semibold text-red-500">- ₹{summaryData.total_purchase_cost}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-4 border-b">
                                        <span className="text-gray-600">{t("reports.totalWasteCost", "Total Waste Cost")}</span>
                                        <span className="font-semibold text-red-500">- ₹{summaryData.total_waste_cost}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-4 text-xl">
                                        <span className="font-bold">{t("reports.estimatedProfit", "Estimated Profit")}</span>
                                        <span className={`font-bold ${summaryData.estimated_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {summaryData.estimated_profit >= 0 ? '' : '- '}₹{Math.abs(summaryData.estimated_profit)}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-8 p-4 bg-blue-50 text-blue-800 rounded-lg text-sm flex gap-3 items-start">
                                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    <p>{t("reports.estimatedProfitDesc", "This is an estimated accounting figure calculated by subtracting total purchase and waste costs from sales revenue during the selected date range. It represents basic cash flow and material loss, not strictly matched COGS.")}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}