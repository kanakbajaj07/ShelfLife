"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const waste_service_1 = __importDefault(require("../services/waste.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class WasteController {
    createWasteRecord = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const waste = await waste_service_1.default.createWasteRecord({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Waste record created successfully", waste));
    });
    getAllWasteRecords = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const wasteRecords = await waste_service_1.default.getAllWasteRecords(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Waste records fetched successfully", wasteRecords));
    });
    getWasteRecordById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const waste = await waste_service_1.default.getWasteRecordById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Waste record fetched successfully", waste));
    });
    updateWasteRecord = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const waste = await waste_service_1.default.updateWasteRecord(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Waste record updated successfully", waste));
    });
    deleteWasteRecord = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await waste_service_1.default.deleteWasteRecord(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Waste record deleted successfully"));
    });
}
exports.default = new WasteController();
