import {
    AccountsRepository,
    AppRepositoryMap,
    CategoriesRepository,
    FilesRepository,
    InvesmentsRepository,
    NotificationRepository,
    ReceivablesRepository,
    TokenRepository,
    TransactionsRepository,
    UsersRepository,
} from "../../contract/repository.contract";
import { AppDataSource } from "../../module/datasource.module";
import { BaseRepository } from "./base.repository";
import { SequelizeAccountsRepository } from "./finance/accounts.repository";
import { SequelizeCategoriesRepository } from "./finance/categories.repository";
import { SequelizeInvesmentsRepository } from "./finance/invesments.repository";
import { SequelizeReceivablesRepository } from "./finance/receivables.repository";
import { SequelizeTransactionsRepository } from "./finance/transactions.repository";
import { SequelizeFilesRepository } from "./general/files.repository";
import { Notification } from "./general/notification.repository";
import { RedisTokenRepository } from "./general/token.repository";
import { SequelizeUsersRepository } from "./general/users.repository";

export class Repository implements AppRepositoryMap {
    readonly users: UsersRepository = new SequelizeUsersRepository();
    readonly token: TokenRepository = new RedisTokenRepository();
    readonly files: FilesRepository = new SequelizeFilesRepository();
    readonly notification: NotificationRepository = new Notification();

    readonly accounts: AccountsRepository = new SequelizeAccountsRepository();
    readonly transactions: TransactionsRepository = new SequelizeTransactionsRepository();
    readonly invesments: InvesmentsRepository = new SequelizeInvesmentsRepository();
    readonly categories: CategoriesRepository = new SequelizeCategoriesRepository();
    readonly receivables: ReceivablesRepository = new SequelizeReceivablesRepository();

    init(datasource: AppDataSource): void {
        Object.entries(this).forEach(([k, r]): void => {
            if (r instanceof BaseRepository) {
                r.init(datasource);
                console.log(`initiate repository ${k}`);
            }
        });
    }
}
