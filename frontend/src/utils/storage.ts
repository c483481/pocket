export interface StorageUtils {
    saveData(key: string, data: unknown, expired?: number): Promise<void>;
    getData(key: string): Promise<unknown | null>;
    clearData(key: string): Promise<void>;
    clearAllExpiredData(): Promise<void>;
    clearAllData(): Promise<void>;
    saveFile(key: string, file: File): Promise<void>;
    getFile(key: string): Promise<File | null>;
}

export const getStorage = (): StorageUtils => {
    if ("indexedDB" in window) {
        return new IDB();
    }
    return new DS();
};

type StorageData = {
    data: unknown;
    expired: Date;
};

export const checkAndClearExpired = (storage: Storage): void => {
    const keys = Object.keys(storage);
    const now = new Date();

    keys.forEach((key) => {
        const item = storage.getItem(key);
        if (item) {
            try {
                const storageData: { data: string; expired: Date } = JSON.parse(item);
                if (new Date(storageData.expired) < now) {
                    storage.removeItem(key);
                }
            } catch {
                // If parsing fails, skip the item
            }
        }
    });
};

// Default Storage Implementation
class DS implements StorageUtils {
    saveData = async (key: string, data: unknown, expired?: number): Promise<void> => {
        const storageData: StorageData = {
            data,
            expired: new Date(Date.now() + (expired ?? 24) * 60 * 60 * 1000),
        };

        try {
            localStorage.setItem(key, JSON.stringify(storageData));
        } catch {
            try {
                sessionStorage.setItem(key, JSON.stringify(storageData));
            } catch {
                console.error("Both storages are full");
            }
        }
    };

    getData = async (key: string): Promise<unknown | null> => {
        let item = localStorage.getItem(key);

        if (!item) {
            item = sessionStorage.getItem(key);
        }

        if (!item) return null;

        try {
            const storageData: StorageData = JSON.parse(item);
            if (new Date(storageData.expired) < new Date()) {
                this.clearData(key);
                return null;
            }
            return storageData.data;
        } catch {
            return null;
        }
    };

    clearData = async (key: string): Promise<void> => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
    };

    clearAllData = async (): Promise<void> => {
        localStorage.clear();
        sessionStorage.clear();
    };

    clearAllExpiredData = async (): Promise<void> => {
        checkAndClearExpired(localStorage);
        checkAndClearExpired(sessionStorage);
    };

    // Empty implementations for file methods in DS
    saveFile = async (key: string, file: File): Promise<void> => {
        console.warn(`File storage is not supported in default storage. failed to save: ${key} - ${file.name}`);
    };
    getFile = async (key: string): Promise<File | null> => {
        console.warn(`File storage is not supported in default storage. failed to get: ${key}`);
        return null;
    };
}

// IndexedDB Implementation
class IDB implements StorageUtils {
    private readonly dbName = "AppStorage";
    private readonly storeName = "data";
    private readonly fileStoreName = "files";
    private readonly version = 2;
    private db: IDBDatabase | null = null;

    constructor() {
        this.initDB();
    }

    private initDB(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error("IndexedDB error:", request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName);
                }
                if (!db.objectStoreNames.contains(this.fileStoreName)) {
                    db.createObjectStore(this.fileStoreName);
                }
            };
        });
    }

    private getStore(name: string, mode: IDBTransactionMode): IDBObjectStore {
        if (!this.db) throw new Error("Database not initialized");
        const transaction = this.db.transaction(name, mode);
        return transaction.objectStore(name);
    }

    saveData = async (key: string, data: unknown, expired?: number): Promise<void> => {
        await this.initDB();
        const store = this.getStore(this.storeName, "readwrite");
        const storageData: StorageData = {
            data,
            expired: new Date(Date.now() + (expired ?? 24) * 60 * 60 * 1000),
        };
        store.put(storageData, key);
    };

    getData = async (key: string): Promise<unknown | null> => {
        try {
            await this.initDB();
            const store = this.getStore(this.storeName, "readonly");
            return new Promise((resolve) => {
                const request = store.get(key);
                request.onsuccess = () => {
                    const storageData = request.result as StorageData;
                    if (!storageData) {
                        resolve(null);
                        return;
                    }
                    if (new Date(storageData.expired) < new Date()) {
                        this.clearData(key);
                        resolve(null);
                        return;
                    }
                    resolve(storageData.data);
                };
                request.onerror = () => resolve(null);
            });
        } catch {
            return null;
        }
    };

    saveFile = async (key: string, file: File): Promise<void> => {
        await this.initDB();
        const store = this.getStore(this.fileStoreName, "readwrite");
        store.put(file, key);
    };

    getFile = async (key: string): Promise<File | null> => {
        try {
            await this.initDB();
            const store = this.getStore(this.fileStoreName, "readonly");
            return new Promise((resolve) => {
                const request = store.get(key);
                request.onsuccess = () => {
                    resolve(request.result || null);
                };
                request.onerror = () => resolve(null);
            });
        } catch {
            return null;
        }
    };

    clearData = async (key: string): Promise<void> => {
        await this.initDB();
        const dataStore = this.getStore(this.storeName, "readwrite");
        const fileStore = this.getStore(this.fileStoreName, "readwrite");
        dataStore.delete(key);
        fileStore.delete(key);
    };

    clearAllData = async (): Promise<void> => {
        await this.initDB();
        const dataStore = this.getStore(this.storeName, "readwrite");
        const fileStore = this.getStore(this.fileStoreName, "readwrite");
        dataStore.clear();
        fileStore.clear();
    };

    clearAllExpiredData = async (): Promise<void> => {
        try {
            await this.initDB();
            const store = this.getStore(this.storeName, "readwrite");
            const now = new Date();

            return new Promise((resolve) => {
                const request = store.openCursor();

                request.onsuccess = (event) => {
                    const cursor = (event.target as IDBRequest).result;

                    if (cursor) {
                        const storageData = cursor.value as StorageData;
                        if (new Date(storageData.expired) < now) {
                            store.delete(cursor.key);
                        }
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };

                request.onerror = () => {
                    console.error("Error clearing expired data");
                    resolve();
                };
            });
        } catch (error) {
            console.error("Failed to clear expired data:", error);
        }
    };
}
