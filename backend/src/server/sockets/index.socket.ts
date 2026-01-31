import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { AppServiceMap } from "../../contract/service.contract";
import { BaseSocket } from "./base.socket";

type initSocket = {
    server: HttpServer;
    service: AppServiceMap;
    cors: string[];
};

export class SocketServer {
    init(payload: initSocket): void {
        const { server, service, cors } = payload;
        const io: Server = new Server(server, {
            cors: {
                origin: cors,
                credentials: true,
            },
        });

        Object.entries(this).map(([k, r]) => {
            if (r instanceof BaseSocket) {
                const socket = io.of(r.getPrefix());
                r.setSocket(socket);
                r.init(service);
                r.initEvent();
                r.initSocket();
                console.log(`initiate ${k} socket`);
            }
        });
    }
}
