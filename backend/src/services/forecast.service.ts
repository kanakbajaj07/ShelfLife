import saleItemRepository from "../repositories/saleItem.repository";
import productRepository from "../repositories/product.repository";
import inventoryRepository from "../repositories/inventory.repository";
import AppError from "../utils/AppError";

class ForecastService {

    async forecastProduct(
        product_id: string,
        store_id: string,
        forecast_days: number
    ) {

        const product = await productRepository.findById(product_id, store_id);
        if (!product) {
            throw new AppError("Product not found.", 404);
        }

        const salesHistory = await saleItemRepository.getProductSalesHistory(product_id, store_id);
        
        // Find current stock
        const activeBatches = await inventoryRepository.findAvailableBatches(product_id, store_id);
        const currentStock = activeBatches.reduce((acc, batch) => acc + Number(batch.remaining_quantity), 0);

        // Group sales by date (YYYY-MM-DD)
        const dailySalesMap = new Map<string, number>();
        
        const today = new Date();
        today.setHours(0,0,0,0);

        for (const sale of salesHistory) {
            const date = new Date(sale.sale_date);
            date.setHours(0,0,0,0);
            const dateStr = date.toISOString().split('T')[0];
            dailySalesMap.set(dateStr, (dailySalesMap.get(dateStr) || 0) + Number(sale.quantity));
        }

        const getSalesForPastDays = (days: number): number[] => {
            const arr = [];
            for (let i = days - 1; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const dStr = d.toISOString().split('T')[0];
                arr.push(dailySalesMap.get(dStr) || 0);
            }
            return arr;
        };

        const sales7Days = getSalesForPastDays(7);
        const sales30Days = getSalesForPastDays(30);

        const sum7 = sales7Days.reduce((a, b) => a + b, 0);
        const sum30 = sales30Days.reduce((a, b) => a + b, 0);
        
        if (sum7 === 0 && sum30 === 0) {
            return {
                success: true,
                status: "INSUFFICIENT_DATA",
                product_id: product_id,
                explanation: "Limited historical data is available to generate a reliable forecast.",
                current_stock: currentStock,
                confidence: 0,
                forecast: []
            };
        }

        const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
        const avg7 = avg(sales7Days);
        const avg30 = avg(sales30Days);

        // Trend Analysis
        let trend = 'stable';
        if (avg7 > avg30 * 1.15) trend = 'increasing';
        else if (avg7 < avg30 * 0.85) trend = 'decreasing';

        // Base daily demand for forecast fallback
        const baseDailyDemand = (avg7 * 0.7) + (avg30 * 0.3);

        // Day of Week (DOW) calculations
        const dowSums = new Array(7).fill(0);
        const dowCounts = new Array(7).fill(0);
        for (let i = 29; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dStr = d.toISOString().split('T')[0];
            const saleQty = dailySalesMap.get(dStr) || 0;
            dowSums[d.getDay()] += saleQty;
            dowCounts[d.getDay()] += 1;
        }

        const hasSufficientData = dailySalesMap.size >= 14;

        // Std Dev over 30 days for bounds
        const variance = sales30Days.reduce((a, b) => a + Math.pow(b - avg30, 2), 0) / sales30Days.length;
        const stdDev = Math.sqrt(variance);

        // Confidence Calculation
        let confidence = 100;
        if (dailySalesMap.size < 7) confidence -= 30;
        else if (dailySalesMap.size < 30) confidence -= 15;
        
        const cv = avg30 > 0 ? stdDev / avg30 : 1;
        if (cv > 1) confidence -= 20;
        else if (cv > 0.5) confidence -= 10;
        
        if (confidence < 10) confidence = 10;

        // Dynamic Explanation & Recommendation
        let explanation = "";
        let practical_recommendation = null;
        
        const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        if (!hasSufficientData) {
            explanation = "Limited historical data available. Forecast is based on overall average recent sales without day-of-week variation.";
            practical_recommendation = "Continue recording sales daily to improve forecast accuracy.";
        } else {
            let maxDowAvg = -1;
            let maxDowIdx = 0;
            for(let i=0; i<7; i++){
                const dowAvg = dowCounts[i] ? dowSums[i]/dowCounts[i] : 0;
                if(dowAvg > maxDowAvg) { maxDowAvg = dowAvg; maxDowIdx = i; }
            }

            if (trend === 'increasing') {
                explanation = "Demand is currently trending upward based on strong recent sales. Predictions use historical day-of-week patterns.";
            } else if (trend === 'decreasing') {
                explanation = "Demand is currently trending downward. Predictions use historical day-of-week patterns, adjusted for the recent slowdown.";
            } else {
                explanation = "Demand is stable. The forecast uses historical day-of-week patterns to estimate daily quantities.";
            }
            
            practical_recommendation = `Expected demand is typically highest on ${daysOfWeek[maxDowIdx]}s. Consider ensuring adequate stock before then.`;
        }

        // Generate forecast for next N days
        const forecast = [];
        let totalForecastDemand = 0;
        let highestPredicted = -1;
        let lowestPredicted = Infinity;
        let highestDayStr = "";
        let lowestDayStr = "";

        for (let i = 1; i <= forecast_days; i++) {
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + i);
            const targetDOW = targetDate.getDay();
            
            let predicted = 0;
            if (hasSufficientData && dowCounts[targetDOW] > 0) {
                // Base prediction on this specific day of the week
                predicted = dowSums[targetDOW] / dowCounts[targetDOW];
                // Apply general trend
                if (trend === 'increasing') predicted *= 1.1;
                else if (trend === 'decreasing') predicted *= 0.9;
            } else {
                // Fallback
                predicted = baseDailyDemand;
            }

            predicted = Math.max(0, Math.round(predicted));
            totalForecastDemand += predicted;
            
            const dayName = daysOfWeek[targetDOW];
            
            if (predicted > highestPredicted) {
                highestPredicted = predicted;
                highestDayStr = dayName;
            }
            if (predicted < lowestPredicted) {
                lowestPredicted = predicted;
                lowestDayStr = dayName;
            }

            const lower = Math.max(0, Math.floor(predicted - (stdDev * 0.7)));
            const upper = Math.ceil(predicted + (stdDev * 0.7));

            // Demand level classification
            let level = 'NORMAL';
            if (predicted < baseDailyDemand * 0.8) level = 'LOW';
            else if (predicted > baseDailyDemand * 1.5) level = 'PEAK';
            else if (predicted > baseDailyDemand * 1.2) level = 'HIGH';

            let dailyTrend = 'flat';
            if (i > 1) {
                const prev = forecast[i-2].predicted_quantity;
                if (predicted > prev) dailyTrend = 'up';
                if (predicted < prev) dailyTrend = 'down';
            } else {
                 if (predicted > avg7) dailyTrend = 'up';
                 if (predicted < avg7) dailyTrend = 'down';
            }

            forecast.push({
                day: i,
                date: targetDate.toISOString(),
                day_name: dayName,
                predicted_quantity: predicted,
                lower_bound: lower,
                upper_bound: upper,
                demand_level: level,
                trend: dailyTrend
            });
        }

