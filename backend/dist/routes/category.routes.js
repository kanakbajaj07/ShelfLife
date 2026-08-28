"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const category_controller_1 = __importDefault(require("../controllers/category.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), category_controller_1.default.createCategory);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), category_controller_1.default.getAllCategories);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), category_controller_1.default.getCategoryById);
router.put("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), category_controller_1.default.updateCategory);
router.patch("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), category_controller_1.default.updateCategory);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), category_controller_1.default.deleteCategory);
exports.default = router;
