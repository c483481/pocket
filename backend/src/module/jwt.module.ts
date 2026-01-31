import fs from "fs";
import { config } from "../config";
import { EncodeToken, Token, UserAuthToken } from "./dto.module";
import jwt from "jsonwebtoken";

export class JwtModule {
    private readonly privateKey: Buffer;
    private readonly publicKey: Buffer;
    private readonly accessTokenLifeTime = config.jwtLifeTime;
    private readonly audience = config.audience;
    private readonly algorithm = "RS256";

    constructor() {
        this.privateKey = fs.readFileSync("private.pem");

        if (!this.privateKey) {
            throw new Error("Private Key Not Found");
        }

        this.publicKey = fs.readFileSync("public.pem");

        if (!this.publicKey) {
            throw new Error("Public Key Not Found");
        }
    }

    issue = (payload: UserAuthToken): Token => {
        return {
            token: jwt.sign({ data: payload }, this.privateKey, {
                algorithm: this.algorithm,
                expiresIn: this.accessTokenLifeTime,
                audience: this.audience,
            }),
            lifeTime: this.accessTokenLifeTime,
        };
    };

    verify = (token: string): EncodeToken => {
        const options: jwt.VerifyOptions = {
            algorithms: [this.algorithm],
            audience: this.audience,
        };

        return jwt.verify(token, this.publicKey, options) as EncodeToken;
    };
}

export const jwtModule = new JwtModule();
