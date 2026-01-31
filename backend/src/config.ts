import dotenv from "dotenv";
import { parseToNumber, parseToString } from "./utils/parse.utils";
import { compareString } from "./utils/compare.utils";
dotenv.config();

export interface AppConfiguration {
    isProduction: boolean;
    port: number;
    cors: string[];

    dbUser: string;
    dbPass: string;
    dbName: string;
    dbPort: number;
    dbHost: string;
    dbDialect: string;

    mongoseeUri: string;
    mongoseeUsername: string;
    mongoseePassword: string;
    mongooseeAuthSource: string;

    minioEndpoint: string;
    minioPort: number;
    minioUseSSL: boolean;
    minioAccessKey: string;
    minioSecretKey: string;
    minioBucketName: string;

    smtpHost: string;
    smtpPort: number;
    smtpEmail: string;
    smtpSecure: boolean;
    smtpPass: string;

    redisUri: string;
    redisPassword: string;

    jwtLifeTime: number;
    audience: string;

    cloudflareToken: string;
    hostname: string[];
}

export function initConfig(): AppConfiguration {
    return {
        isProduction: compareString(parseToString(process.env.NODE_ENV), "production"),
        port: parseToNumber(process.env.PORT, 3000),
        cors: parseToString(process.env.CORS)
            .split(",")
            .map((str) => {
                return str.trim();
            }),
        dbHost: parseToString(process.env.DB_HOST),
        dbName: parseToString(process.env.DB_NAME),
        dbUser: parseToString(process.env.DB_USER),
        dbPass: parseToString(process.env.DB_PASS),
        dbDialect: parseToString(process.env.DB_DIALECT, "mysql"),
        dbPort: parseToNumber(process.env.DB_PORT, 3306),

        mongoseeUri: parseToString(process.env.MONGO_URI),
        mongoseePassword: parseToString(process.env.MONGO_PASS),
        mongoseeUsername: parseToString(process.env.MONGO_USERNAME),
        mongooseeAuthSource: parseToString(process.env.MONGO_AUTH_SOURCE),

        redisUri: parseToString(process.env.REDIS_URI),
        redisPassword: parseToString(process.env.REDIS_PASS),

        jwtLifeTime: parseToNumber(process.env.LIFE_TIME_TOKEN, 720),
        audience: parseToString(process.env.AUDIENCE, "rsjha-awaloei"),

        minioEndpoint: parseToString(process.env.MINIO_HOST),
        minioPort: parseToNumber(process.env.MINIO_PORT),
        minioUseSSL: parseToString(process.env.MINIO_USE_SSL) === "true",
        minioAccessKey: parseToString(process.env.MINIO_ACCESS_KEY),
        minioSecretKey: parseToString(process.env.MINIO_SECRET_KEY),
        minioBucketName: parseToString(process.env.MINIO_BUCKET_NAME),

        smtpHost: parseToString(process.env.SMTP_HOST),
        smtpPort: parseToNumber(process.env.SMTP_PORT, 587),
        smtpEmail: parseToString(process.env.SMTP_EMAIL),
        smtpSecure: parseToString(process.env.SMTP_SECURE, "false") === "true",
        smtpPass: parseToString(process.env.SMTP_PASS),

        cloudflareToken: parseToString(process.env.CLOUDFLARE_SERVER_KEY),
        hostname: parseToString(process.env.HOSTNAME).split(","),
    };
}

export const config = initConfig();
