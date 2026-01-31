import { AppRepositoryMap } from "../../contract/repository.contract";
import {
    AccountsService,
    AppServiceMap,
    AuthService,
    CategoriesService,
    FilesService,
    InvesmentsService,
    ReceivablesService,
    TransactionsService,
} from "../../contract/service.contract";
import { BaseService } from "./base.service";
import { Accounts } from "./finance/accounts.service";
import { Categories } from "./finance/categories.service";
import { Invesments } from "./finance/invesments.service";
import { Receivables } from "./finance/receivables.service";
import { Transactions } from "./finance/transactions.service";
import { Auth } from "./general/auth.service";
import { Files } from "./general/files.service";

export class Service implements AppServiceMap {
    readonly auth: AuthService = new Auth();
    readonly files: FilesService = new Files();
    readonly accounts: AccountsService = new Accounts();
    readonly transactions: TransactionsService = new Transactions();
    readonly receivables: ReceivablesService = new Receivables();
    readonly categories: CategoriesService = new Categories();
    readonly invesments: InvesmentsService = new Invesments();

    init(repository: AppRepositoryMap): void {
        Object.entries(this).forEach(([k, r]): void => {
            if (r instanceof BaseService) {
                r.init(repository);
                console.log(`initiate service ${k}`);
            }
        });
    }
}