        // Stockout prediction
        let estimated_stockout_days = null;
        if (baseDailyDemand > 0) {
            estimated_stockout_days = Number((currentStock / baseDailyDemand).toFixed(1));
        }

        // Reorder recommendation
        let reorder_recommendation = null;
        let reorder_status = "OK";
        
        const reorder_point = product.reorder_point || 0;
        const reorder_quantity = product.reorder_quantity || 0;

        if (currentStock < reorder_point) {
            reorder_status = "CRITICAL";
            reorder_recommendation = Math.max(reorder_quantity, totalForecastDemand - currentStock);
        } else if ((currentStock - totalForecastDemand) < reorder_point) {
            reorder_status = "WARNING";
            reorder_recommendation = reorder_quantity;
        }

        // Historical data for chart (last 14 days)
        const historical_data = sales30Days.map((val, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - (30 - 1 - i));
            return {
                date: d.toISOString(),
                value: val
            };
        }).slice(-14); 

        return {
            success: true,
            status: "OK",
            product_id: product_id,
            forecast_days: forecast_days,
            average_daily_sales: Number(baseDailyDemand.toFixed(2)),
            total_forecast_demand: totalForecastDemand,
            highest_demand_day: highestDayStr,
            lowest_demand_day: lowestDayStr,
            trend_direction: trend,
            current_stock: currentStock,
            confidence: confidence,
            explanation: explanation,
            practical_recommendation: practical_recommendation,
            estimated_stockout_days: estimated_stockout_days,
            reorder_status: reorder_status,
            reorder_recommendation: reorder_recommendation,
            historical_data: historical_data,
            forecast: forecast
        };
    }
}

export default new ForecastService();