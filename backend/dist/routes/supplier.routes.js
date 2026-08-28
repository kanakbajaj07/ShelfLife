"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const supplier_controller_1 = __importDefault(require("../controllers/supplier.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), supplier_controller_1.default.createSupplier);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), supplier_controller_1.default.getAllSuppliers);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), supplier_controller_1.default.getSupplierById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), supplier_controller_1.default.updateSupplier);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER"]), supplier_controller_1.default.deleteSupplier);
exports.default = router;
