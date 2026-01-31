import { useRef, useState, useEffect, useCallback } from "react";
import { getAccessToken, removeAccessToken } from "@/utils/cookies";
import { jwtDecode } from "jwt-decode";
import { AuthData, TokenDecode } from "@/dto/token.dto";
import { useAppContext } from "./app.hooks";

export function useGetDataToken(): { data: AuthData | null } {
    const lastTokenRef = useRef<string | null>(null);
    const [data, setData] = useState<AuthData | null>(null);
    const [controller] = useAppContext();

    const updateData = useCallback(() => {
        if (!controller.isActive.current) {
            return;
        }

        const currentToken = getAccessToken();

        if (!currentToken) {
            setData(null);
            return;
        }

        const splitToken = currentToken.split(".");
        if (splitToken.length !== 3) {
            setData(null);
            removeAccessToken();
            return;
        }

        if (lastTokenRef.current === currentToken) {
            return;
        }

        let mustUpdate = true;

        if (lastTokenRef.current) {
            const payloadNewToken = splitToken[1];

            const payloadLastToken = lastTokenRef.current?.split(".")[1];

            if (payloadNewToken === payloadLastToken) {
                mustUpdate = false;
            }
        }

        try {
            const decoded = jwtDecode<TokenDecode>(currentToken);
            if (mustUpdate) {
                lastTokenRef.current = currentToken;
                const decodedData = decoded.data;

                const authData: AuthData = {
                    xid: decodedData.x,
                    username: decodedData.u,
                    ip: decodedData.ip,
                };

                setData(authData);
            }
        } catch {
            lastTokenRef.current = null;
            setData(null);
        }
    }, [controller.isActive]);

    useEffect(() => {
        updateData();
        const interval = setInterval(updateData, 1000);
        return () => clearInterval(interval);
    }, [updateData]);

    return { data };
}
