import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { notificationApi } from "../../api/notificationApi";
import type { AppNotification } from "../../types/notification";
import { getNotificationRoute, getRelativeTime, getPriorityIcon } from "../../utils/notificationUtils";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

function Navbar() {
    const { user, dbUser, logout } = useAuth();
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Fetch unread count periodically
    useEffect(() => {
        if (!user) return;
        
        const fetchUnreadCount = async () => {
            try {
                const res = await notificationApi.getUnreadCount();
                setUnreadCount(res.data.count);
            } catch (err) {
                console.error("Failed to fetch unread count", err);
            }
        };

        fetchUnreadCount(); // Initial fetch
        const interval = setInterval(fetchUnreadCount, 30000); // 30s polling
        
        return () => clearInterval(interval);
    }, [user, dbUser?.store_id]); // Re-run if user or active store changes

    // Handle outside click for dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Load notifications when dropdown opens
    useEffect(() => {
        if (isDropdownOpen) {
            loadRecentNotifications();
        }
    }, [isDropdownOpen]);

    const loadRecentNotifications = async () => {
        try {
            setIsLoading(true);
            const res = await notificationApi.getNotifications(1, 10);
            setNotifications(res.data);
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleNotificationClick = async (notification: AppNotification) => {
        setIsDropdownOpen(false); // Close dropdown
        
        if (!notification.is_read) {
            try {
                await notificationApi.markAsRead(notification.id);
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (err) {
                console.error("Failed to mark notification as read", err);
            }
        }

        const route = getNotificationRoute(notification);
        if (route) {
            navigate(route);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await notificationApi.markAllAsRead();
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            
            // Dispatch custom event to sync other components
            window.dispatchEvent(new Event("notificationsMarkedAsRead"));
        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    // Listen for custom event from other components
    useEffect(() => {
        const handleMarkedAsRead = () => {
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        };

        window.addEventListener("notificationsMarkedAsRead", handleMarkedAsRead);
        return () => window.removeEventListener("notificationsMarkedAsRead", handleMarkedAsRead);
    }, []);

    return (
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 relative z-50">
            <div>
                <img 
                    src="/logo.png" 
                    alt="ShelfLife" 
                    className="h-10 md:h-12 w-auto object-contain cursor-pointer" 
                    onClick={() => navigate("/dashboard")} 
                />
            </div>

            <div className="flex items-center gap-4 sm:gap-6">
                
                {/* Language Selector */}
                <select
                    value={i18n.language}
                    onChange={(e) => i18n.changeLanguage(e.target.value)}
                    className="bg-white border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block py-1.5 px-2 focus:outline-none cursor-pointer"
                >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="bn">বাংলা (Bengali)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="mr">मराठी (Marathi)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="gu">ગુજરાતી (Gujarati)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                    <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                    <option value="fr">Français (French)</option>
                </select>

                {/* Notification Bell */}
                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="relative p-2 text-xl hover:bg-gray-100 rounded-full transition-colors focus:outline-none"
                    >
                        🔔
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Dropdown */}
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden flex flex-col">
                            <div className="p-3 border-b flex justify-between items-center bg-gray-50">
                                <h3 className="font-semibold text-gray-700">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button 
                                        onClick={handleMarkAllRead}
                                        className="text-xs text-blue-600 hover:text-blue-800 focus:outline-none"
                                    >
                                        Mark all as read
                                    </button>
                                )}
                            </div>
                            
                            <div className="max-h-80 overflow-y-auto">
                                {isLoading ? (
                                    <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
                                ) : notifications.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-gray-500">No notifications yet.</div>
                                ) : (
                                    <ul className="divide-y divide-gray-100">
                                        {notifications.map(notification => (
                                            <li 
                                                key={notification.id} 
                                                onClick={() => handleNotificationClick(notification)}
                                                className={`p-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                                                    !notification.is_read ? 'bg-blue-50/40' : ''
                                                }`}
                                            >
                                                <div className="flex gap-2 items-start">
                                                    <span className="mt-0.5 text-sm">{getPriorityIcon(notification.priority)}</span>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start">
                                                            <p className={`text-sm truncate ${!notification.is_read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                                                                {notification.title}
                                                            </p>
                                                        </div>
                                                        <p className={`text-xs mt-0.5 line-clamp-2 ${!notification.is_read ? 'text-gray-800' : 'text-gray-500'}`}>
                                                            {notification.message}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 mt-1">
                                                            {getRelativeTime(notification.created_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            
                            <div className="p-2 border-t bg-gray-50 text-center">
                                <button 
                                    onClick={() => { setIsDropdownOpen(false); navigate("/notifications"); }}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    View all notifications
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="text-right hidden sm:block">
                    <p className="font-medium text-gray-900">
                        {dbUser?.display_name}
                    </p>
                    <p className="text-sm text-gray-500">
                        {user?.email}
                    </p>
                </div>

                <button
                    onClick={logout}
                    className="px-4 py-2 bg-black text-white text-sm font-medium rounded hover:bg-gray-800 transition-colors"
                >
                    Logout
                </button>
            </div>
        </header>
    );
}

export default Navbar;