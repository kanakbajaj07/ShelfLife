"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AppError_1 = __importDefault(require("../utils/AppError"));
const user_repository_1 = __importDefault(require("../repositories/user.repository"));
const store_repository_1 = __importDefault(require("../repositories/store.repository"));
const role_repository_1 = __importDefault(require("../repositories/role.repository"));
class UserService {
    // Get current user
    async getUserByFirebaseUid(firebase_uid) {
        const user = await user_repository_1.default.findByFirebaseUid(firebase_uid);
        if (!user) {
            throw new AppError_1.default("User not found", 404);
        }
        if (user.role_id) {
            const role = await role_repository_1.default.findById(user.role_id);
            if (role) {
                user.role_name = role.name;
            }
        }
        return user;
    }
    // Create or sync Firebase user
    // Create or sync Firebase user
    async syncUser(firebase_uid, email, display_name, store_name) {
        if (!firebase_uid) {
            throw new AppError_1.default("Firebase UID is required", 400);
        }
        if (!email) {
            throw new AppError_1.default("Email is required", 400);
        }
        if (!store_name || store_name.trim() === "") {
            throw new AppError_1.default("Store name is required", 400);
        }
        // Check if user already exists
        const existingUser = await user_repository_1.default.findByFirebaseUid(firebase_uid);
        if (existingUser) {
            return existingUser;
        }
        // Find Owner role
        const ownerRole = await role_repository_1.default.findByName("Owner");
        if (!ownerRole) {
            throw new AppError_1.default("Owner role not found", 500);
        }
        // Create Store
        const store = await store_repository_1.default.create(store_name);
        // Create User
        const user = await user_repository_1.default.create(firebase_uid, email, display_name, store.id, ownerRole.id);
        return user;
    }
}
exports.default = new UserService();
