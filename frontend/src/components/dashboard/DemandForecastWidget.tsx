import { useEffect, useState } from "react";
import { getTopSellingProduct } from "../../api/dashboardApi";
import { generateForecast } from "../../api/forecastApi";
import { useTranslation } from "react-i18next";
import { Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';

export default function DemandForecastWidget() {
    const { t } = useTranslation();

    const [loading, setLoading] = useState(true);
    const [forecastResult, setForecastResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadForecast = async () => {
            try {
                setLoading(true);
                setError(null);

                const productId = await getTopSellingProduct();
                
                if (!productId) {
                    setError(t("dashboard.noSalesData"));
                    return;
                }

                const result = await generateForecast(productId, 7);
                setForecastResult(result);
            } catch (err: any) {
                console.error("Error loading demand forecast:", err);
                setError(err.response?.data?.message || t("dashboard.errorLoadingForecast"));
            } finally {
                setLoading(false);
            }
        };

        loadForecast();
    }, []);

    const renderTrendIcon = (trend: string) => {
        if (trend === 'up') return <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
        if (trend === 'down') return <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>;
        return <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" /></svg>;
    };

    const renderDemandBadge = (level: string) => {
        const styles: Record<string, string> = {
            'LOW': 'bg-slate-100 text-slate-700 border-slate-200',
            'NORMAL': 'bg-emerald-50 text-emerald-700 border-emerald-200',
            'HIGH': 'bg-amber-50 text-amber-700 border-amber-200',
            'PEAK': 'bg-rose-50 text-rose-700 border-rose-200 font-bold',
        };
        const style = styles[level] || styles['NORMAL'];
        return <span className={`text-[10px] px-2 py-0.5 rounded border ${style}`}>{level}</span>;
    };

    // Prepare chart data: combine historical and forecast
    let chartData: any[] = [];
    if (forecastResult && forecastResult.status === "OK") {
        const hist = forecastResult.historical_data.map((h: any) => {
            const d = new Date(h.date);
            return {
                name: d.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' }),
                historical: h.value,
                forecast: null,
                isHistorical: true
            };
        });
        
        const forc = forecastResult.forecast.map((f: any) => {
            const d = new Date(f.date);
            return {
                name: d.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' }),
                historical: null,
                forecast: f.predicted_quantity,
                lower: f.lower_bound,
                upper: f.upper_bound,
                isHistorical: false
            };
        });
        
        chartData = [...hist, ...forc];
    }

    return (
        <div className="bg-white border rounded-xl p-5 h-full flex flex-col relative overflow-hidden group col-span-1 lg:col-span-2">
            <div className="flex items-center justify-between mb-4 relative z-10">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    {t("dashboard.demandForecast")}
                </h2>
                
                {forecastResult && forecastResult.status === "OK" && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 font-medium">Confidence:</span>
                        <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full ${forecastResult.confidence > 70 ? 'bg-emerald-500' : forecastResult.confidence > 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${forecastResult.confidence}%` }}></div>
                        </div>
                        <span className="text-xs font-bold text-gray-700">{forecastResult.confidence}%</span>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="flex-grow flex flex-col items-center justify-center text-gray-500 min-h-[300px]">
                    <svg className="animate-spin h-8 w-8 text-indigo-500 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{t("dashboard.loadingForecast")}</span>
                </div>
            ) : error ? (
                <div className="flex-grow flex items-center justify-center text-gray-500 text-center px-4 bg-gray-50 rounded-lg min-h-[300px]">
                    {error}
                </div>
            ) : forecastResult && forecastResult.status === "INSUFFICIENT_DATA" ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center px-4 bg-amber-50/50 rounded-lg border border-amber-100 min-h-[300px]">
                    <svg className="w-10 h-10 text-amber-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <h3 className="text-lg font-semibold text-amber-900 mb-1">Limited Historical Data</h3>
                    <p className="text-amber-700 text-sm max-w-sm">{forecastResult.explanation}</p>
                    <div className="mt-4 px-4 py-2 bg-white rounded shadow-sm border border-amber-100 flex items-center gap-3 text-sm">
                        <span className="text-gray-500">Current Stock:</span>
                        <span className="font-bold text-gray-900">{forecastResult.current_stock} units</span>
                    </div>
                </div>
            ) : forecastResult && forecastResult.status === "OK" ? (
                <div className="flex flex-col gap-6">
                    {/* Insights Bar */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="text-xs text-gray-500 mb-1">Current Stock</div>
                            <div className="font-bold text-gray-800 text-lg">{forecastResult.current_stock} <span className="text-sm font-normal">units</span></div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="text-xs text-gray-500 mb-1">Avg Daily Demand</div>
                            <div className="font-bold text-gray-800 text-lg">{forecastResult.average_daily_sales} <span className="text-sm font-normal">units</span></div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="text-xs text-gray-500 mb-1">Est. Stockout In</div>
                            <div className="font-bold text-gray-800 text-lg">{forecastResult.estimated_stockout_days ? `${forecastResult.estimated_stockout_days} days` : 'N/A'}</div>
                        </div>
                        <div className={`p-3 rounded-lg border ${forecastResult.reorder_status === 'CRITICAL' ? 'bg-rose-50 border-rose-200' : forecastResult.reorder_status === 'WARNING' ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'}`}>
                            <div className={`text-xs mb-1 ${forecastResult.reorder_status === 'CRITICAL' ? 'text-rose-600' : forecastResult.reorder_status === 'WARNING' ? 'text-amber-600' : 'text-emerald-600'}`}>Action Recommended</div>
                            <div className={`font-bold text-sm ${forecastResult.reorder_status === 'CRITICAL' ? 'text-rose-700' : forecastResult.reorder_status === 'WARNING' ? 'text-amber-700' : 'text-emerald-700'}`}>
                                {forecastResult.reorder_recommendation ? `Reorder ${forecastResult.reorder_recommendation} units` : 'Stock Sufficient'}
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-50/50 p-3 rounded border border-indigo-100 flex items-start gap-3">
                        <svg className="w-5 h-5 text-indigo-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <p className="text-sm text-indigo-900">{forecastResult.explanation}</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Chart Area */}
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} dy={10} minTickGap={15} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        labelStyle={{ fontWeight: 'bold', color: '#374151' }}
                                    />
                                    <Area type="monotone" dataKey="historical" name="Historical" stroke="#9ca3af" strokeWidth={2} fillOpacity={0.1} fill="#9ca3af" />
                                    <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#6366f1" strokeWidth={3} fillOpacity={0.2} fill="#6366f1" />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>

                        {/* List Area */}
                        <div className="space-y-2 h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            {forecastResult.forecast.map((item: any, index: number) => {
                                const d = new Date(item.date);
                                return (
                                    <div key={index} className="flex flex-col gap-1.5 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100">
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-700 w-20">{d.toLocaleDateString("en-IN", { weekday: 'long' })}</span>
                                                <span className="text-xs text-gray-400 font-medium">{d.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' })}</span>
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                                {renderDemandBadge(item.demand_level)}
                                                <div className="flex items-center gap-1.5 font-bold text-gray-800 w-16 justify-end">
                                                    {item.predicted_quantity}
                                                </div>
                                                <div className="w-5 flex justify-end">
                                                    {renderTrendIcon(item.trend)}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center text-[11px]">
                                            <span className="text-gray-400">Expected Range:</span>
                                            <span className="text-gray-500 font-medium">{item.lower_bound} – {item.upper_bound} units</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
