export interface Google {
    getUrl(): string;
    getToken(code: string): Promise<CallbackResult>;
    getUser(token: string): Promise<ExtractResult>;
}

export interface CallbackResult {
    access_token: string;
    refresh_token: string;
    expires_in: number;
}

export interface ExtractResult {
    email: string;
    name: string;
    username: string;
    picture: string;
}

export interface Conifg {
    googleClientId: string;
    googleCallBackUrl: string;
    googleClientSecret: string;
}
