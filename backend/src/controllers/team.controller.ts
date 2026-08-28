import { Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import teamService from "../services/team.service";
import AppError from "../utils/AppError";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

class TeamController {
    getTeamMembers = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;

            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const teamMembers = await teamService.getTeamMembers(store_id);

            res.status(200).json(
                new ApiResponse("Team members fetched successfully", teamMembers)
            );
        }
    );

    addTeamMember = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            const current_user_id = req.user?.id;

            if (!store_id || !current_user_id) {
                throw new AppError("Store or user not found for authenticated user", 400);
            }

            const { email, role } = req.body;

            const result = await teamService.addTeamMember(
                email,
                role,
                store_id,
                current_user_id
            );

            res.status(201).json(
                new ApiResponse(result.message, result)
            );
        }
    );

    updateTeamMember = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;

            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const { id } = req.params;
            const { role } = req.body;

            if (!role) {
                throw new AppError("Role is required", 400);
            }

            const result = await teamService.updateTeamMember(id as string, role, store_id);

            res.status(200).json(
                new ApiResponse(result.message, result)
            );
        }
    );

    removeTeamMember = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            const current_user_id = req.user?.id;

            if (!store_id || !current_user_id) {
                throw new AppError("Store or user not found for authenticated user", 400);
            }

            const { id } = req.params;

            const result = await teamService.removeTeamMember(id as string, store_id, current_user_id);

            res.status(200).json(
                new ApiResponse(result.message, result)
            );
        }
    );
}

export default new TeamController();
