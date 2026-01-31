import { RedisClientType } from "@redis/client";
import chalk from "chalk";
import cluster from "cluster";
import { Client as MinioClient } from "minio";
import mongoose from "mongoose";
import { createClient } from "redis";
import { Dialect, Sequelize } from "sequelize";
import { AppConfiguration } from "../config";
import { AppNoSqlModel, initNoSqlModels } from "../server/models/nosql";
import { AppSqlModel, initSqlModels } from "../server/models/sql";
import { execPromise } from "../utils/cli";
import { sleep } from "../utils/sleep";
import { Mail, Mailer } from "./mailer";

export interface AppDataSource {
    sql: Sequelize;
    sqlModel: AppSqlModel;
    noSqlModel: AppNoSqlModel;
    minio: MinioClient;
    redis: RedisClientType;
    mailer: Mailer;
}

export class DataSources {
    init = async (config: AppConfiguration): Promise<AppDataSource> => {
        const [sequelize, mongoose, minio, redis, mailer] = await Promise.all([
            this.initSequelize(config),
            this.initMongoose(config),
            this.initMinio(config),
            this.initRedis(config),
            this.initMailer(config),
        ]);

        const { sql, sqlModel } = sequelize;

        return {
            sql,
            sqlModel,
            noSqlModel: mongoose,
            minio,
            redis,
            mailer,
        };
    };

    private initSequelize = async (config: AppConfiguration): Promise<{ sql: Sequelize; sqlModel: AppSqlModel }> => {
        const conn = new Sequelize({
            dialect: getDialect(config.dbDialect),
            host: config.dbHost,
            port: config.dbPort,
            username: config.dbUser,
            password: config.dbPass,
            database: config.dbName,
            benchmark: true,
            logging: (sql, timing): void => {
                console.debug(`SQL: ${sql} ${chalk.yellow(`Elapsed time: ${timing}ms`)}`);
            },
        });

        const sqlModel = initSqlModels(conn);

        Object.keys(sqlModel).forEach((modelName) => {
            console.log(`Model: ${chalk.green(modelName.toUpperCase())} initialized`);
        });

        try {
            await conn.authenticate();
            console.log("successfully connect to database");

            if (config.isProduction && cluster.isPrimary) {
                const migrationOutput = await execPromise("npx sequelize db:migrate");
                console.log(`Migration output: ${migrationOutput}`);
            }

            console.log(`Success to connect sql:${config.dbName}.`);
        } catch (error) {
            console.error("An error occurred while connect to database sql:", error);
            console.log("try again in 2 seconds");
            await sleep(2000);
            return this.initSequelize(config);
        }

        return {
            sql: conn,
            sqlModel: sqlModel,
        };
    };

    private initMongoose = async (config: AppConfiguration): Promise<AppNoSqlModel> => {
        try {
            await mongoose.connect(config.mongoseeUri, {
                auth: {
                    username: config.mongoseeUsername || undefined,
                    password: config.mongoseePassword || undefined,
                },
                authSource: config.mongooseeAuthSource || "admin",
            });
        } catch (error) {
            console.error("An error occurred while connect to database no sql:", error);
            console.log("try again in 2 seconds");
            await sleep(2000);
            return this.initMongoose(config);
        }
        const noSqlModel = initNoSqlModels();

        Object.keys(noSqlModel).forEach((modelName) => {
            console.log(`Model: ${chalk.green(modelName.toUpperCase())} initialized`);
        });

        mongoose.set("debug", (collectionName, method, query) => {
            console.log(
                `NO SQL: ${chalk.blue(collectionName)}.${chalk.green(method)} ${chalk.yellow(JSON.stringify(query))}}`
            );
        });

        console.log(`Success to connect no sql: ${config.mongoseeUri}`);
        return noSqlModel;
    };

    private initRedis = async (config: AppConfiguration): Promise<RedisClientType> => {
        try {
            const redisClient: RedisClientType = createClient({
                url: config.redisUri,
                password: config.redisPassword || undefined,
            });

            redisClient.on("error", (error) => {
                console.error("An error connect to redis :", error);
                throw new Error(`Failed to connect to redis with uri : ${config.redisUri}`);
            });

            redisClient.on("ready", () => {
                console.log(`Success to connect : ${config.redisUri}`);
            });

            await redisClient.connect();
            return redisClient;
        } catch (error) {
            console.error("An error occurred while connect to database redis:", error);
            console.log("try again in 2 seconds");
            await sleep(2000);
            return this.initRedis(config);
        }
    };

    private initMinio = async (config: AppConfiguration): Promise<MinioClient> => {
        try {
            const minioClient = new MinioClient({
                endPoint: config.minioEndpoint,
                port: config.minioPort,
                useSSL: config.minioUseSSL,
                accessKey: config.minioAccessKey,
                secretKey: config.minioSecretKey,
            });
            return minioClient;
        } catch (error) {
            console.error("An error occurred while connect to database minio:", error);
            console.log("try again in 2 seconds");
            await sleep(2000);
            return this.initMinio(config);
        }
    };

    private initMailer = async (config: AppConfiguration): Promise<Mailer> => {
        const mailer = new Mail({
            smtpHost: config.smtpHost,
            smtpPort: config.smtpPort,
            smtpEmail: config.smtpEmail,
            smtpSecure: config.smtpSecure,
            smtpPass: config.smtpPass,
        });

        try {
            await mailer.connect();
            console.log("Mailer connected successfully");
        } catch (error) {
            console.error("Error initializing mailer:", error);
        }

        return mailer;
    };
}

function getDialect(str: string): Dialect {
    switch (str) {
        case "mysql":
        case "postgres":
        case "sqlite":
        case "mariadb":
        case "mssql":
        case "db2":
        case "snowflake":
        case "oracle":
            return str;
        default:
            return "postgres";
    }
}

export const datasource = new DataSources();
