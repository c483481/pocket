import { exec } from "child_process";
import cluster from "cluster";

export async function execPromise(cmd: string): Promise<string> {
    if (!cluster.isPrimary) return "Exec Cli Only Can Access Fromn Primary";

    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                reject(`Error executing command: ${error.message}`);
                return;
            }
            if (stderr) {
                reject(`Command stderr: ${stderr}`);
                return;
            }
            resolve(stdout);
        });
    });
}
