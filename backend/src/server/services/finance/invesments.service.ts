import { TRANSACTION_TYPE } from "../../../constants/transaction";
import {
    AccountsRepository,
    AppRepositoryMap,
    InvesmentsRepository,
    TransactionsRepository,
} from "../../../contract/repository.contract";
import { GetDetail_Payload, List_Payload, ListResult } from "../../../module/dto.module";
import { errorResponses } from "../../../response";
import { formUnixEpoch, toUnixEpoch } from "../../../utils/date.utils";
import { checkValue, composeList, composeResult, createData, updateData } from "../../../utils/helper.utils";
import { CreateInvesmentsPayload, InvesmentsResult, UpdateInvesmentsPayload } from "../../dto/finance/invesments.dto";
import { AccountsAttribute } from "../../models/sql/accounts.model";
import { InvesmentsAttribute, InvesmentsCreationAttribute } from "../../models/sql/invesments.model";
import { TransactionsCreationAttribute } from "../../models/sql/transactions.model";
import { BaseService } from "../base.service";

export class Invesments extends BaseService {
    private accountRepo!: AccountsRepository;
    private transactionsRepo!: TransactionsRepository;
    private invesmentsRepo!: InvesmentsRepository;

    init(repository: AppRepositoryMap): void {
        this.invesmentsRepo = repository.invesments;
        this.transactionsRepo = repository.transactions;
        this.accountRepo = repository.accounts;
    }

    create = async (payload: CreateInvesmentsPayload): Promise<InvesmentsResult> => {
        const { accountXid, amount, maturityDate, userSession, startDate, name } = payload;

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
                category: "Invesment",
                type: TRANSACTION_TYPE.OUT,
                amount,
                description: `Invesment to ${name}`,
            },
            { userSession }
        );

        const createdValues = createData<InvesmentsCreationAttribute>(
            {
                name,
                amount,
                maturityDate: maturityDate ? formUnixEpoch(maturityDate) : null,
                startDate: formUnixEpoch(startDate),
                isActive: true,
                currentAmount: amount,
            },
            { userSession }
        );

        const [invesment] = await Promise.all([
            this.invesmentsRepo.insert(createdValues),
            this.transactionsRepo.insert(createTransactionsValues),
            this.accountRepo.update(account.id, { balance }, account.version),
        ]);

        return composeInvesments(invesment);
    };

    update = async (payload: UpdateInvesmentsPayload): Promise<InvesmentsResult> => {
        const { xid, version, maturityDate, userSession, currentAmount } = payload;

        const result = await this.invesmentsRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        if (!result.isActive) {
            throw errorResponses.getError("E_REQ_4");
        }

        const updatedValues = updateData<InvesmentsAttribute>(
            result,
            { currentAmount, maturityDate: maturityDate ? formUnixEpoch(maturityDate) : null },
            { userSession }
        );

        const count = await this.invesmentsRepo.update(result.id, updatedValues, version);

        if (!count) {
            throw errorResponses.getError("E_VER_1");
        }

        Object.assign(result, updatedValues);

        return composeInvesments(result);
    };

    getList = async (payload: List_Payload): Promise<ListResult<InvesmentsResult>> => {
        const result = await this.invesmentsRepo.findList(payload);

        const items = composeList(result.rows, composeInvesments);

        return {
            items,
            count: result.count,
        };
    };

    getDetail = async (payload: GetDetail_Payload): Promise<InvesmentsResult> => {
        const { xid } = payload;

        const result = await this.invesmentsRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        return composeInvesments(result);
    };

    clearInvesment = async (payload: GetDetail_Payload & { accountXid: string }): Promise<void> => {
        const { xid, userSession, accountXid } = payload;

        // 1. Ambil Data Investasi
        const invesment = await this.invesmentsRepo.findByXid(xid);

        if (!checkValue(invesment)) {
            throw new Error("Investment Not Found");
        }

        if (!invesment.isActive) {
            throw errorResponses.getError("E_REQ_4");
        }

        const account = await this.accountRepo.findByXid(accountXid);

        if (!checkValue(account)) {
            throw new Error("Account Not Found");
        }

        const initialAmount = Number(invesment.amount);
        const finalValue = Number(invesment.currentAmount);
        const currentBalance = Number(account.balance);

        const diff = finalValue - initialAmount;

        const transactionsToCreate: Promise<TransactionsCreationAttribute>[] = [];

        const principalTransaction = createData<TransactionsCreationAttribute>(
            {
                accountId: account.id,
                category: "Investment Return",
                type: TRANSACTION_TYPE.IN,
                amount: initialAmount,
                description: `Return of Principal: ${invesment.name}`,
            },
            { userSession }
        );
        transactionsToCreate.push(this.transactionsRepo.insert(principalTransaction));

        if (diff > 0) {
            const profitTransaction = createData<TransactionsCreationAttribute>(
                {
                    accountId: account.id,
                    category: "Investment Profit",
                    type: TRANSACTION_TYPE.IN,
                    amount: diff,
                    description: `Profit form ${invesment.name}`,
                },
                { userSession }
            );
            transactionsToCreate.push(this.transactionsRepo.insert(profitTransaction));
        } else if (diff < 0) {
            const lossAmount = Math.abs(diff);

            const lossTransaction = createData<TransactionsCreationAttribute>(
                {
                    accountId: account.id,
                    category: "Investment Loss",
                    type: TRANSACTION_TYPE.OUT,
                    amount: lossAmount,
                    description: `Realized Loss from ${invesment.name}`,
                },
                { userSession }
            );
            transactionsToCreate.push(this.transactionsRepo.insert(lossTransaction));
        }

        const newBalance = currentBalance + finalValue;

        const updatedInvesmentData = updateData<InvesmentsAttribute>(invesment, { isActive: false }, { userSession });

        const updatedAccountData = updateData<AccountsAttribute>(account, { balance: newBalance }, { userSession });

        await Promise.all([
            ...transactionsToCreate,
            this.invesmentsRepo.update(invesment.id, updatedInvesmentData, invesment.version),
            this.accountRepo.update(account.id, updatedAccountData, account.version),
        ]);
    };
}

export function composeInvesments(row: InvesmentsAttribute): InvesmentsResult {
    return composeResult(row, {
        name: row.name,
        amount: Number(row.amount),
        currentAmount: Number(row.currentAmount),
        maturityDate: row.maturityDate ? toUnixEpoch(row.maturityDate) : null,
        startDate: toUnixEpoch(row.startDate),
        isActive: row.isActive,
    });
}
