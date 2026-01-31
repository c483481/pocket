import { Includeable, Order, WhereOptions } from "sequelize";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { BaseRepository } from "../base.repository";
import {
    Transactions,
    TransactionsAttribute,
    TransactionsCreationAttribute,
} from "../../models/sql/transactions.model"; // Sesuaikan path import model
import { Accounts } from "../../models/sql/accounts.model";

export class SequelizeTransactionsRepository extends BaseRepository {
    private transactions!: typeof Transactions;

    init(datasource: AppDataSource): void {
        this.transactions = datasource.sqlModel.Transactions;
    }

    insert = async (payload: TransactionsCreationAttribute): Promise<TransactionsAttribute> => {
        return this.transactions.create(payload);
    };

    findList = async (payload: List_Payload): Promise<FindResult<TransactionsAttribute>> => {
        const { sortBy, showAll, join } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<TransactionsAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        const include: Includeable[] = [];

        if (join.includes("account")) {
            include.push({
                as: "Account",
                model: Accounts,
            });
        }

        return this.transactions.findAndCountAll({
            where,
            include,
            offset,
            limit,
            order,
        });
    };

    findById = async (id: number, join: string[] = []): Promise<TransactionsAttribute | null> => {
        return this.transactions.findOne({
            where: { id },
        });
    };

    findByXid = async (xid: string, join: string[] = []): Promise<TransactionsAttribute | null> => {
        return this.transactions.findOne({
            where: { xid },
        });
    };

    update = async (id: number, payload: Partial<TransactionsAttribute>, version: number): Promise<number> => {
        const result = await this.transactions.update(payload, {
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
