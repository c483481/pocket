import { useAppContext } from "@/hooks/app.hooks";
import { oAuthLogin } from "@/service/api/general/auth.api";
import { setAccessToken, setRefreshToken } from "@/utils/cookies";
import { getLastVisitedPath } from "@/utils/session-page";
import { toastError } from "@/utils/toast";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Loading from "../default-pages/loading";
import { useQuery } from "@tanstack/react-query";
import { getError } from "@/service/api/common.api";

export function Component() {
    const [searchParams] = useSearchParams();
    const code = searchParams.get("code");
    const navigate = useNavigate();
    const [controller] = useAppContext();

    const { data, isError, error } = useQuery({
        queryKey: ["googleAuth", code],
        queryFn: () => oAuthLogin({ code: code!, fingerprint: controller.fingerprint }),
        enabled: !!code,
    });

    useEffect(() => {
        if (!code) {
            navigate("/login", { replace: true });
            return;
        }

        if (data) {
            setAccessToken(data.accessToken);
            setRefreshToken(data.refreshToken);
            navigate(getLastVisitedPath());
        }

        if (isError) {
            toastError(getError(error));
            navigate("/login");
        }
    }, [data, isError, code, error, navigate]);

    return <Loading />;
}
