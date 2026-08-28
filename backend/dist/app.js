"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const category_routes_1 = __importDefault(require("./routes/category.routes"));
const supplier_routes_1 = __importDefault(require("./routes/supplier.routes"));
const product_routes_1 = __importDefault(require("./routes/product.routes"));
const errorHandler_1 = __importDefault(require("./middlewares/errorHandler"));
const inventory_routes_1 = __importDefault(require("./routes/inventory.routes"));
const purchaseOrder_routes_1 = __importDefault(require("./routes/purchaseOrder.routes"));
const purchaseOrderItem_routes_1 = __importDefault(require("./routes/purchaseOrderItem.routes"));
const stockMovement_routes_1 = __importDefault(require("./routes/stockMovement.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const lowStock_routes_1 = __importDefault(require("./routes/lowStock.routes"));
const expiringProduct_routes_1 = __importDefault(require("./routes/expiringProduct.routes"));
const expiredProduct_routes_1 = __importDefault(require("./routes/expiredProduct.routes"));
const sale_routes_1 = __importDefault(require("./routes/sale.routes"));
const report_routes_1 = __importDefault(require("./routes/report.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const store_routes_1 = __importDefault(require("./routes/store.routes"));
const waste_routes_1 = __importDefault(require("./routes/waste.routes"));
const forecast_routes_1 = __importDefault(require("./routes/forecast.routes"));
const app = (0, express_1.default)();
// Middlewares
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)("dev"));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use("/api/categories", category_routes_1.default);
app.use("/api/suppliers", supplier_routes_1.default);
app.use("/api/sales", sale_routes_1.default);
app.use("/api/products", product_routes_1.default);
app.use("/api/inventory-batches", inventory_routes_1.default);
app.use("/api/purchase-orders", purchaseOrder_routes_1.default);
app.use("/api/purchase-order-items", purchaseOrderItem_routes_1.default);
app.use("/api/stock-movements", stockMovement_routes_1.default);
app.use("/api/dashboard", dashboard_routes_1.default);
app.use("/api/inventory/low-stock", lowStock_routes_1.default);
app.use("/api/inventory/expiring", expiringProduct_routes_1.default);
app.use("/api/inventory/expired", expiredProduct_routes_1.default);
app.use("/api/reports", report_routes_1.default);
app.use("/api/users", user_routes_1.default);
app.use("/api/stores", store_routes_1.default);
app.use("/api/waste", waste_routes_1.default);
app.use("/api/forecast", forecast_routes_1.default);
// Health Check Route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ShelfLife API is running"
    });
});
app.use(errorHandler_1.default);
exports.default = app;
