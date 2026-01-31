import { Order, WhereOptions } from "sequelize";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { BaseRepository } from "../base.repository";
import { Accounts, AccountsAttribute, AccountsCreationAttribute } from "../../models/sql/accounts.model";

export class SequelizeAccountsRepository extends BaseRepository {
    private accounts!: typeof Accounts;

    init(datasource: AppDataSource): void {
        this.accounts = datasource.sqlModel.Accounts;
    }

    insert = async (payload: AccountsCreationAttribute): Promise<AccountsAttribute> => {
        return this.accounts.create(payload);
    };

    findList = async (payload: List_Payload): Promise<FindResult<AccountsAttribute>> => {
        const { sortBy, showAll } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<AccountsAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        return this.accounts.findAndCountAll({
            where,
            offset,
            limit,
            order,
        });
    };

    findById = async (id: number, join: string[] = []): Promise<AccountsAttribute | null> => {
        return this.accounts.findOne({
            where: { id },
        });
    };

    findByXid = async (xid: string, join: string[] = []): Promise<AccountsAttribute | null> => {
        return this.accounts.findOne({
            where: { xid },
        });
    };

    update = async (id: number, payload: Partial<AccountsAttribute>, version: number): Promise<number> => {
        const result = await this.accounts.update(payload, {
            where: {
                id,
                version,
            },
        });

        return result[0];
    };

    private parseSortBy = (sortBy: string): { order: Order } => {
        let order: Order;
        switch (sortBy) {
            case "createdAt-asc": {
                order = [["createdAt", "ASC"]];
                break;
            }
            case "createdAt-desc": {
                order = [["createdAt", "DESC"]];
                break;
            }
            case "updatedAt-asc": {
                order = [["updatedAt", "ASC"]];
                break;
            }
            case "updatedAt-desc": {
                order = [["updatedAt", "DESC"]];
                break;
            }
            default: {
                order = [["createdAt", "DESC"]];
            }
        }

        return { order };
    };
}
