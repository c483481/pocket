import { CategoriesService, AppServiceMap } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession, getListOption } from "../../../utils/helper.utils";
import { CreateCategoriesPayload, UpdateCategoriesPayload } from "../../dto/finance/categories.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { CategoriesValidator } from "../../validates/finance/categories.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";

export class CategoriesController extends BaseController {
    constructor() {
        super("/categories");
    }

    private service!: CategoriesService;

    init(service: AppServiceMap): void {
        this.service = service.categories;
    }

    initRoute(): void {
        this.router.use(checkLogin);
        this.router.get("/", WrapAppHandler(this.getList));
        this.router.get("/:xid", WrapAppHandler(this.getDetail));
        this.router.post("/", WrapAppHandler(this.postCreate));
        this.router.put("/:xid", WrapAppHandler(this.putUpdate));
        this.router.delete("/:xid", WrapAppHandler(this.delete));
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
        const payload = req.body as CreateCategoriesPayload;
        validate(CategoriesValidator.Create, payload);

        payload.userSession = getForceUserSession(req);
        const result = await this.service.create(payload);
        return result;
    };

    putUpdate = async (req: Request): Promise<unknown> => {
        const payload = req.body as UpdateCategoriesPayload;
        payload.xid = req.params.xid;
        validate(CategoriesValidator.Update, payload);

        payload.userSession = getForceUserSession(req);

        const result = await this.service.update(payload);
        return result;
    };

    delete = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);
        await this.service.delete(payload);
        return {}; // Return empty object on success void
    };
}
