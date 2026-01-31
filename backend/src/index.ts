import chalk from "chalk";
import cluster from "cluster";
import compression from "compression";
import cookiesParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { Server, createServer } from "http";
import { config } from "./config";
import { AppRepositoryMap } from "./contract/repository.contract";
import { AppServiceMap } from "./contract/service.contract";
import { handleApiStatus, handleError, handleNotFound, handleRequest } from "./handler/default.handler";
import { manifest } from "./manifest";
import { cronModule } from "./module/cron-job.module";
import { AppDataSource, datasource } from "./module/datasource.module";
import { initErrorResponse } from "./response";
import { Controller } from "./server/controllers";
import { Repository } from "./server/repository/index.repository";
import { Service } from "./server/services/index.service";
import { SocketServer } from "./server/sockets/index.socket";

start();

function initRepository(dataSource: AppDataSource): AppRepositoryMap {
    const repository = new Repository();
    repository.init(dataSource);
    return repository;
}

function initService(repository: AppRepositoryMap): AppServiceMap {
    const services = new Service();
    services.init(repository);
    return services;
}

async function start(): Promise<void> {
    if (!config.isProduction) {
        console.log("Start Server With Configuration :");
        console.table(config);
    }

    const source = await datasource.init(config);

    initErrorResponse();

    const repository = initRepository(source);

    const services = initService(repository);

    if (cluster.isPrimary) {
        console.log(chalk.green(`Cron Job running on PID: ${process.pid}`));
        cronModule.init(services);
        if (config.isProduction) {
            return;
        }
    }

    const server = init(services);

    server.listen(config.port, () => {
        console.log(`Server listening on port ${config.port}`);
    });
}

function init(service: AppServiceMap): Server {
    const app = express();

    if (config.isProduction) {
        app.set("trust proxy", 1);
    }
    app.use(
        helmet({
            frameguard: {
                action: "deny",
            },
            dnsPrefetchControl: false,
        })
    );

    app.use(
        cors({
            origin: config.cors,
            methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
        })
    );

    app.use(
        compression({
            level: 6,
            threshold: 10 * 1000,
        })
    );
    app.set("query parser", "extended");

    app.use(express.urlencoded({ extended: false, limit: "50kb" }));
    app.use(express.json({ limit: "50kb" }));
    app.use(cookiesParser());

    app.use(handleRequest);

    app.get("/", handleApiStatus(manifest));
    app.head("/", (_req, res) => {
        res.sendStatus(200);
    });

    const controller = new Controller();

    app.use(controller.init(service));

    app.use(handleNotFound);

    app.use(handleError);

    const http = createServer(app);

    const socket = new SocketServer();

    socket.init({
        server: http,
        service,
        cors: config.cors,
    });

    return http;
}
