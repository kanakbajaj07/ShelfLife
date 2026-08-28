"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyFirebaseToken = exports.authenticate = void 0;
const firebase_1 = __importDefault(require("../config/firebase"));
const auth_1 = require("firebase-admin/auth");
const AppError_1 = __importDefault(require("../utils/AppError"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const user_repository_1 = __importDefault(require("../repositories/user.repository"));
exports.authenticate = (0, asyncHandler_1.default)(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError_1.default("Unauthorized", 401);
    }
    const token = authHeader.split(" ")[1];
    try {
        const decodedToken = await (0, auth_1.getAuth)(firebase_1.default).verifyIdToken(token);
        console.log("Firebase UID:", decodedToken.uid);
        console.log("Email:", decodedToken.email);
        console.log("========== FIREBASE TOKEN ==========");
        console.log(decodedToken);
        console.log("UID:", decodedToken.uid);
        console.log("EMAIL:", decodedToken.email);
        let user = await user_repository_1.default.findByFirebaseUid(decodedToken.uid);
        // Sync user if they logged in with a new Firebase UID but exist in DB by email
        if (!user && decodedToken.email) {
            user = await user_repository_1.default.findByEmail(decodedToken.email);
            if (user) {
                await user_repository_1.default.updateFirebaseUid(user.id, decodedToken.uid);
                // Update user object to match the newly saved UID
                user.firebase_uid = decodedToken.uid;
            }
        }
        console.log("DATABASE USER:");
        console.log(user);
        if (!user) {
            throw new AppError_1.default("User not found", 401);
        }
        req.user = user;
        next();
    }
    catch (error) {
        console.log("========== FIREBASE ERROR ==========");
        console.dir(error, { depth: null });
        if (error instanceof AppError_1.default) {
            throw error;
        }
        if (error.code && error.code.startsWith('auth/')) {
            throw new AppError_1.default(error.message, 401);
        }
        throw error;
    }
});
exports.verifyFirebaseToken = (0, asyncHandler_1.default)(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError_1.default("Unauthorized", 401);
    }
    const token = authHeader.split(" ")[1];
    try {
        const decodedToken = await (0, auth_1.getAuth)(firebase_1.default).verifyIdToken(token);
        req.user = { firebase_uid: decodedToken.uid };
        next();
    }
    catch (error) {
        if (error.code && error.code.startsWith('auth/')) {
            throw new AppError_1.default(error.message, 401);
        }
        throw new AppError_1.default("Invalid token", 401);
    }
});
