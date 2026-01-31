import { getSimpleFingerprint } from "@/utils/browser-fingerprint";
import { Reducer, useEffect, useMemo, useReducer, useRef } from "react";
import { AppContextType, AppActionType, AppContext, ContextType, reducer, ThemeType } from "@/hooks/app.hooks.ts";

export function AppProvider({ children }: { children: React.ReactNode }) {
    const themeType: ThemeType = localStorage.getItem("themeType") === "dark" ? "dark" : "light";
    const fingerprint = getSimpleFingerprint();
    const isActiveRef = useRef(true);

    const [controller, dispatch] = useReducer<Reducer<AppContextType, AppActionType>>(reducer, {
        themeType,
        fingerprint,
        openSidebar: false,
        expandSidebar: false,
        serverStatus: "Excellent",
        isActive: isActiveRef,
    });

    const handleVisibilityAndFocus = () => {
        isActiveRef.current = !document.hidden && document.hasFocus();
    };

    const value = useMemo(() => {
        if (controller.themeType === "light") {
            document.documentElement.classList.remove("dark");
            document.documentElement.style.colorScheme = "light";
            localStorage.setItem("themeType", "light");
        } else {
            document.documentElement.classList.add("dark");
            document.documentElement.style.colorScheme = "dark";
            localStorage.setItem("themeType", "dark");
        }

        return [controller, dispatch] as ContextType;
    }, [controller, dispatch]);

    useEffect(() => {
        document.addEventListener("visibilitychange", handleVisibilityAndFocus);
        window.addEventListener("focus", handleVisibilityAndFocus);
        window.addEventListener("blur", handleVisibilityAndFocus);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityAndFocus);
            window.removeEventListener("focus", handleVisibilityAndFocus);
            window.removeEventListener("blur", handleVisibilityAndFocus);
        };
    }, []);

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
