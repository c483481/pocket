import { StorageUtils } from "@/utils/storage";
import { createContext, useContext } from "react";

export const StorageContext = createContext<StorageUtils | null>(null);

export function useStorage() {
    const context = useContext(StorageContext);

    if (!context) {
        throw new Error("useStorageContext must be used within an StorageProvider");
    }

    return context;
}
