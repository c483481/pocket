import { AccountsRepository, AppRepositoryMap } from "../../../contract/repository.contract";
import { GetDetail_Payload, ListResult, List_Payload } from "../../../module/dto.module";
import { errorResponses } from "../../../response";
import { checkValue, composeList, composeResult, createData, updateData } from "../../../utils/helper.utils";
import { AccountsResult, CreateAccountsPayload, UpdateAccountsPayload } from "../../dto/finance/accounts.dto";
import { AccountsAttribute, AccountsCreationAttribute } from "../../models/sql/accounts.model";
import { BaseService } from "../base.service";

export class Accounts extends BaseService {
    private accountsRepo!: AccountsRepository;

    init(repository: AppRepositoryMap): void {
        this.accountsRepo = repository.accounts;
    }

    create = async (payload: CreateAccountsPayload): Promise<AccountsResult> => {
        const { name, accountNumber, balance, userSession } = payload;

        const createdValues = createData<AccountsCreationAttribute>(
            {
                name,
                accountNumber: accountNumber || null,
                balance,
            },
            { userSession }
        );

        const result = await this.accountsRepo.insert(createdValues);

        return composeAccounts(result);
    };

    update = async (payload: UpdateAccountsPayload): Promise<AccountsResult> => {
        const { xid, userSession, name, accountNumber, balance, version } = payload;

        const result = await this.accountsRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        const updatedValues = updateData<AccountsAttribute>(
            result,
            {
                name,
                accountNumber: accountNumber || null,
                balance,
            },
            { userSession }
        );

        const count = await this.accountsRepo.update(result.id, updatedValues, version);

        if (!count) {
            throw errorResponses.getError("E_VER_1");
        }

        Object.assign(result, updatedValues);

        return composeAccounts(result);
    };

    getList = async (payload: List_Payload): Promise<ListResult<AccountsResult>> => {
        const result = await this.accountsRepo.findList(payload);

        const items = composeList(result.rows, composeAccounts);

        return {
            items,
            count: result.count,
        };
    };

    getDetail = async (payload: GetDetail_Payload): Promise<AccountsResult> => {
        const { xid } = payload;

        const result = await this.accountsRepo.findByXid(xid);

        if (!checkValue(result)) {
            throw new Error("Not Found");
        }

        return composeAccounts(result);
    };
}

export function composeAccounts(row: AccountsAttribute): AccountsResult {
    return composeResult(row, {
        name: row.name,
        accountNumber: row.accountNumber,
        balance: Number(row.balance), // Konversi ke number karena DECIMAL seringkali dikembalikan sebagai string
    });
}
