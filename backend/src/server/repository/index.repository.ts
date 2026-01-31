import {
    AppRepositoryMap,
    FilesRepository,
    NotificationRepository,
    TokenRepository,
    UsersRepository,
} from "../../contract/repository.contract";
import { AppDataSource } from "../../module/datasource.module";
import { BaseRepository } from "./base.repository";
import { SequelizeFilesRepository } from "./general/files.repository";
import { Notification } from "./general/notification.repository";
import { RedisTokenRepository } from "./general/token.repository";
import { SequelizeUsersRepository } from "./general/users.repository";

export class Repository implements AppRepositoryMap {
    readonly users: UsersRepository = new SequelizeUsersRepository();
    readonly token: TokenRepository = new RedisTokenRepository();
    readonly files: FilesRepository = new SequelizeFilesRepository();
    readonly notification: NotificationRepository = new Notification();

    init(datasource: AppDataSource): void {
        Object.entries(this).forEach(([k, r]): void => {
            if (r instanceof BaseRepository) {
                r.init(datasource);
                console.log(`initiate repository ${k}`);
            }
        });
    }
}
