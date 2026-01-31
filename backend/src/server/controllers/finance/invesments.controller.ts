import { AppServiceMap, InvesmentsService } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession, getListOption } from "../../../utils/helper.utils";
import { CreateInvesmentsPayload, UpdateInvesmentsPayload } from "../../dto/finance/invesments.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { InvestmentsValidator } from "../../validates/finance/invesments.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";

export class InvesmentsController extends BaseController {
    constructor() {
        super("/investments");
    }

    private service!: InvesmentsService;

    init(service: AppServiceMap): void {
        this.service = service.invesments;
    }

    initRoute(): void {
        this.router.use(checkLogin);
        this.router.get("/", WrapAppHandler(this.getList));
        this.router.get("/:xid", WrapAppHandler(this.getDetail));
        this.router.post("/", WrapAppHandler(this.postCreate));
        this.router.put("/:xid", WrapAppHandler(this.putUpdate));

        // Endpoint khusus untuk pencairan investasi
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
        const payload = req.body as CreateInvesmentsPayload;
        validate(InvestmentsValidator.Create, payload);

        payload.userSession = getForceUserSession(req);
        const result = await this.service.create(payload);
        return result;
    };

    putUpdate = async (req: Request): Promise<unknown> => {
        const payload = req.body as UpdateInvesmentsPayload;
        payload.xid = req.params.xid;
        validate(InvestmentsValidator.Update, payload);

        payload.userSession = getForceUserSession(req);

        const result = await this.service.update(payload);
        return result;
    };

    postClear = async (req: Request): Promise<unknown> => {
        validate(InvestmentsValidator.Clear, req.body);

        const detailOption = getDetailOption(req);

        const payload = {
            ...detailOption,
            accountXid: req.body.accountXid,
        };

        await this.service.clearInvesment(payload);
        return "success";
    };
}
