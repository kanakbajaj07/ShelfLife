import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Sidebar() {
    const { dbUser } = useAuth();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
        },
        {
            name: "Products",
            path: "/products",
        },
        {
            name: "Inventory",
            path: "/inventory",
        },
        {
            name: "Expiry Management",
            path: "/expiry",
        },
        {
            name: "Purchase Orders",
            path: "/purchase-orders",
        },
        {
            name: "Sales",
            path: "/sales",
        },
        {
            name: "Waste",
            path: "/waste",
        },
        {
            name: "Reports",
            path: "/reports",
        },
    ];

    if (dbUser?.role_name === "Owner" || dbUser?.role_name === "Manager") {
        menuItems.push({
            name: "Forecast",
            path: "/forecast",
        });
    }

    if (dbUser?.role_name === "Owner") {
        menuItems.push({
            name: "Store Settings",
            path: "/store-settings",
        });
    }

    if (dbUser?.role_name === "Owner") {
        menuItems.push({
            name: "Team Management",
            path: "/team",
        });
    }

    return (
        <aside className="w-64 min-h-screen bg-gray-900 text-white p-5">

            <h1 className="text-2xl font-bold mb-8">
                ShelfLife
            </h1>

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