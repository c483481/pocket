import { AppServiceMap, FilesService } from "../../../contract/service.contract";
import { WrapAppHandler } from "../../../handler/default.handler";
import { getDetailOption, getForceUserSession } from "../../../utils/helper.utils";
import { CreateFilesPayload } from "../../dto/general/files.dto";
import { checkLogin } from "../../middleware/login.middleware";
import { validate } from "../../validates";
import { FilesValidator } from "../../validates/general/files.validator";
import { BaseController } from "../base.controller";
import { Request } from "express";
export class FilesController extends BaseController {
    constructor() {
        super("/files");
    }

    private service!: FilesService;

    init(service: AppServiceMap): void {
        this.service = service.files;
    }

    initRoute(): void {
        this.router.use(checkLogin);
        this.router.post("/", WrapAppHandler(this.postCreate));
        this.router.get("/:xid", WrapAppHandler(this.getDetail));
        this.router.get("/:xid/url", WrapAppHandler(this.getFileUrl));
        this.router.post("/:xid/generate", WrapAppHandler(this.getPutPresignedUrl));
        this.router.post("/:xid/generate-large", WrapAppHandler(this.getPostUrl));
        this.router.patch("/:xid", WrapAppHandler(this.patchUploaded));
        this.router.post("/:xid/finish-upload", WrapAppHandler(this.finishUpload));
    }

    postCreate = async (req: Request): Promise<unknown> => {
        const payload = req.body as CreateFilesPayload;

        validate(FilesValidator.CreateFilesPayload, payload);

        payload.userSession = getForceUserSession(req);

        const result = await this.service.create(payload);

        return result;
    };

    getDetail = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        const result = await this.service.getDetail(payload);

        return result;
    };

    getPutPresignedUrl = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        const result = await this.service.getPutPresignedUrl(payload);

        return result;
    };

    patchUploaded = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        await this.service.updateUploaded(payload);

        return "success";
    };

    getFileUrl = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        const result = await this.service.getFileUrl(payload);

        return result;
    };

    getPostUrl = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        const result = await this.service.getPostPresingedUrl(payload);

        return result;
    };

    finishUpload = async (req: Request): Promise<unknown> => {
        const payload = getDetailOption(req);

        await this.service.combineLargeFile(payload);

        return "success";
    };
}
