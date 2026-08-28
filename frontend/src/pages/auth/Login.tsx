import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Login() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [error, setError] =
        useState("");

    const [loading, setLoading] =
        useState(false);


    const handleLogin = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        setError("");

        setLoading(true);


        try {

            await login(
                email,
                password
            );

            // Login successful
            navigate("/dashboard");

        } catch (error: any) {

            console.error(
                "Login failed:",
                error
            );

            setError(
                "Invalid email or password"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="min-h-screen flex items-center justify-center bg-gray-100">

            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">

                {/* Heading */}

                <h1 className="text-3xl font-bold text-center">

                    ShelfLife

                </h1>


                <p className="text-center text-gray-600 mt-2">

                    Login to your account

                </p>


                {/* Error */}

                {error && (

                    <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">

                        {error}

                    </div>

                )}


                {/* Login Form */}

                <form
                    onSubmit={handleLogin}
                    className="mt-6"
                >

                    {/* Email */}

                    <div className="mb-4">

                        <label className="block mb-2 font-medium">

                            Email

                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(
                                    e.target.value
                                )
                            }
                            placeholder="Enter your email"
                            className="w-full border rounded px-3 py-2"
                            required
                        />

                    </div>


                    {/* Password */}

                    <div className="mb-6">

                        <label className="block mb-2 font-medium">

                            Password

                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) =>
                                setPassword(
                                    e.target.value
                                )
                            }
                            placeholder="Enter your password"
                            className="w-full border rounded px-3 py-2"
                            required
                        />

                    </div>


                    {/* Login Button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-2 rounded hover:bg-gray-800"
                    >

                        {loading
                            ? "Logging in..."
                            : "Login"
                        }

                    </button>

                </form>


                {/* Register Link */}

                <p className="text-center mt-6">

                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-blue-600 hover:underline"
                    >

                        Register

                    </Link>

                </p>

            </div>

        </div>

    );

}

export default Login;