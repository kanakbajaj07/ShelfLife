import {
    Navigate,
    Outlet
} from "react-router-dom";

import {
    useAuth
} from "../../context/AuthContext";


function ProtectedRoute() {

    const {
        user,
        loading
    } = useAuth();


    // Firebase is checking authentication
    if (loading) {

        return (
            <div className="min-h-screen flex items-center justify-center">

                <p>
                    Loading...
                </p>

            </div>
        );

    }


    // User is not logged in
    if (!user) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }


    // User is logged in
    return <Outlet />;

}


export default ProtectedRoute;