class BrowserFingerprint {
    private static instance: BrowserFingerprint;
    private readonly cacheKey = "bf";

    public static getInstance(): BrowserFingerprint {
        if (!BrowserFingerprint.instance) {
            BrowserFingerprint.instance = new BrowserFingerprint();
        }
        return BrowserFingerprint.instance;
    }

    /**
     * Menghasilkan fingerprint browser secara sinkron dengan menggabungkan
     * data‑data yang tersedia dari browser, kemudian meng‑hash hasil gabungannya.
     * Fingerprint yang sudah dihitung akan disimpan di localStorage.
     */
    public getFingerprint(): string {
        const cached = localStorage.getItem(this.cacheKey);
        if (cached) {
            return cached;
        }

        // Kumpulkan sebanyak mungkin data yang tersedia dari browser
        const components = [
            "userAgent:" + navigator.userAgent,
            "language:" + navigator.language,
            "languages:" + (navigator.languages ? navigator.languages.join(",") : ""),
            "platform:" + navigator.platform,
            "vendor:" + navigator.vendor,
            "product:" + navigator.product,
            "cookieEnabled:" + navigator.cookieEnabled,
            "hardwareConcurrency:" + (navigator.hardwareConcurrency || "unknown"),
            "doNotTrack:" + (navigator.doNotTrack || "unknown"),
            "maxTouchPoints:" + (navigator.maxTouchPoints || "0"),
            "deviceMemory:" + ((navigator as unknown as Record<string, string>).deviceMemory || "unknown"),
            "devicePixelRatio:" + (window.devicePixelRatio || 1),
            "screen:" + screen.width + "x" + screen.height + "@" + screen.availWidth + "x" + screen.availHeight,
            "colorDepth:" + screen.colorDepth,
            "pixelDepth:" + screen.pixelDepth,
            "timezone:" + new Date().getTimezoneOffset(),
        ];

        // Gabungkan semua data dengan separator unik
        const fingerprintSource = components.join("###");

        // Hitung hash FNV-1a 32-bit secara sinkron
        const hash = this.hashFnv32a(fingerprintSource);
        // Pastikan hasil hash berupa 10 karakter hexadecimal
        const fingerprintHash = ("0000000" + hash.toString(16)).slice(-10);

        // Simpan fingerprint di localStorage untuk konsistensi
        localStorage.setItem(this.cacheKey, fingerprintHash);
        return fingerprintHash;
    }

    /**
     * Menghitung hash FNV-1a 32-bit dari input string secara sinkron.
     */
    private hashFnv32a(str: string): number {
        let hval = 0x811c9dc5;
        for (let i = 0, len = str.length; i < len; i++) {
            hval ^= str.charCodeAt(i);
            hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
        }
        // Pastikan 32-bit unsigned
        return hval >>> 0;
    }
}

// Export fungsi helper
export const getSimpleFingerprint = (): string => {
    const fingerprinter = BrowserFingerprint.getInstance();
    return fingerprinter.getFingerprint();
};
