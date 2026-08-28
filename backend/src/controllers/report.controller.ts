import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import reportService from "../services/report.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class ReportController {

    getSalesReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) throw new AppError("Store not found", 400);

        const report = await reportService.getSalesReport(startDate as string, endDate as string, store_id);
        res.status(200).json({ success: true, message: "Sales report fetched", data: report });
    });

    getPurchaseReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) throw new AppError("Store not found", 400);

        const report = await reportService.getPurchaseReport(startDate as string, endDate as string, store_id);
        res.status(200).json({ success: true, message: "Purchase report fetched", data: report });
    });

    getInventoryReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) throw new AppError("Store not found", 400);

        const report = await reportService.getInventoryReport(store_id);
        res.status(200).json({ success: true, message: "Inventory report fetched", data: report });
    });

    getWasteReport = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) throw new AppError("Store not found", 400);

        const report = await reportService.getWasteReport(startDate as string, endDate as string, store_id);
        res.status(200).json({ success: true, message: "Waste report fetched", data: report });
    });

    getBusinessSummary = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) throw new AppError("Store not found", 400);

        const summary = await reportService.getBusinessSummary(startDate as string, endDate as string, store_id);
        res.status(200).json({ success: true, message: "Business summary fetched", data: summary });
    });

}

export default new ReportController();