import { TRANSACTION_TYPE, TransactionType } from "../../../constants/transaction";
import {
    AccountsRepository,
    AppRepositoryMap,
    CategoriesRepository,
    TransactionsRepository,
} from "../../../contract/repository.contract";
import { GetDetail_Payload, List_Payload, ListResult } from "../../../module/dto.module";
import { errorResponses } from "../../../response";
import { checkValue, composeList, composeResult, createData } from "../../../utils/helper.utils";
import { CreateTransactionsPayload, TransactionsResult } from "../../dto/finance/transactions.dto";
import { TransactionsAttribute, TransactionsCreationAttribute } from "../../models/sql/transactions.model";
import { BaseService } from "../base.service";
import { composeAccounts } from "./accounts.service";

export class Transactions extends BaseService {
    private categoryRepo!: CategoriesRepository;
    private accountRepo!: AccountsRepository;
    private transactionsRepo!: TransactionsRepository;

    init(repository: AppRepositoryMap): void {
        this.categoryRepo = repository.categories;
        this.accountRepo = repository.accounts;
        this.transactionsRepo = repository.transactions;
    }

    create = async (payload: CreateTransactionsPayload): Promise<TransactionsResult> => {
        const { categoryXid, accountXid, description, amount, userSession } = payload;

        const [category, account] = await Promise.all([
            this.categoryRepo.findByXid(categoryXid),
            this.accountRepo.findByXid(accountXid),
        ]);

        if (!checkValue(category) || !checkValue(account)) {
            throw new Error("Not Found");
        }

        const currentBalance = Number(account.balance);

        const balance = this.getBalance(currentBalance, amount, category.type);

        if (balance < 0) {
            throw errorResponses.getError("E_REQ_5");
        }

        const createdValues = createData<TransactionsCreationAttribute>(
            {
                accountId: account.id,
                category: category.name,
                type: category.type,
                amount,
                description,
            },
            { userSession }
        );

        const [result] = await Promise.all([
            this.transactionsRepo.insert(createdValues),
            this.accountRepo.update(account.id, { balance }, account.version),
        ]);

        return composeTransactions(result);
    };

    getList = async (payload: List_Payload): Promise<ListResult<TransactionsResult>> => {
        const result = await this.transactionsRepo.findList(payload);

        const items = composeList(result.rows, composeTransactions);

        return {
            items,
            count: result.count,
        };
    };

    getDetail = async (payload: GetDetail_Payload): Promise<TransactionsResult> => {
        const { xid } = payload;

        const result = await this.transactionsRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        return composeTransactions(result);
    };

    private getBalance = (currentBalance: number, amount: number, type: TransactionType): number => {
        if (type === TRANSACTION_TYPE.IN) {
            return currentBalance + amount;
        }

        return currentBalance - amount;
    };
}

export function composeTransactions(row: TransactionsAttribute): TransactionsResult {
    return composeResult(row, {
        amount: Number(row.amount),
        type: row.type,
        description: row.description,
        category: row.category,
        account: row.Account ? composeAccounts(row.Account) : undefined,
    });
}
