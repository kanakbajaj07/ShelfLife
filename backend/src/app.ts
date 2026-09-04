import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import categoryRoutes from "./routes/category.routes";
import supplierRoutes from "./routes/supplier.routes";
import productRoutes from "./routes/product.routes";
import errorHandler from "./middlewares/errorHandler";
import inventoryRoutes from "./routes/inventory.routes";
import purchaseOrderRoutes from "./routes/purchaseOrder.routes";
import purchaseOrderItemRoutes from "./routes/purchaseOrderItem.routes";
import stockMovementRoutes from "./routes/stockMovement.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import lowStockRoutes from "./routes/lowStock.routes";
import expiringProductRoutes from "./routes/expiringProduct.routes";
import expiredProductRoutes from "./routes/expiredProduct.routes";
import saleRoutes from "./routes/sale.routes";
import reportRoutes from "./routes/report.routes";
import userRoutes from "./routes/user.routes";
import storeRoutes from "./routes/store.routes";
import wasteRoutes from "./routes/waste.routes";
import forecastRoutes from "./routes/forecast.routes";
import teamRoutes from "./routes/team.routes";
import notificationRoutes from "./routes/notification.routes";
import notificationPreferenceRoutes from "./routes/notificationPreference.routes";
import pushRoutes from "./routes/push.routes";
const app = express();

// Middlewares
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/categories", categoryRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/products", productRoutes);
app.use("/api/inventory-batches", inventoryRoutes);
app.use("/api/purchase-orders", purchaseOrderRoutes);
app.use("/api/purchase-order-items", purchaseOrderItemRoutes);
app.use("/api/stock-movements", stockMovementRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/inventory/low-stock",lowStockRoutes);
app.use("/api/inventory/expiring",expiringProductRoutes);
app.use("/api/inventory/expired", expiredProductRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/waste", wasteRoutes);
app.use("/api/forecast", forecastRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/notifications/push", pushRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/notification-preferences", notificationPreferenceRoutes);

// Health Check Route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ShelfLife API is running"
    });
});
app.use(errorHandler);
export default app;
