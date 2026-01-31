import { useAppContext } from "@/hooks/app.hooks.ts";
import Loading from "@/pages/default-pages/loading.tsx";
import { logout } from "@/service/api/general/auth.api";
import { clearToken, getRefreshToken } from "@/utils/cookies.ts";
import { clearLastVisitedPath } from "@/utils/session-page";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export function Component(): JSX.Element {
    const [controller] = useAppContext();
    const { fingerprint } = controller;
    const navigate = useNavigate();

    const logoutMutation = useMutation({
        mutationFn: async () => {
            const refreshToken = getRefreshToken();

            if (!refreshToken) {
                clearToken();
                return;
            }

            await logout({
                refreshToken,
                fingerprint,
            });
        },
        onSuccess: () => {
            clearToken();
            navigate("/login", { replace: true });
        },
        onError: () => {
            clearToken();
            navigate("/login", { replace: true });
        },
    });

    const hasLoggedOut = useRef(false);

    useEffect(() => {
        if (!hasLoggedOut.current) {
            logoutMutation.mutate();
            hasLoggedOut.current = true;
            clearLastVisitedPath();
        }
    }, [logoutMutation]);

    return <Loading />;
}
