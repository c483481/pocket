import { Router } from "express";
import { AppServiceMap } from "../../contract/service.contract";
import { BaseController } from "./base.controller";
import { AuthController } from "./general/auth.controller";
import { FilesController } from "./general/files.controller";
import { AccountsController } from "./finance/accounts.controller";
import { CategoriesController } from "./finance/categories.controller";
import { TransactionsController } from "./finance/transactions.controller";
import { InvesmentsController } from "./finance/invesments.controller";
import { ReceivablesController } from "./finance/recievable.controller";

export class Controller {
    private readonly auth: BaseController = new AuthController();
    private readonly files: BaseController = new FilesController();
    private readonly accounts: BaseController = new AccountsController();
    private readonly categories: BaseController = new CategoriesController();
    private readonly transactions: BaseController = new TransactionsController();
    private readonly invesments: BaseController = new InvesmentsController();
    private readonly receivable: BaseController = new ReceivablesController();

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
