"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const waste_controller_1 = __importDefault(require("../controllers/waste.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.post("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), waste_controller_1.default.createWasteRecord);
router.get("/", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), waste_controller_1.default.getAllWasteRecords);
router.get("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager", "Employee"]), waste_controller_1.default.getWasteRecordById);
router.patch("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), waste_controller_1.default.updateWasteRecord);
router.delete("/:id", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner"]), waste_controller_1.default.deleteWasteRecord);
exports.default = router;
