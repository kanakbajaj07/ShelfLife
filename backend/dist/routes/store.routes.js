"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const store_controller_1 = __importDefault(require("../controllers/store.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), store_controller_1.default.createStore);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), store_controller_1.default.getAllStores);
router.get("/me", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), store_controller_1.default.getMyStore);
router.put("/me", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), store_controller_1.default.updateMyStore);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), store_controller_1.default.getStoreById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), store_controller_1.default.updateStore);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), store_controller_1.default.deleteStore);
exports.default = router;
