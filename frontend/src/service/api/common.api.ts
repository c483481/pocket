import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { BASE_URL, IMAGE_URL } from "@/constants/env";
import { USER_ACCESS_TOKEN } from "@/constants/token";
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";
import { ListPayload } from "@/dto/common.dto.ts";

export const AUTH_API = axios.create({
    baseURL: BASE_URL,
});

export const ANONYMOUS_API = axios.create({
    baseURL: BASE_URL,
});

export const IMAGE_API = axios.create({
    baseURL: IMAGE_URL,
});

const authInterceptors = async (req: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    const accessToken = Cookies.get(USER_ACCESS_TOKEN);

    if (!accessToken) {
        return Promise.reject(new Error("Access Token not available"));
    }

    try {
        const decodedToken: { exp: number } = jwtDecode(accessToken);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
            // Token is expired
            Cookies.remove(USER_ACCESS_TOKEN);
            return Promise.reject(new Error("Access Token expired"));
        }
    } catch {
        return Promise.reject(new Error("Invalid Access Token"));
    }

    req.headers.Authorization = `Bearer ${accessToken}`;

    return req;
};

const invalidTokenInterceptors = (error: Error): Promise<never> => {
    if (error instanceof AxiosError) {
        const errorCode = error.response?.data?.code || "E_ERR";
        // Error E_TOKEN_1 is error invalid token
        // Error E_MID_3 is error Bad IP, that means client IP Change so backend reject the request
        if (errorCode === "E_TOKEN_1" || errorCode === "E_MID_3") {
            Cookies.remove(USER_ACCESS_TOKEN);
        }
    }

    return Promise.reject(error);
};

AUTH_API.interceptors.response.use((response) => {
    return response;
}, invalidTokenInterceptors);

AUTH_API.interceptors.request.use(authInterceptors);

export function getError(error: unknown): string {
    if (error instanceof AxiosError) {
        const errorCode: string = error.response?.data?.code || "E_ERR";
        if (errorCode.startsWith("E_INTG")) {
            const code = error.response?.data?.data.code;
            const message = error.response?.data.data.message;
            return `${message} ("${code}")`;
        }
        const errorMessage = error.response?.data?.message || "An unexpected error occurred.";
        return `${errorMessage} ("${errorCode}")`;
    }

    return `"An unexpected error occurred. ("E_ERR")`;
}

export function clearFiltersValue(payload: ListPayload): Record<string, unknown> {
    const filters: Record<string, unknown> = {};

    if (payload.filters) {
        for (const [key, values] of Object.entries(payload.filters)) {
            if (values ?? "" !== "") {
                filters[key] = values;
            }
        }
    }

    return filters;
}
