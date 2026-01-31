import { TRANSACTION_TYPE } from "../../../constants/transaction";
import {
    AccountsRepository,
    AppRepositoryMap,
    ReceivablesRepository,
    TransactionsRepository,
} from "../../../contract/repository.contract";
import { GetDetail_Payload, List_Payload, ListResult } from "../../../module/dto.module";
import { errorResponses } from "../../../response";
import { formUnixEpoch, toUnixEpoch } from "../../../utils/date.utils";
import { checkValue, composeList, composeResult, createData, updateData } from "../../../utils/helper.utils";
import { InvesmentsResult } from "../../dto/finance/invesments.dto";
import {
    CreateReceivablesPayload,
    ReceivablesResult,
    UpdateReceivablesPayload,
} from "../../dto/finance/receivables.dto";
import { AccountsAttribute } from "../../models/sql/accounts.model";
import { InvesmentsAttribute } from "../../models/sql/invesments.model";
import { ReceivablesAttribute, ReceivablesCreationAttribute } from "../../models/sql/receivables.model";
import { TransactionsCreationAttribute } from "../../models/sql/transactions.model";
import { BaseService } from "../base.service";

export class Receivables extends BaseService {
    private accountRepo!: AccountsRepository;
    private transactionsRepo!: TransactionsRepository;
    private receivablesRepo!: ReceivablesRepository;

    init(repository: AppRepositoryMap): void {
        this.receivablesRepo = repository.receivables;
        this.transactionsRepo = repository.transactions;
        this.accountRepo = repository.accounts;
    }

    create = async (payload: CreateReceivablesPayload): Promise<ReceivablesResult> => {
        const { accountXid, amount, borrowerName, contactNumber, userSession, dueDate, paidAmount } = payload;

        const account = await this.accountRepo.findByXid(accountXid);

        if (!checkValue(account)) {
            throw new Error("Not Found");
        }

        const currentBalance = Number(account.balance);

        const balance = currentBalance - amount;

        if (balance < 0) {
            throw errorResponses.getError("E_REQ_5");
        }

        const createTransactionsValues = createData<TransactionsCreationAttribute>(
            {
                accountId: account.id,
                category: "Receivable",
                type: TRANSACTION_TYPE.OUT,
                amount,
                description: `Lending to ${borrowerName}`,
            },
            { userSession }
        );

        const createdValues = createData<ReceivablesCreationAttribute>(
            {
                borrowerName,
                contactNumber,
                dueDate: formUnixEpoch(dueDate),
                amount,
                paidAmount,
                isPaid: false,
            },
            { userSession }
        );

        const [receivable] = await Promise.all([
            this.receivablesRepo.insert(createdValues),
            this.transactionsRepo.insert(createTransactionsValues),
            this.accountRepo.update(account.id, { balance }, account.version),
        ]);

        return composeReceivables(receivable);
    };

    update = async (payload: UpdateReceivablesPayload): Promise<ReceivablesResult> => {
        const { xid, version, userSession, contactNumber, paidAmount, dueDate } = payload;

        const result = await this.receivablesRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        if (result.isPaid) {
            throw errorResponses.getError("E_REQ_4");
        }

        const updatedValues = updateData<ReceivablesAttribute>(
            result,
            { contactNumber, paidAmount, dueDate: formUnixEpoch(dueDate) },
            { userSession }
        );

        const count = await this.receivablesRepo.update(result.id, updatedValues, version);

        if (!count) {
            throw errorResponses.getError("E_VER_1");
        }

        Object.assign(result, updatedValues);

        return composeReceivables(result);
    };

    getList = async (payload: List_Payload): Promise<ListResult<ReceivablesResult>> => {
        const result = await this.receivablesRepo.findList(payload);

        const items = composeList(result.rows, composeReceivables);

        return {
            items,
            count: result.count,
        };
    };

    getDetail = async (payload: GetDetail_Payload): Promise<ReceivablesResult> => {
        const { xid } = payload;

        const result = await this.receivablesRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        return composeReceivables(result);
    };

    clearReceivable = async (payload: GetDetail_Payload & { accountXid: string }): Promise<void> => {
        const { xid, userSession, accountXid } = payload; // Menggunakan paidAmount

        // 1. Ambil Data Piutang
        const receivable = await this.receivablesRepo.findByXid(xid);

        if (!checkValue(receivable)) {
            throw new Error("Receivable Not Found");
        }

        if (receivable.isPaid) {
            throw errorResponses.getError("E_REQ_4");
        }

        // 2. Ambil Akun Penerima
        const account = await this.accountRepo.findByXid(accountXid);

        if (!checkValue(account)) {
            throw new Error("Account Not Found");
        }

        const initialDebt = Number(receivable.amount);
        const actualReceived = Number(receivable.paidAmount);
        const currentBalance = Number(account.balance);

        const diff = actualReceived - initialDebt;

        const transactionsToCreate: Promise<TransactionsCreationAttribute>[] = [];

        const principalRecovered = diff < 0 ? actualReceived : initialDebt;

        const principalTransaction = createData<TransactionsCreationAttribute>(
            {
                accountId: account.id,
                category: "Receivable Repayment",
                type: TRANSACTION_TYPE.IN, // Uang Masuk
                amount: principalRecovered,
                description: `Repayment from ${receivable.borrowerName}`,
            },
            { userSession }
        );
        transactionsToCreate.push(this.transactionsRepo.insert(principalTransaction));

        if (diff > 0) {
            const profitTransaction = createData<TransactionsCreationAttribute>(
                {
                    accountId: account.id,
                    category: "Receivable Interest",
                    type: TRANSACTION_TYPE.IN,
                    amount: diff,
                    description: `Interest/Profit from ${receivable.borrowerName}`,
                },
                { userSession }
            );
            transactionsToCreate.push(this.transactionsRepo.insert(profitTransaction));
        } else if (diff < 0) {
            const lossAmount = Math.abs(diff);

            const lossTransaction = createData<TransactionsCreationAttribute>(
                {
                    accountId: account.id,
                    category: "Receivable Loss",
                    type: TRANSACTION_TYPE.OUT,
                    amount: lossAmount,
                    description: `Bad Debt/Loss from ${receivable.borrowerName}`,
                },
                { userSession }
            );
            transactionsToCreate.push(this.transactionsRepo.insert(lossTransaction));
        }

        const newBalance = currentBalance + actualReceived;

        const updatedReceivableData = updateData<ReceivablesAttribute>(
            receivable,
            {
                isPaid: true,
            },
            { userSession }
        );

        const updatedAccountData = updateData<AccountsAttribute>(account, { balance: newBalance }, { userSession });

        await Promise.all([
            ...transactionsToCreate,
            this.receivablesRepo.update(receivable.id, updatedReceivableData, receivable.version),
            this.accountRepo.update(account.id, updatedAccountData, account.version),
        ]);
    };
}

export function composeReceivables(row: ReceivablesAttribute): ReceivablesResult {
    return composeResult(row, {
        borrowerName: row.borrowerName,
        contactNumber: row.contactNumber,
        paidAmount: Number(row.paidAmount),
        amount: Number(row.amount),
        dueDate: toUnixEpoch(row.dueDate),
        isPaid: row.isPaid,
    });
}
