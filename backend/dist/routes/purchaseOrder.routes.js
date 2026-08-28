"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const purchaseOrder_controller_1 = __importDefault(require("../controllers/purchaseOrder.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), purchaseOrder_controller_1.default.createPurchaseOrder);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), purchaseOrder_controller_1.default.getAllPurchaseOrders);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), purchaseOrder_controller_1.default.getPurchaseOrderById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), purchaseOrder_controller_1.default.updatePurchaseOrder);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), purchaseOrder_controller_1.default.deletePurchaseOrder);
router.post("/:id/receive", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), purchaseOrder_controller_1.default.receivePurchaseOrder);
exports.default = router;
