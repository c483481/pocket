import { AuthData } from "@/dto/token.dto";
import { createContext, useContext } from "react";

export const AuthContext = createContext<AuthData | null>(null);

export function useAuth(): AuthData {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}
