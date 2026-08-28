import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login
    from "./pages/auth/Login";

import Register
    from "./pages/auth/Register";

import Dashboard
    from "./pages/Dashboard";

import MainLayout
    from "./components/layout/MainLayout";

import ProtectedRoute
    from "./components/auth/ProtectedRoute";

import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import Inventory from "./pages/Inventory";
import AddInventory from "./pages/AddInventory";
import Waste from "./pages/Waste";
import PurchaseOrders from "./pages/PurchaseOrders";
import PurchaseOrderDetails from "./pages/PurchaseOrderDetails";
import Reports from "./pages/Reports";
import CreateSale from "./pages/CreateSale";
import Sales from "./pages/Sales";
import SaleDetails from "./pages/SaleDetails";
import InventoryDetails from "./pages/InventoryDetails";
import AddWaste from "./pages/AddWaste";
import ExpiryManagement from "./pages/ExpiryManagement";
import Forecast from "./pages/Forecast";
import StoreSettings from "./pages/StoreSettings";
import StoreSetup from "./pages/StoreSetup";
import StoreGuard from "./components/auth/StoreGuard";
import TeamManagement from "./pages/TeamManagement";
import RoleGuard from "./components/auth/RoleGuard";
import Notifications from "./pages/Notifications";

function App() {

    return (

        <Routes>

            {/* Public Routes */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />


            {/* Protected Routes */}

            <Route
                element={<ProtectedRoute />}
            >

                <Route
                    path="/store-setup"
                    element={<StoreSetup />}
                />

                <Route element={<StoreGuard />}>
                    <Route
                        element={<MainLayout />}
                    >

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/notifications"
                        element={<Notifications />}
                    />

                    <Route
                        path="/products"
                        element={<Products />}
                    />

                    <Route
                        path="/products/new"
                        element={<AddProduct />}
                    />

                    <Route
                        path="/inventory"
                        element={<Inventory />}
                    />
                    <Route
                        path="/inventory/new"
                        element={<AddInventory />}
                    />
                    <Route path="/waste" element={<Waste />} />

                    <Route
                        path="/waste/new"
                        element={<AddWaste />}
                    />

                    <Route
                        path="/purchase-orders"
                        element={<PurchaseOrders />}
                    />

                    <Route
                        path="/purchase-orders/:id"
                        element={<PurchaseOrderDetails />}
                    />

                    <Route
                        path="/reports"
                        element={<Reports />}
                    />

                    <Route
                        path="/sales"
                        element={<Sales />}
                    />
                    <Route
                        path="/sales/new"
                        element={<CreateSale />}
                    />
                    <Route
                        path="/sales/:id"
                        element={<SaleDetails />}
                    />

                    <Route
                        path="/inventory/:id"
                        element={<InventoryDetails />}
                    />

                    <Route
                        path="/expiry"
                        element={<ExpiryManagement />}
                    />

                    <Route element={<RoleGuard allowedRoles={["Owner", "Manager"]} />}>
                        <Route
                            path="/forecast"
                            element={<Forecast />}
                        />
                    </Route>

                    <Route element={<RoleGuard allowedRoles={["Owner"]} />}>
                        <Route
                            path="/store-settings"
                            element={<StoreSettings />}
                        />
                        <Route
                            path="/team"
                            element={<TeamManagement />}
                        />
                    </Route>

                </Route>

                </Route>

            </Route>


            {/* Default Route */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>

    );

}

export default App;