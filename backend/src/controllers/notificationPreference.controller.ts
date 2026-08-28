import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import notificationPreferenceService from "../services/notificationPreference.service";
import asyncHandler from "../utils/asyncHandler";
import AppError from "../utils/AppError";

class NotificationPreferenceController {
    getPreferences = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const data = await notificationPreferenceService.getPreferences(req.user);

        res.status(200).json({
            success: true,
            data
        });
    });

    updatePreferences = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const data = await notificationPreferenceService.updatePreferences(req.user, req.body);

        res.status(200).json({
            success: true,
            message: "Notification preferences updated successfully",
            data
        });
    });
}

export default new NotificationPreferenceController();
