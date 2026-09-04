import notificationPreferenceRepository from "../repositories/notificationPreference.repository";
import { User } from "../models/user.model";
import AppError from "../utils/AppError";
import { UpdatePreferenceDTO } from "../models/notificationPreference.model";

class NotificationPreferenceService {
    
    async getPreferences(user: User) {
        if (!user.store_id) {
            throw new AppError("No store authorized for this user", 400);
        }

        let preferences = await notificationPreferenceRepository.getPreferences(user.id, user.store_id);

        // If no record exists yet, return default logical values
        if (!preferences) {
            return {
                push_enabled: true,
                low_stock_alerts: true,
                out_of_stock_alerts: true,
                expiry_alerts: true,
                reorder_alerts: false
            };
        }

        return {
            push_enabled: preferences.push_enabled ?? true,
            low_stock_alerts: preferences.low_stock_alerts,
            out_of_stock_alerts: preferences.out_of_stock_alerts,
            expiry_alerts: preferences.expiry_alerts,
            reorder_alerts: preferences.reorder_alerts
        };
    }

    async updatePreferences(user: User, data: UpdatePreferenceDTO) {
        if (!user.store_id) {
            throw new AppError("No store authorized for this user", 400);
        }

        // Validate strictly booleans
        const validateBoolean = (val: any) => typeof val === "boolean";
        
        if (
            !validateBoolean(data.low_stock_alerts) ||
            !validateBoolean(data.out_of_stock_alerts) ||
            !validateBoolean(data.expiry_alerts) ||
            !validateBoolean(data.reorder_alerts) ||
            (data.push_enabled !== undefined && !validateBoolean(data.push_enabled))
        ) {
            throw new AppError("Invalid preference values. Must be boolean.", 400);
        }

        const updated = await notificationPreferenceRepository.upsertPreferences(
            user.id,
            user.store_id,
            data
        );

        return {
            push_enabled: updated.push_enabled ?? true,
            low_stock_alerts: updated.low_stock_alerts,
            out_of_stock_alerts: updated.out_of_stock_alerts,
            expiry_alerts: updated.expiry_alerts,
            reorder_alerts: updated.reorder_alerts
        };
    }
}

export default new NotificationPreferenceService();
