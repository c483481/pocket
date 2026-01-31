import { AuthContext } from "@/hooks/auth.hooks";
import { useAutoCheckServerStatus } from "@/hooks/auto-check-server-status";
import { useAutoRefresh } from "@/hooks/auto-refresh-access-token";
import { useGetDataToken } from "@/hooks/get-data-token";
import Loading from "@/pages/default-pages/loading";
import { useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { setOpenSidenav, useAppContext } from "@/hooks/app.hooks.ts";
import { saveLastVisitedPath } from "@/utils/session-page";
import { useAutoDeleteExpiredStorage } from "@/hooks/auto-delete-expired-storage";
import { useSetTitle } from "@/hooks/set-title";
import { TITLE } from "@/constants/env";
import SmoothLoading from "@/pages/default-pages/smoth-loading";

export function Component(): JSX.Element {
    const { pathname, search } = useLocation();

    const [, dispatch] = useAppContext();

    useEffect(() => {
        saveLastVisitedPath(pathname);
    }, [pathname]);

    const { isFetching } = useAutoRefresh();

    const { data } = useGetDataToken();

    useAutoCheckServerStatus();
    useAutoDeleteExpiredStorage();

    const closeSidebar = useCallback(() => {
        setOpenSidenav(dispatch, false);
    }, [dispatch]);

    useEffect(() => {
        closeSidebar();
    }, [closeSidebar, pathname, search]);

    useEffect(() => {
        if (search.includes("notScroll")) return;
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }, [pathname, search]);

    useSetTitle(TITLE);

    if (!data) {
        return <Loading />;
    }

    return (
        <>
            <AuthContext.Provider value={data}>
                {isFetching && <SmoothLoading />}
                <Outlet />
            </AuthContext.Provider>
        </>
    );
}
