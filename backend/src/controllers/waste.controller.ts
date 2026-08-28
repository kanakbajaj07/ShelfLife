import { Request, Response } from "express";
import wasteService from "../services/waste.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class WasteController {

    createWasteRecord = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const waste = await wasteService.createWasteRecord({ ...req.body, store_id });

        res
            .status(201)
            .json(
                new ApiResponse(
                    "Waste record created successfully",
                    waste
                )
            );
    });

    getAllWasteRecords = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const wasteRecords =
            await wasteService.getAllWasteRecords(
                store_id
            );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Waste records fetched successfully",
                    wasteRecords
                )
            );
    });

    getWasteRecordById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const waste =
            await wasteService.getWasteRecordById(
                id as string,
                store_id
            );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Waste record fetched successfully",
                    waste
                )
            );
    });

    updateWasteRecord = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const waste =
            await wasteService.updateWasteRecord(
                id as string,
                req.body,
                store_id
            );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Waste record updated successfully",
                    waste
                )
            );
    });

    deleteWasteRecord = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await wasteService.deleteWasteRecord(
            id as string,
            store_id
        );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Waste record deleted successfully"
                )
            );
    });

}

export default new WasteController();