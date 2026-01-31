import { getAccessToken, getRefreshToken } from "@/utils/cookies";
import { redirect } from "react-router-dom";

export function CheckAuth(): Response | null {
    const accessToken = getAccessToken();

    if (accessToken) {
        return redirect("/");
    }

    const refreshToken = getRefreshToken();

    if (refreshToken) {
        return redirect("/");
    }

    return null;
}
