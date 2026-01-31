import { AuthData } from "@/dto/token.dto";
import { AuthContext } from "@/hooks/auth.hooks";

export function AuthProvider({ children, data }: { children: React.ReactNode; data: AuthData }): JSX.Element {
    return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
}
