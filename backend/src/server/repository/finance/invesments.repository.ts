import { Order, WhereOptions } from "sequelize";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { BaseRepository } from "../base.repository";
import { Invesments, InvesmentsAttribute, InvesmentsCreationAttribute } from "../../models/sql/invesments.model"; // Sesuaikan path import model

export class SequelizeInvesmentsRepository extends BaseRepository {
    private invesments!: typeof Invesments;

    init(datasource: AppDataSource): void {
        this.invesments = datasource.sqlModel.Invesments;
    }

    insert = async (payload: InvesmentsCreationAttribute): Promise<InvesmentsAttribute> => {
        return this.invesments.create(payload);
    };

    findList = async (payload: List_Payload): Promise<FindResult<InvesmentsAttribute>> => {
        const { sortBy, showAll } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<InvesmentsAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        return this.invesments.findAndCountAll({
            where,
            offset,
            limit,
            order,
        });
    };

    findById = async (id: number): Promise<InvesmentsAttribute | null> => {
        return this.invesments.findOne({
            where: { id },
        });
    };

    findByXid = async (xid: string): Promise<InvesmentsAttribute | null> => {
        return this.invesments.findOne({
            where: { xid },
        });
    };

    update = async (id: number, payload: Partial<InvesmentsAttribute>, version: number): Promise<number> => {
        const result = await this.invesments.update(payload, {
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
