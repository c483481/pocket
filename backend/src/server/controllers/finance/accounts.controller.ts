import { AccountsService, AppServiceMap } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession, getListOption } from "../../../utils/helper.utils";
import { CreateAccountsPayload } from "../../dto/finance/accounts.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { AccountsValidator } from "../../validates/finance/accounts.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";

export class AccountsController extends BaseController {
    constructor() {
        super("/accounts");
    }

    private service!: AccountsService;

    init(service: AppServiceMap): void {
        this.service = service.accounts;
    }

    initRoute(): void {
        this.router.use(checkLogin);
        this.router.get("/", WrapAppHandler(this.getList));
        this.router.get("/:xid", WrapAppHandler(this.getDetail));
        this.router.post("/", WrapAppHandler(this.postCreate));
    }

    getList = async (req: Request): Promise<unknown> => {
        const payload = getListOption(req);

        const result = await this.service.getList(payload);

        return result;
    };

    getDetail = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        const result = await this.service.getDetail(payload);

        return result;
    };

    postCreate = async (req: Request): Promise<unknown> => {
        const payload = req.body as CreateAccountsPayload;

        validate(AccountsValidator.Create, payload);

        payload.userSession = getForceUserSession(req);

        const result = await this.service.create(payload);

        return result;
    };
}
