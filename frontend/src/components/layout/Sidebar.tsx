import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";

function Sidebar() {
    const { dbUser } = useAuth();
    const { t } = useTranslation();

    const menuItems = [
        {
            name: t("sidebar.dashboard"),
            path: "/dashboard",
        },
        {
            name: t("sidebar.products"),
            path: "/products",
        },
        {
            name: t("sidebar.inventory"),
            path: "/inventory",
        },
        {
            name: t("sidebar.expiryManagement"),
            path: "/expiry",
        },
        {
            name: t("sidebar.purchaseOrders"),
            path: "/purchase-orders",
        },
        {
            name: t("sidebar.sales"),
            path: "/sales",
        },
        {
            name: t("sidebar.waste"),
            path: "/waste",
        },
        {
            name: t("sidebar.reports"),
            path: "/reports",
        },
    ];

    if (dbUser?.role_name === "Owner" || dbUser?.role_name === "Manager") {
        menuItems.push({
            name: t("sidebar.forecast"),
            path: "/forecast",
        });
    }

    if (dbUser?.role_name === "Owner") {
        menuItems.push({
            name: t("sidebar.storeSettings"),
            path: "/store-settings",
        });
    }

    if (dbUser?.role_name === "Owner") {
        menuItems.push({
            name: t("sidebar.teamManagement"),
            path: "/team",
        });
    }

    return (
        <aside className="w-64 min-h-screen bg-gray-900 text-white p-5">

            <div className="mb-8">
                <img 
                    src="/logo_light.png" 
                    alt="ShelfLife" 
                    className="w-32 md:w-40 h-auto object-contain" 
                />
            </div>

            <nav className="space-y-2">

                {menuItems.map((item) => (

                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `block px-4 py-3 rounded ${
                                isActive
                                    ? "bg-gray-700"
                                    : "hover:bg-gray-800"
                            }`
                        }
                    >
                        {item.name}
                    </NavLink>

                ))}

            </nav>

        </aside>
    );
}

export default Sidebar;