"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = void 0;
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const role_repository_1 = __importDefault(require("../repositories/role.repository"));
const authorize = (allowedRoles) => (0, asyncHandler_1.default)(async (req, res, next) => {
    if (!req.user || !req.user.role_id) {
        throw new AppError_1.default("Unauthorized", 401);
    }
    const role = await role_repository_1.default.findById(req.user.role_id);
    const userRole = role?.name?.toUpperCase();
    if (!userRole) {
        throw new AppError_1.default("Role not found", 404);
    }
    const roles = allowedRoles.map(r => r.toUpperCase());
    if (!roles.includes(userRole)) {
        throw new AppError_1.default("Forbidden", 403);
    }
    next();
});
exports.authorize = authorize;
