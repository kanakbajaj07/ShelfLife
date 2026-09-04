import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

interface RoleGuardProps {
    allowedRoles: string[];
}

function RoleGuard({ allowedRoles }: RoleGuardProps) {
    const { dbUser, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!dbUser) {
        return <Navigate to="/login" replace />;
    }

    if (!dbUser.role_name || !allowedRoles.includes(dbUser.role_name)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default RoleGuard;
