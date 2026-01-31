import { BASE_URL } from "@/constants/env";
import { Responses } from "@/dto/common.dto";
import {
    getAccessToken,
    getRefreshToken,
    removeAccessToken,
    removeRefreshToken,
    setAccessToken,
    setRefreshToken,
} from "@/utils/cookies";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "./app.hooks";
import { jwtDecode } from "jwt-decode";
import { TokenDecode } from "@/dto/token.dto";

export function useAutoRefresh(): { isFetching: boolean } {
    const navigate = useNavigate();
    const [controller] = useAppContext();
    const [isFetching, setIsFetching] = useState(false);

    // Gunakan ref untuk promise agar tidak terpengaruh re-render
    const refreshPromise = useRef<Promise<boolean> | null>(null);

    // Fungsi Logout Helper
    const doLogout = useCallback(() => {
        removeAccessToken();
        removeRefreshToken();
        navigate("/login");
    }, [navigate]);

    const refreshAccessToken = useCallback(async () => {
        const refreshToken = getRefreshToken();

        if (!refreshToken) {
            doLogout();
            return false;
        }

        // Jika sedang ada request berjalan, return promise yang sama
        if (refreshPromise.current) {
            return refreshPromise.current;
        }

        setIsFetching(true);

        // Assign promise ke ref
        refreshPromise.current = fetch(`${BASE_URL}/auth/refresh-token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-FINGERPRINT": controller.fingerprint,
            },
            body: JSON.stringify({ refreshToken }),
        })
            .then(async (response) => {
                if (response.ok) {
                    const data: Responses<{ accessToken: string; newRefreshToken: string }> = await response.json();
                    setAccessToken(data.data.accessToken);
                    setRefreshToken(data.data.newRefreshToken);
                    return true; // Sukses
                } else {
                    // PENTING: Hanya logout jika token ditolak server (Expired/Invalid)
                    // Status 400, 401, 403, 404 menandakan refresh token sudah tidak valid di DB
                    if (response.status >= 400 && response.status < 500) {
                        doLogout();
                    }
                    // Jika 500 (Server Error), jangan logout, coba lagi nanti
                    return false;
                }
            })
            .catch((error) => {
                console.error("Network error during refresh:", error);
                // JANGAN LOGOUT DI SINI.
                // Biarkan user mencoba lagi di interval berikutnya.
                return false;
            })
            .finally(() => {
                setIsFetching(false);
                refreshPromise.current = null;
            });

        return refreshPromise.current;
    }, [controller.fingerprint, doLogout]);

    const checkRefreshToken = useCallback(() => {
        // 1. Cek Activity User (Sesuai request 30 menit inactive)
        if (!controller.isActive.current) {
            return;
        }

        // 2. Cek apakah sedang fetching (supaya tidak numpuk)
        if (isFetching || refreshPromise.current) {
            return;
        }

        const accessToken = getAccessToken();

        // Case A: Access Token hilang tapi user aktif -> Coba refresh
        if (!accessToken) {
            refreshAccessToken();
            return;
        }

        try {
            const decoded = jwtDecode(accessToken) as TokenDecode;

            if (!decoded.exp) {
                // Token aneh/rusak -> Refresh
                refreshAccessToken();
                return;
            }

            const currentTime = Date.now() / 1000;
            const timeLeft = decoded.exp - currentTime;

            // Case B: Token Expired atau sisa waktu < 60 detik -> Refresh
            if (timeLeft < 60) {
                // Log untuk debugging (opsional)
                // console.log(`Token expiring in ${timeLeft.toFixed(1)}s. Refreshing...`);
                refreshAccessToken();
            }
        } catch (error) {
            // Jika decode gagal (token corrupt), coba refresh
            refreshAccessToken();
        }
    }, [controller.isActive, isFetching, refreshAccessToken]);

    useEffect(() => {
        // Jalankan sekali saat mount
        checkRefreshToken();

        // Jalankan interval
        const interval = setInterval(checkRefreshToken, 1000); // Cek tiap 1 detik

        return () => clearInterval(interval);
    }, [checkRefreshToken]);

    return {
        isFetching,
    };
}
