import { createContext, useContext } from "react";
import { type User as FirebaseUser } from "firebase/auth";
import { type User as DbUser } from "../types/user";

export interface AuthContextType {
    user: FirebaseUser | null;
    dbUser: DbUser | null;
    loading: boolean;
    register: (email: string, password: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    fetchDbUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
}