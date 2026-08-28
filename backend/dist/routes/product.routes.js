"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const product_controller_1 = __importDefault(require("../controllers/product.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), product_controller_1.default.createProduct);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), product_controller_1.default.getAllProducts);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), product_controller_1.default.getProductById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), product_controller_1.default.updateProduct);
router.patch("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER"]), product_controller_1.default.updateProduct);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER"]), product_controller_1.default.deleteProduct);
exports.default = router;
