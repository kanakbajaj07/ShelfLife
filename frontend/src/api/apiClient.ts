import axios from "axios";
import { auth } from "../firebase/firebase";

const apiClient = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Automatically attach Firebase token
apiClient.interceptors.request.use(
    async (config) => {
        const user = auth.currentUser;
        if (user) {
            const token = await user.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Global response interceptor for error handling
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        if (error.response && error.response.status === 401) {
            // Log out the user if the token is completely invalid/expired
            await auth.signOut();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiClient;