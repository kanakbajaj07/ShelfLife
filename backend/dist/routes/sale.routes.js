"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sale_controller_1 = __importDefault(require("../controllers/sale.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), sale_controller_1.default.createSale);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), sale_controller_1.default.getAllSales);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), sale_controller_1.default.getSaleById);
exports.default = router;
