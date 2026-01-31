import { StorageUtils } from "@/utils/storage";

export async function callApiWithCache<T>(
    key: string,
    storage: StorageUtils,
    fn: () => Promise<T>,
    expired?: number
): Promise<T> {
    const cache = await storage.getData(key);

    if (cache) {
        return cache as T;
    }

    const result = await fn();

    storage.saveData(key, result, expired);

    return result;
}
