import { JwtPayload } from "jwt-decode";

export interface TokenData {
    x: string;
    u: string;
    ip: string;
}

export interface TokenDecode extends JwtPayload {
    data: TokenData;
}

export interface AuthData {
    xid: string;
    username: string;
    ip: string;
}
