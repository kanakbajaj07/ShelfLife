import { useState, useEffect } from "react";
import { notificationApi } from "../api/notificationApi";
import type { AppNotification } from "../types/notification";
import { getNotificationRoute, getRelativeTime, getPriorityIcon } from "../utils/notificationUtils";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Notifications() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        loadNotifications(1);
    }, []);

    const loadNotifications = async (targetPage: number) => {
        try {
            setIsLoading(true);
            const res = await notificationApi.getNotifications(targetPage, 20);
            
            if (targetPage === 1) {
                setNotifications(res.data);
            } else {
                setNotifications((prev) => [...prev, ...res.data]);
            }
            
            setHasMore(res.data.length === 20);
            setPage(targetPage);
            setError("");
        } catch (err) {
            console.error("Failed to load notifications:", err);
            setError("Could not load notifications.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationApi.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            window.dispatchEvent(new Event("notificationsMarkedAsRead"));
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        }
    };

    useEffect(() => {
        const handleMarkedAsRead = () => {
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        };

        window.addEventListener("notificationsMarkedAsRead", handleMarkedAsRead);
        return () => window.removeEventListener("notificationsMarkedAsRead", handleMarkedAsRead);
    }, []);

    const handleNotificationClick = async (notification: AppNotification) => {
        if (!notification.is_read) {
            try {
                await notificationApi.markAsRead(notification.id);
                setNotifications(prev => 
                    prev.map(n => n.id === notification.id ? { ...n, is_read: true } : n)
                );
            } catch (err) {
                console.error("Failed to mark as read:", err);
            }
        }
        
        const route = getNotificationRoute(notification);
        if (route) {
            navigate(route);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">{t("notifications.title", "Notifications")}</h1>
                <button 
                    onClick={handleMarkAllRead}
                    className="text-sm px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md"
                >
                    {t("notifications.markAllRead", "Mark all as read")}
                </button>
            </div>

            {error && <div className="text-red-500 mb-4">{error}</div>}

            <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
                {notifications.length === 0 && !isLoading && (
                    <div className="p-8 text-center text-gray-500">
                        {t("notifications.noNotifications", "No notifications yet.")}
                    </div>
                )}
                
                <ul className="divide-y divide-gray-200">
                    {notifications.map((notification) => (
                        <li 
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                                !notification.is_read ? "bg-blue-50/30" : ""
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <div className="text-xl mt-1">
                                    {getPriorityIcon(notification.priority)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className={`text-sm ${!notification.is_read ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}>
                                            {notification.title}
                                        </p>
                                        <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                                            {getRelativeTime(notification.created_at)}
                                        </span>
                                    </div>
                                    <p className={`text-sm mt-1 ${!notification.is_read ? "text-gray-700" : "text-gray-500"}`}>
                                        {notification.message}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {hasMore && !isLoading && notifications.length > 0 && (
                <div className="mt-6 text-center">
                    <button 
                        onClick={() => loadNotifications(page + 1)}
                        className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                    >
                        {t("notifications.loadMore", "Load More")}
                    </button>
                </div>
            )}
            
            {isLoading && (
                <div className="p-4 text-center text-gray-500">
                    {t("notifications.loading", "Loading...")}
                </div>
            )}
        </div>
    );
}
