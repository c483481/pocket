import { AppServiceMap, TransactionsService } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession, getListOption } from "../../../utils/helper.utils";
import { CreateTransactionsPayload } from "../../dto/finance/transactions.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { TransactionsValidator } from "../../validates/finance/transactions.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";

export class TransactionsController extends BaseController {
    constructor() {
        super("/transactions");
    }

    private service!: TransactionsService;

    init(service: AppServiceMap): void {
        this.service = service.transactions;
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
        const payload = req.body as CreateTransactionsPayload;
        validate(TransactionsValidator.Create, payload);

        payload.userSession = getForceUserSession(req);
        const result = await this.service.create(payload);
        return result;
    };
}
