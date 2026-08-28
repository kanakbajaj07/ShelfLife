"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lowStock_controller_1 = __importDefault(require("../controllers/lowStock.controller"));
const router = (0, express_1.Router)();
router.get("/", lowStock_controller_1.default.getLowStockProducts);
exports.default = router;
