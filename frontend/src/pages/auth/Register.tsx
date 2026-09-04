import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import apiClient from "../../api/apiClient";
import { auth } from "../../firebase/firebase";
import { useTranslation } from "react-i18next";

function Register() {
    const { t } = useTranslation();

    const navigate = useNavigate();
    const { register, fetchDbUser } = useAuth();

    const [displayName, setDisplayName] = useState("");
    const [storeName, setStoreName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // STEP 1: Create account in Firebase
            await register(email, password);

            if (!auth.currentUser) {
                throw new Error("Firebase user is not available");
            }

            // Send request to backend to sync user
            await apiClient.post("/users/sync", {
                email: email,
                display_name: displayName,
                store_name: storeName
            });

            // Fetch db user to update context state
            await fetchDbUser();

            // Registration successful
            navigate("/dashboard");

        } catch (err: any) {
            console.error("Registration failed", err);
            // Firebase errors usually have a message property
            const errorMessage = err?.message || t("auth.registerFailed", "Failed to register account");
            // Clean up the firebase error prefix if it exists to be more user friendly
            setError(errorMessage.replace("Firebase: ", ""));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
                
                {/* Heading */}
                <h1 className="text-3xl font-bold text-center">{t("auth.appName", "ShelfLife")}</h1>
                
                <p className="text-center text-gray-600 mt-2">
                    {t("auth.registerTitle", "Create your account")}
                </p>

                {/* Error */}
                {error && (
                    <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">
                        {error}
                    </div>
                )}

                {/* Register Form */}
                <form onSubmit={handleRegister} className="mt-6">

                    {/* Name */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">{t("auth.nameLabel", "Name")}</label>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder={t("auth.namePlaceholder", "Enter your name")}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    {/* Store Name */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">{t("auth.storeNameLabel", "Store Name")}</label>
                        <input
                            type="text"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            placeholder={t("auth.storeNamePlaceholder", "Enter your store name")}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">{t("auth.emailLabel", "Email")}</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t("auth.emailPlaceholder", "Enter your email")}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="mb-6">
                        <label className="block mb-2 font-medium">{t("auth.passwordLabel", "Password")}</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t("auth.passwordPlaceholder", "Enter your password")}
                            className="w-full border rounded px-3 py-2"
                            required
                            minLength={6}
                        />
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50"
                    >
                        {loading ? t("auth.creatingAccount", "Creating Account...") : t("auth.registerBtn", "Register")}
                    </button>

                </form>

                {/* Login Link */}
                <p className="text-center mt-6">
                    {t("auth.haveAccountText", "Already have an account? ")}
                    <Link to="/login" className="text-blue-600 hover:underline">
                        {t("auth.loginLink", "Login")}
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;