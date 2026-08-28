import { useEffect, useState, type ReactNode } from "react";
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    type User as FirebaseUser,
} from "firebase/auth";
import { auth } from "../firebase/firebase";
import { AuthContext } from "./AuthContext";
import {
    getCurrentUser
} from "../api/userApi";
import { type User as DbUser } from "../types/user";

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [dbUser, setDbUser] = useState<DbUser | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchDbUser = async () => {
        try {
            const userData = await getCurrentUser();
            setDbUser(userData);
        } catch (error) {
            console.error("Failed to fetch database user:", error);
            setDbUser(null);
        }
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (currentUser) => {
                setUser(currentUser);

                if (currentUser) {
                    const token = await currentUser.getIdToken(true);
                    console.log("================================");
                    console.log("CURRENT FIREBASE TOKEN:");
                    console.log(token);
                    console.log("================================");
                    await fetchDbUser();
                } else {
                    setDbUser(null);
                }

                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const register = async (email: string, password: string) => {
        await createUserWithEmailAndPassword(auth, email, password);
    };

    const login = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
        const user = auth.currentUser;
        if (user) {
            const token = await user.getIdToken(true);
            console.log("================================");
            console.log("CURRENT FIREBASE TOKEN:");
            console.log(token);
            console.log("================================");
        }
    };

    const logout = async () => {
        await signOut(auth);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                dbUser,
                loading,
                register,
                login,
                logout,
                fetchDbUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}