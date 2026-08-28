import type { AppNotification } from "../types/notification";

/**
 * Returns the route path for a notification based on its reference type and id.
 */
export const getNotificationRoute = (notification: AppNotification): string | null => {
    if (!notification.reference_type || !notification.reference_id) {
        return null; // No navigation possible
    }

    switch (notification.type) {
        case "LOW_STOCK":
        case "OUT_OF_STOCK":
            return `/inventory/${notification.reference_id}`;
            
        case "EXPIRING_SOON":
            return `/products`; // Or expiry management if that maps better, but prompt suggested product/inventory
            
        case "REORDER_REQUIRED":
        case "PURCHASE":
            return `/purchase-orders/${notification.reference_id}`;
            
        case "ORDER":
            return `/sales/${notification.reference_id}`;
            
        case "WASTE":
            return `/waste`; // No individual waste view currently standard, just route to waste list
            
        case "TEAM":
            return `/team`;
            
        default:
            return null;
    }
};

/**
 * Helper to format relative time (e.g. "2 hours ago")
 */
export const getRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays} days ago`;
};

/**
 * Maps notification priority to a simple color circle representation
 */
export const getPriorityIcon = (priority?: string): string => {
    switch (priority) {
        case "CRITICAL": return "🔴";
        case "IMPORTANT": return "🟠";
        case "NORMAL":
        default: return "🔵";
    }
};
