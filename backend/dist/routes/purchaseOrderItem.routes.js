"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const purchaseOrderItem_controller_1 = __importDefault(require("../controllers/purchaseOrderItem.controller"));
const router = (0, express_1.Router)();
router.post("/", purchaseOrderItem_controller_1.default.createPurchaseOrderItem);
router.get("/", purchaseOrderItem_controller_1.default.getAllPurchaseOrderItems);
router.get("/:id", purchaseOrderItem_controller_1.default.getPurchaseOrderItemById);
router.put("/:id", purchaseOrderItem_controller_1.default.updatePurchaseOrderItem);
router.delete("/:id", purchaseOrderItem_controller_1.default.deletePurchaseOrderItem);
exports.default = router;
