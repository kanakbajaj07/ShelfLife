import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import notificationService from "../services/notification.service";
import smsService from "../services/sms.service";
import userRepository from "../repositories/user.repository";
import notificationPreferenceRepository from "../repositories/notificationPreference.repository";
import notificationRepository from "../repositories/notification.repository";

// Mock dependencies
jest.mock("../services/sms.service");
jest.mock("../repositories/user.repository");
jest.mock("../repositories/notificationPreference.repository");
jest.mock("../repositories/notification.repository");

describe("SMS Notification Logic", () => {
    const mockUser = {
        id: "user-1",
        store_id: "store-1",
        firebase_uid: "abc",
        email: "test@test.com",
        display_name: "Test",
        is_active: true,
        created_at: "",
        updated_at: ""
    };

    const mockOwner = {
        id: "owner-1",
        store_id: "store-1",
        firebase_uid: "owner-uid",
        email: "owner@test.com",
        display_name: "Owner",
        phone: "+1234567890",
        is_active: true,
        created_at: "",
        updated_at: ""
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (userRepository.findOwnersByStoreId as jest.Mock<any>).mockResolvedValue([mockOwner]);
        
        // Default to all enabled
        (notificationPreferenceRepository.getPreferences as jest.Mock<any>).mockResolvedValue({
            low_stock_alerts: true,
            out_of_stock_alerts: true,
            expiry_alerts: true,
            reorder_alerts: true
        });

        (notificationRepository.create as jest.Mock<any>).mockImplementation((data: any) => ({
            id: "notif-1",
            ...data,
            sms_sent: false
        }));

        (smsService.sendSms as jest.Mock<any>).mockResolvedValue(true);
    });

    // Helper to wait for the floating promise to resolve
    const waitForPromise = () => new Promise(process.nextTick);

    it("TEST 1: LOW_STOCK + preference enabled + valid phone -> SMS sent", async () => {
        await notificationService.createNotification(mockUser, {
            title: "Low Stock",
            message: "Item is low",
            type: "LOW_STOCK"
        });
        await waitForPromise();
        expect(smsService.sendSms).toHaveBeenCalledWith("+1234567890", "ShelfLife Alert: Low Stock. Item is low");
        expect(notificationRepository.updateSmsStatus).toHaveBeenCalledWith("notif-1");
    });

    it("TEST 2: LOW_STOCK + preference disabled -> No SMS", async () => {
        (notificationPreferenceRepository.getPreferences as jest.Mock<any>).mockResolvedValue({
            low_stock_alerts: false
        });
        await notificationService.createNotification(mockUser, {
            title: "Low Stock",
            message: "Item is low",
            type: "LOW_STOCK"
        });
        await waitForPromise();
        expect(smsService.sendSms).not.toHaveBeenCalled();
    });

    it("TEST 6: PURCHASE notification -> No SMS", async () => {
        await notificationService.createNotification(mockUser, {
            title: "Purchase",
            message: "Item purchased",
            type: "PURCHASE"
        });
        await waitForPromise();
        expect(smsService.sendSms).not.toHaveBeenCalled();
    });

    it("TEST 9: Owner has no phone -> No SMS", async () => {
        (userRepository.findOwnersByStoreId as jest.Mock<any>).mockResolvedValue([{ ...mockOwner, phone: null }]);
        await notificationService.createNotification(mockUser, {
            title: "Low Stock",
            message: "Item is low",
            type: "LOW_STOCK"
        });
        await waitForPromise();
        expect(smsService.sendSms).not.toHaveBeenCalled();
    });

    it("TEST 10: SMS provider fails -> sms_sent remains false", async () => {
        (smsService.sendSms as jest.Mock<any>).mockResolvedValue(false);
        await notificationService.createNotification(mockUser, {
            title: "Low Stock",
            message: "Item is low",
            type: "LOW_STOCK"
        });
        await waitForPromise();
        expect(smsService.sendSms).toHaveBeenCalled();
        expect(notificationRepository.updateSmsStatus).not.toHaveBeenCalled(); // sms_sent is not updated
    });
});
