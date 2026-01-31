import Cookie from "js-cookie";
import { USER_ACCESS_TOKEN, USER_REFRESH_TOKEN } from "@/constants/token";
import { isProduction } from "@/constants/env";
import { jwtDecode } from "jwt-decode";

export function getAccessToken(): string | undefined {
    return Cookie.get(USER_ACCESS_TOKEN);
}

export function getRefreshToken(): string | undefined {
    return Cookie.get(USER_REFRESH_TOKEN);
}

export function setAccessToken(token: string): void {
    const jwtToken = jwtDecode(token) as { exp: number };
    const expirationDate = new Date(jwtToken.exp * 1000);
    Cookie.set(USER_ACCESS_TOKEN, token, { expires: expirationDate, secure: isProduction, sameSite: "strict" });
}

export function setRefreshToken(token: string): void {
    const expirationDate = new Date(Date.now() + 30 * 60 * 1000 + 59 * 60 * 1000);
    Cookie.set(USER_REFRESH_TOKEN, token, { expires: expirationDate, secure: isProduction, sameSite: "strict" });
}

export function removeAccessToken(): void {
    Cookie.remove(USER_ACCESS_TOKEN);
}

export function removeRefreshToken(): void {
    Cookie.remove(USER_REFRESH_TOKEN);
}

export function clearToken(): void {
    Cookie.remove(USER_ACCESS_TOKEN);
    Cookie.remove(USER_REFRESH_TOKEN);
}
