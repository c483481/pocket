import { useEffect } from "react";
import { useStorage } from "./storage.hooks";

export function useAutoDeleteExpiredStorage() {
    const storage = useStorage();

    useEffect(() => {
        const interval = setInterval(
            () => {
                storage.clearAllExpiredData();
            },
            5 * 60 * 1000
        );

        return () => clearInterval(interval);
    }, [storage]);
}
