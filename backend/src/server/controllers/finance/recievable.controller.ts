import { AppServiceMap, ReceivablesService } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession, getListOption } from "../../../utils/helper.utils";
import { CreateReceivablesPayload, UpdateReceivablesPayload } from "../../dto/finance/receivables.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { ReceivablesValidator } from "../../validates/finance/recievable.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";

export class ReceivablesController extends BaseController {
    constructor() {
        super("/receivables");
    }

    private service!: ReceivablesService;

    init(service: AppServiceMap): void {
        this.service = service.receivables;
    }

    initRoute(): void {
        this.router.use(checkLogin);
        this.router.get("/", WrapAppHandler(this.getList));
        this.router.get("/:xid", WrapAppHandler(this.getDetail));
        this.router.post("/", WrapAppHandler(this.postCreate));
        this.router.put("/:xid", WrapAppHandler(this.putUpdate));

        this.router.post("/:xid/clear", WrapAppHandler(this.postClear));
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
        const payload = req.body as CreateReceivablesPayload;
        validate(ReceivablesValidator.Create, payload);

        payload.userSession = getForceUserSession(req);
        const result = await this.service.create(payload);
        return result;
    };

    putUpdate = async (req: Request): Promise<unknown> => {
        const payload = req.body as UpdateReceivablesPayload;
        payload.xid = req.params.xid;
        validate(ReceivablesValidator.Update, payload);

        payload.userSession = getForceUserSession(req);

        const result = await this.service.update(payload);
        return result;
    };

    postClear = async (req: Request): Promise<unknown> => {
        // Validasi body (accountXid dan paidAmount)
        validate(ReceivablesValidator.Clear, req.body);

        const detailOption = getDetailOption(req);

        // Gabungkan
        const payload = {
            ...detailOption,
            accountXid: req.body.accountXid,
            paidAmount: req.body.paidAmount,
        };

        await this.service.clearReceivable(payload);
        return {};
    };
}
