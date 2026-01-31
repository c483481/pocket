import qs from "qs";
import { CallbackResult, Conifg, ExtractResult, Google } from "./type";
import axios, { AxiosError } from "axios";
import { errorResponses } from "../../response";
import chalk from "chalk";
import { parseToString } from "../../utils/parse.utils";
import { log } from "../../utils/log-intergration.utils";

class GoogleIntergration implements Google {
    private readonly googleClientId: string;
    private readonly googleCallBackUrl: string;
    private readonly googleClientSecret: string;
    private readonly googleContext: string = "GOOGLE";

    constructor(config?: Partial<Conifg>) {
        this.googleClientId = config?.googleClientId || parseToString(process.env.GOOGLE_CLIENT_ID);
        this.googleCallBackUrl = config?.googleCallBackUrl || parseToString(process.env.GOOGLE_CALLBACK_URL);
        this.googleClientSecret = config?.googleClientSecret || parseToString(process.env.GOOGLE_CLIENT_SECRET);
    }

    getUrl = (): string => {
        // url
        const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";

        // options
        const options = {
            client_id: this.googleClientId,
            redirect_uri: this.googleCallBackUrl,
            access_type: "offline",
            response_type: "code",
            prompt: "consent",
            scope: [
                "https://www.googleapis.com/auth/userinfo.email",
                "https://www.googleapis.com/auth/userinfo.profile",
            ].join(" "),
        };

        return `${rootUrl}?${qs.stringify(options)}`;
    };

    getToken = async (code: string): Promise<CallbackResult> => {
        const body = {
            code,
            client_id: this.googleClientId,
            client_secret: this.googleClientSecret,
            redirect_uri: this.googleCallBackUrl,
            grant_type: "authorization_code",
        };
        const now = performance.now();

        try {
            const result = await axios.post<{ access_token: string; refresh_token: string; expires_in: number }>(
                "https://oauth2.googleapis.com/token",
                body
            );

            log(this.googleContext, "GET TOKEN", "-", "SUCCESS", Math.ceil(performance.now() - now));

            return {
                access_token: result.data.access_token,
                refresh_token: result.data.refresh_token,
                expires_in: result.data.expires_in,
            };
        } catch (err) {
            // get response body
            if (err instanceof Error && err.name === "AxiosError") {
                const hErr = err as AxiosError;

                log(
                    this.googleContext,
                    "GET TOKEN",
                    JSON.stringify(hErr.response?.data),
                    "FAILED",
                    Math.ceil(performance.now() - now)
                );

                throw errorResponses.getIntegrationError(this.googleContext, {
                    code: hErr.response?.status.toString() || "500",
                    message: JSON.stringify(hErr.response?.data) || "UNKNOWN",
                });
            }
            throw err;
        }
    };

    getUser = async (token: string): Promise<ExtractResult> => {
        const now = performance.now();

        try {
            const userInfoResponse = await axios.get<{
                email: string;
                given_name: string;
                picture: string;
                name: string;
            }>("https://www.googleapis.com/oauth2/v1/userinfo", {
                headers: { Authorization: `Bearer ${token}` },
            });

            log(this.googleContext, "USER INFORMATION", "-", "SUCCESS", Math.ceil(performance.now() - now));

            return {
                name: userInfoResponse.data.name,
                username: userInfoResponse.data.given_name,
                email: userInfoResponse.data.email,
                picture: userInfoResponse.data.picture,
            };
        } catch (err) {
            console.log(
                chalk.green(
                    `[Google Adapter] (USER INFORMATION) Execution time: ${Math.ceil(performance.now() - now)}ms`
                )
            );
            // get response body
            if (err instanceof Error && err.name === "AxiosError") {
                const hErr = err as AxiosError;

                log(
                    this.googleContext,
                    "USER INFORMATION",
                    JSON.stringify(hErr.response?.data),
                    "FAILED",
                    Math.ceil(performance.now() - now)
                );

                throw errorResponses.getIntegrationError(this.googleContext, {
                    code: hErr.response?.status.toString() || "500",
                    message: JSON.stringify(hErr.response?.data) || "UNKNOWN",
                });
            }

            throw err;
        }
    };
}

export const google = new GoogleIntergration();
