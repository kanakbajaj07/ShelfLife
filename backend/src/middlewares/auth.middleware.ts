import { Request, Response, NextFunction } from "express";
import app from "../config/firebase";
import { getAuth } from "firebase-admin/auth";
import { DecodedIdToken } from "firebase-admin/auth";
import AppError from "../utils/AppError";
import asyncHandler from "../utils/asyncHandler";
import { User } from "../models/user.model";
import userRepository from "../repositories/user.repository";

export interface AuthenticatedRequest extends Request {
    user?: User;
}

export const authenticate = asyncHandler(
    async (
        req: AuthenticatedRequest,
        res: Response,
        next: NextFunction
    ) => {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("Unauthorized", 401);
        }

        const token = authHeader.split(" ")[1];
        if (!token || token.trim() === "") {
            throw new AppError("Unauthorized", 401);
        }

        try {

            const decodedToken = await getAuth(app).verifyIdToken(token);

            console.log("Firebase UID:", decodedToken.uid);
            console.log("Email:", decodedToken.email);

            console.log("========== FIREBASE TOKEN ==========");
            console.log(decodedToken);
            console.log("UID:", decodedToken.uid);
            console.log("EMAIL:", decodedToken.email);

            let user = await userRepository.findByFirebaseUid(
                decodedToken.uid
            );

            // Sync user if they logged in with a new Firebase UID but exist in DB by email
            if (!user && decodedToken.email) {
                user = await userRepository.findByEmail(decodedToken.email);
                if (user) {
                    await userRepository.updateFirebaseUid(user.id, decodedToken.uid);
                    // Update user object to match the newly saved UID
                    user.firebase_uid = decodedToken.uid;
                }
            }

            console.log("DATABASE USER:");
            console.log(user);

            if (!user) {
                throw new AppError("User not found", 401);
            }

            req.user = user;

            next();

        } catch (error: any) {
            console.log("========== FIREBASE ERROR ==========");
            console.dir(error, { depth: null });

            if (error instanceof AppError) {
                throw error;
            }

            // Always return a generic 401 without exposing Firebase internals
            throw new AppError("Unauthorized", 401);
        }

    }
);

export const verifyFirebaseToken = asyncHandler(
    async (
        req: any,
        res: Response,
        next: NextFunction
    ) => {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("Unauthorized", 401);
        }

        const token = authHeader.split(" ")[1];
        if (!token || token.trim() === "") {
            throw new AppError("Unauthorized", 401);
        }

        try {
            const decodedToken = await getAuth(app).verifyIdToken(token);
            req.user = { firebase_uid: decodedToken.uid };
            next();
        } catch (error: any) {
            throw new AppError("Unauthorized", 401);
        }
    }
);