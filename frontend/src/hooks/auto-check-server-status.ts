import { ANONYMOUS_API } from "@/service/api/common.api";
import { useCallback, useEffect, useRef } from "react";
import { setServerStatus, useAppContext } from "./app.hooks";

const LATENCY_THRESHOLDS = {
    EXCELLENT: 100,
    GOOD: 250,
    NORMAL: 400,
} as const;

type ServerStatus = "Excellent" | "Good" | "Normal" | "Poor" | "Critical";

export function useAutoCheckServerStatus(): void {
    const [controller, dispatch] = useAppContext();
    const previousStatus = useRef<ServerStatus>(controller.serverStatus);

    const getServerStatus = useCallback((latency: number): ServerStatus => {
        if (latency < LATENCY_THRESHOLDS.EXCELLENT) return "Excellent";
        if (latency < LATENCY_THRESHOLDS.GOOD) return "Good";
        if (latency < LATENCY_THRESHOLDS.NORMAL) return "Normal";
        return "Poor";
    }, []);

    const updateServerStatus = useCallback(
        (newStatus: ServerStatus) => {
            if (previousStatus.current !== newStatus) {
                previousStatus.current = newStatus;
                setServerStatus(dispatch, newStatus);
            }
        },
        [dispatch]
    );

    const checkServer = useCallback(async () => {
        if (!controller.isActive.current) return;

        try {
            const start = performance.now();

            const response = await ANONYMOUS_API.head("/", {
                headers: {
                    "Cache-Control": "no-cache",
                    Pragma: "no-cache",
                },
            });

            const end = performance.now();

            if (response.status >= 200 && response.status < 300) {
                const status = getServerStatus(end - start);
                updateServerStatus(status);
            } else {
                updateServerStatus("Critical");
            }
        } catch (error) {
            updateServerStatus("Critical");
        }
    }, [controller.isActive, getServerStatus, updateServerStatus]);

    useEffect(() => {
        const intervalId = setInterval(checkServer, 10000);
        checkServer();

        return () => clearInterval(intervalId);
    }, [checkServer]);
}
