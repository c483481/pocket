import { Order, WhereOptions } from "sequelize";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { BaseRepository } from "../base.repository";
import { Receivables, ReceivablesAttribute, ReceivablesCreationAttribute } from "../../models/sql/receivables.model"; // Sesuaikan path import model

export class SequelizeReceivablesRepository extends BaseRepository {
    private receivables!: typeof Receivables;

    init(datasource: AppDataSource): void {
        this.receivables = datasource.sqlModel.Receivables;
    }

    insert = async (payload: ReceivablesCreationAttribute): Promise<ReceivablesAttribute> => {
        return this.receivables.create(payload);
    };

    findList = async (payload: List_Payload): Promise<FindResult<ReceivablesAttribute>> => {
        const { sortBy, showAll } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<ReceivablesAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        return this.receivables.findAndCountAll({
            where,
            offset,
            limit,
            order,
        });
    };

    findById = async (id: number): Promise<ReceivablesAttribute | null> => {
        return this.receivables.findOne({
            where: { id },
        });
    };

    findByXid = async (xid: string): Promise<ReceivablesAttribute | null> => {
        return this.receivables.findOne({
            where: { xid },
        });
    };

    update = async (id: number, payload: Partial<ReceivablesAttribute>, version: number): Promise<number> => {
        const result = await this.receivables.update(payload, {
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
