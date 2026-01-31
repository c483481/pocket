import { AppRepositoryMap } from "../../contract/repository.contract";
import { AppServiceMap, AuthService, FilesService } from "../../contract/service.contract";
import { BaseService } from "./base.service";
import { Auth } from "./general/auth.service";
import { Files } from "./general/files.service";

export class Service implements AppServiceMap {
    readonly auth: AuthService = new Auth();
    readonly files: FilesService = new Files();

    init(repository: AppRepositoryMap): void {
        Object.entries(this).forEach(([k, r]): void => {
            if (r instanceof BaseService) {
                r.init(repository);
                console.log(`initiate service ${k}`);
            }
        });
    }
}
