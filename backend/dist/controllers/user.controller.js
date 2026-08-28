"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const user_service_1 = __importDefault(require("../services/user.service"));
class UserController {
    // Get logged-in user
    getCurrentUser = (0, asyncHandler_1.default)(async (req, res) => {
        const user = await user_service_1.default.getUserByFirebaseUid(req.user.firebase_uid);
        res.status(200).json(new apiResponse_1.default("User fetched successfully", user));
    });
    // Sync Firebase user with PostgreSQL
    syncUser = (0, asyncHandler_1.default)(async (req, res) => {
        const { email, display_name, store_name } = req.body;
        const user = await user_service_1.default.syncUser(req.user.firebase_uid, email, display_name, store_name);
        res.status(200).json(new apiResponse_1.default("User synchronized successfully", user));
    });
}
exports.default = new UserController();
