import { BASE_URL, CLOUDFLARE_SITE_KEY } from "@/constants/env";
import { useAppContext } from "@/hooks/app.hooks";
import { login } from "@/service/api/general/auth.api";
import { getError } from "@/service/api/common.api";
import { setAccessToken, setRefreshToken } from "@/utils/cookies";
import { getLastVisitedPath } from "@/utils/session-page";
import { toastError } from "@/utils/toast";
import { validate } from "@/validates";
import { AuthValidator } from "@/validates/auth.validator";
import { useMutation } from "@tanstack/react-query";
import { SyncCheckFunction } from "fastest-validator";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SmoothLoading from "../default-pages/smoth-loading";
import { LoginPayload } from "@/dto/auth.dto";

// Update Type Definition
declare global {
    interface Window {
        turnstile: any;
    }
}

export function Component() {
    const username = useRef<HTMLInputElement>(null);
    const password = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const [controller] = useAppContext();
    const { themeType } = controller;
    const [errors, setErrors] = useState<Record<string, string>>({});

    // State Token
    const [turnstileToken, setTurnstileToken] = useState<string>("");

    const widgetId = useRef<string | null>(null);

    const loginMutation = useMutation({
        mutationFn: login,
        onSuccess: (data) => {
            setAccessToken(data.accessToken);
            setRefreshToken(data.refreshToken);
            const lastVisitedPath = getLastVisitedPath();
            navigate(lastVisitedPath);
        },
        onError: (error) => {
            toastError(getError(error));
            setTurnstileToken("");
            // Reset widget jika gagal
            if (window.turnstile && widgetId.current) {
                window.turnstile.reset(widgetId.current);
            }
        },
    });

    function handleLogin(event: React.FormEvent) {
        event.preventDefault();

        if (!username.current || !password.current) return;

        const data: LoginPayload = {
            username: username.current.value,
            password: password.current.value,
            fingerprint: controller.fingerprint,
            turnstile: turnstileToken,
        };

        const value = validate(AuthValidator.LoginPayload as SyncCheckFunction, data);

        if (value) {
            setErrors(value);
            return;
        }

        if (!turnstileToken) {
            toastError("Mohon selesaikan CAPTCHA terlebih dahulu.");
            return;
        }

        setErrors({});
        loginMutation.mutate(data);
    }

    // --- LOGIC TURNSTILE (TETAP SAMA) ---
    useEffect(() => {
        const scriptId = "cf-turnstile-script";
        const containerId = "cf-turnstile-container";
        const url = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

        // Fungsi Render Widget
        const renderWidget = () => {
            if (window.turnstile) {
                // Bersihkan widget lama jika ada
                if (widgetId.current) {
                    try {
                        window.turnstile.remove(widgetId.current);
                    } catch (e) {}
                }

                // Render Widget Baru
                const id = window.turnstile.render(`#${containerId}`, {
                    sitekey: CLOUDFLARE_SITE_KEY,
                    theme: themeType === "dark" ? "dark" : "light",
                    size: "normal",
                    callback: (token: string) => {
                        setTurnstileToken(token);
                    },
                    "expired-callback": () => {
                        setTurnstileToken("");
                    },
                });
                widgetId.current = id;
            }
        };

        // Logic Load Script
        const existingScript = document.getElementById(scriptId);

        if (existingScript) {
            setTimeout(() => {
                renderWidget();
            }, 100);
        } else {
            const script = document.createElement("script");
            script.src = url;
            script.id = scriptId;
            script.async = true;
            script.onload = renderWidget;
            document.head.appendChild(script);
        }

        // Cleanup
        return () => {
            if (window.turnstile && widgetId.current) {
                try {
                    window.turnstile.remove(widgetId.current);
                } catch (e) {}
                widgetId.current = null;
            }
        };
    }, [themeType]);

    return (
        <>
            {loginMutation.isPending && <SmoothLoading />}

            {/* BACKGROUND CONTAINER - UPDATED */}
            <div
                className={`flex min-h-screen w-full items-center justify-center p-4 transition-all duration-500 ${
                    themeType === "dark"
                        ? "bg-gray-900" // Dark mode tetap solid dark gray agar kontras aman
                        : // Light mode: Gradient diagonal yang lebih kaya dari biru ke hijau
                          "bg-gradient-to-br from-light-primary-blue/25 via-light-white to-light-primary-green/25"
                }`}
            >
                {/* LOGIN CARD */}
                {/* Menambahkan backdrop-blur agar background sedikit tembus pandang di belakang kartu */}
                <div className="w-full max-w-md overflow-hidden rounded-2xl bg-light-white/90 p-8 shadow-2xl backdrop-blur-sm transition-all duration-300 dark:border dark:border-dark-gray dark:bg-dark-white dark:shadow-none">
                    {/* Header & LOGO IMAGE - UPDATED */}
                    <div className="mb-8 flex flex-col items-center text-center">
                        {/* Menggunakan tag IMG untuk logo */}
                        <img
                            src="/logo.png"
                            alt="FinaNote Logo"
                            // Styling: Tinggi fix, lebar otomatis, centered, ada drop shadow halus
                            className="mb-4 h-20 w-auto object-contain drop-shadow-md transition-transform hover:scale-105"
                        />

                        {/* Teks H2 disembunyikan untuk screen reader (aksesibilitas) */}
                        <h2 className="sr-only">FinaNote</h2>

                        <p className="text-sm font-medium text-light-gray-hover dark:text-dark-gray-hover">
                            Silahkan masuk untuk mengelola keuangan
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {/* --- USERNAME INPUT (NATIVE) --- */}
                        <div className="group">
                            <label
                                htmlFor="username"
                                className="mb-2 block text-sm font-semibold text-light-black transition-colors group-focus-within:text-light-primary-blue dark:text-dark-black dark:group-focus-within:text-dark-primary-blue"
                            >
                                Username
                            </label>
                            <input
                                ref={username}
                                id="username"
                                type="text"
                                placeholder="Masukkan username"
                                className={`/* Light Mode Styles */ /* Dark Mode Styles */ w-full rounded-lg border border-light-gray bg-light-white p-3 text-sm font-medium text-light-black placeholder-light-gray-hover outline-none transition-all duration-300 hover:border-light-primary-blue focus:border-light-primary-blue focus:bg-white focus:ring-4 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:placeholder-dark-gray-hover dark:hover:border-dark-primary-blue dark:focus:border-dark-primary-blue dark:focus:ring-dark-primary-blue/20 ${errors.username ? "border-light-danger focus:border-light-danger focus:ring-light-danger/20 dark:border-dark-danger" : ""} `}
                                onChange={(e) => {
                                    e.currentTarget.value = e.currentTarget.value.toLowerCase();
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        if (!password.current) return;
                                        password.current.focus();
                                    }
                                }}
                            />
                            {errors.username && (
                                <p className="mt-1 animate-pulse text-xs font-semibold text-light-danger dark:text-dark-danger">
                                    {errors.username}
                                </p>
                            )}
                        </div>

                        {/* --- PASSWORD INPUT (NATIVE) --- */}
                        <div className="group">
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-light-black transition-colors group-focus-within:text-light-primary-blue dark:text-dark-black dark:group-focus-within:text-dark-primary-blue"
                            >
                                Password
                            </label>
                            <input
                                ref={password}
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                className={`/* Light Mode Styles */ /* Dark Mode Styles */ w-full rounded-lg border border-light-gray bg-light-white p-3 text-sm font-medium text-light-black placeholder-light-gray-hover outline-none transition-all duration-300 hover:border-light-primary-blue focus:border-light-primary-blue focus:bg-white focus:ring-4 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:placeholder-dark-gray-hover dark:hover:border-dark-primary-blue dark:focus:border-dark-primary-blue dark:focus:ring-dark-primary-blue/20 ${errors.password ? "border-light-danger focus:border-light-danger focus:ring-light-danger/20 dark:border-dark-danger" : ""} `}
                            />
                            {errors.password && (
                                <p className="mt-1 animate-pulse text-xs font-semibold text-light-danger dark:text-dark-danger">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* --- WIDGET TURNSTILE --- */}
                        <div className="flex justify-center overflow-hidden rounded-lg">
                            <div id="cf-turnstile-container"></div>
                        </div>
                        {errors.turnstile && (
                            <p className="text-center text-sm font-medium text-light-danger dark:text-dark-danger">
                                {errors.turnstile}
                            </p>
                        )}

                        {/* --- SUBMIT BUTTON --- */}
                        <input
                            type="submit"
                            disabled={!turnstileToken}
                            value={loginMutation.isPending ? "Memproses..." : "Masuk"}
                            className={`w-full transform cursor-pointer rounded-lg py-3.5 text-sm font-bold uppercase tracking-wider text-light-white shadow-lg transition-all duration-300 active:scale-[0.98] ${
                                !turnstileToken
                                    ? "cursor-not-allowed bg-light-gray text-light-gray-hover dark:bg-dark-gray dark:text-dark-gray-hover"
                                    : "bg-light-primary-blue hover:bg-light-primary-blue-hover hover:shadow-xl dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                            } `}
                        />
                    </form>

                    {/* DIVIDER */}
                    <div className="my-8 flex items-center">
                        <div className="flex-grow border-t border-light-gray dark:border-dark-gray"></div>
                        <span className="mx-4 text-xs font-medium uppercase text-light-gray-hover dark:text-dark-gray-hover">
                            Atau
                        </span>
                        <div className="flex-grow border-t border-light-gray dark:border-dark-gray"></div>
                    </div>

                    {/* GOOGLE BUTTON */}
                    <div>
                        <a
                            className="flex w-full items-center justify-center gap-3 rounded-lg border border-light-gray bg-white px-5 py-3 text-sm font-semibold text-light-black transition-all duration-300 hover:bg-light-white hover:shadow-md focus:outline-none focus:ring-4 focus:ring-light-gray/50 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:hover:bg-dark-gray"
                            href={`${BASE_URL}/auth/google`}
                        >
                            <svg className="h-5 w-5" viewBox="0 0 48 48">
                                <path
                                    fill="#FFC107"
                                    d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                                />
                                <path
                                    fill="#FF3D00"
                                    d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                                />
                                <path
                                    fill="#4CAF50"
                                    d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                                />
                                <path
                                    fill="#1976D2"
                                    d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                                />
                            </svg>
                            Sign in with Google
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}
