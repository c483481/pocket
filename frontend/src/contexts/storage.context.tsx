import { StorageContext } from "@/hooks/storage.hooks";
import { StorageUtils } from "@/utils/storage";

export function StorageProvider({
    children,
    storage,
}: {
    children: React.ReactNode;
    storage: StorageUtils;
}): JSX.Element {
    return <StorageContext.Provider value={storage}>{children}</StorageContext.Provider>;
}
