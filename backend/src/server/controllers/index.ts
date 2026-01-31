import { Router } from "express";
import { AppServiceMap } from "../../contract/service.contract";
import { BaseController } from "./base.controller";
import { AuthController } from "./general/auth.controller";
import { FilesController } from "./general/files.controller";

export class Controller {
    private readonly auth: BaseController = new AuthController();
    private readonly files: BaseController = new FilesController();

    init(service: AppServiceMap): Router {
        const router = Router();
        Object.entries(this).forEach(([k, r]): void => {
            if (r instanceof BaseController) {
                r.init(service);
                r.initRoute();
                router.use(r.getPrefix(), r.getRouter());

                console.log(`initiate ${k} route`);
            }
        });

        return router;
    }
}
