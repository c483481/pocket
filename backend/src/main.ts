// cluster.ts
import cluster, { Worker } from "cluster";
import os from "os";
import path from "path";
import { config } from "dotenv";
config();

if (cluster.isPrimary) {
    const cpuCount = os.cpus().length;
    const cpuLimit = process.env.CPU_LIMIT ? parseInt(process.env.CPU_LIMIT) : cpuCount;

    const maxCpu = Math.min(cpuCount, cpuLimit);

    console.log("CPU Count:", cpuCount);
    console.log("CPU Usage:", maxCpu);
    console.log(`Primary PID: ${process.pid}`);

    require("./index");

    // Gunakan .ts di development dan .js di production
    const execPath =
        process.env.NODE_ENV === "production" ? path.join(__dirname, "index.js") : path.join(__dirname, "index.ts");

    // Setup primary process
    cluster.setupPrimary({
        exec: execPath,
        args: process.env.NODE_ENV === "production" ? [] : ["--require", "ts-node/register"],
    });

    // Fork workers berdasarkan jumlah CPU
    for (let i = 0; i < maxCpu; i++) {
        const worker = cluster.fork();
        console.log(`Worker ${worker.process.pid} started`);
    }

    // Handle worker exit
    cluster.on("exit", (worker: Worker, code: number, signal: string) => {
        console.log(`Worker ${worker.process.pid} died`);
        console.log(`Exit code: ${code}`);
        console.log(`Exit signal: ${signal}`);
        console.log("Starting a new worker");
        const newWorker = cluster.fork();
        console.log(`Worker ${newWorker.process.pid} started`);
    });

    // Optional: Handle worker errors
    cluster.on("error", (error: Error) => {
        console.error("Cluster error:", error);
    });
} else {
    // Worker process
    console.log(`Worker ${process.pid} started`);

    // Import your application code here
    require("./index");
}

// Proper error handling for uncaught exceptions
process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
    process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
    process.exit(1);
});
