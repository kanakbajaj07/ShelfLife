import AppError from "../utils/AppError";
import reportRepository from "../repositories/report.repository";

class ReportService {

    private validateDates(startDate: string, endDate: string) {
        if (!startDate) throw new AppError("Start Date is required", 400);
        if (!endDate) throw new AppError("End Date is required", 400);
        if (new Date(startDate) > new Date(endDate)) {
            throw new AppError("Start Date cannot be after End Date", 400);
        }
    }

    async getSalesReport(startDate: string, endDate: string, store_id: string) {
        this.validateDates(startDate, endDate);
        return await reportRepository.getSalesReport(startDate, endDate, store_id);
    }

    async getPurchaseReport(startDate: string, endDate: string, store_id: string) {
        this.validateDates(startDate, endDate);
        return await reportRepository.getPurchaseReport(startDate, endDate, store_id);
    }

    async getInventoryReport(store_id: string) {
        return await reportRepository.getInventoryReport(store_id);
    }

    async getWasteReport(startDate: string, endDate: string, store_id: string) {
        this.validateDates(startDate, endDate);
        return await reportRepository.getWasteReport(startDate, endDate, store_id);
    }

    async getBusinessSummary(startDate: string, endDate: string, store_id: string) {
        this.validateDates(startDate, endDate);
        return await reportRepository.getBusinessSummary(startDate, endDate, store_id);
    }

}

export default new ReportService();