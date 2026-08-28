import { Request, Response, NextFunction } from "express";
import asyncHandler from "../utils/asyncHandler";
import AppError from "../utils/AppError";
import roleRepository from "../repositories/role.repository";
import { User } from "../models/user.model";

interface AuthenticatedRequest extends Request {
    user?: User;
}

export const authorize = (
    allowedRoles: string[]
) =>
    asyncHandler(
        async (
            req: AuthenticatedRequest,
            res: Response,
            next: NextFunction
        ) => {

            if (!req.user || !req.user.role_id) {
                throw new AppError("Unauthorized", 401);
            }
            const role = await roleRepository.findById(
                req.user.role_id
            );

            const userRole = role?.name?.toUpperCase();

            if (!userRole) {
                throw new AppError("Forbidden", 403);
            }

            const roles = allowedRoles.map(r => r.toUpperCase());

            if (!roles.includes(userRole)) {
                throw new AppError("Forbidden", 403);
            }

            next();

        }
    );