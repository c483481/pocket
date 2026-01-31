import { Order, WhereOptions } from "sequelize";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { BaseRepository } from "../base.repository";
import { Categories, CategoriesAttribute, CategoriesCreationAttribute } from "../../models/sql/categories.model";

export class SequelizeCategoriesRepository extends BaseRepository {
    private categories!: typeof Categories;

    init(datasource: AppDataSource): void {
        this.categories = datasource.sqlModel.Categories;
    }

    insert = async (payload: CategoriesCreationAttribute): Promise<CategoriesAttribute> => {
        return this.categories.create(payload);
    };

    findList = async (payload: List_Payload): Promise<FindResult<CategoriesAttribute>> => {
        const { sortBy, showAll } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<CategoriesAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        return this.categories.findAndCountAll({
            where,
            offset,
            limit,
            order,
        });
    };

    findById = async (id: number, join: string[] = []): Promise<CategoriesAttribute | null> => {
        return this.categories.findOne({
            where: { id },
        });
    };

    findByXid = async (xid: string, join: string[] = []): Promise<CategoriesAttribute | null> => {
        return this.categories.findOne({
            where: { xid },
        });
    };

    update = async (id: number, payload: Partial<CategoriesAttribute>, version: number): Promise<number> => {
        const result = await this.categories.update(payload, {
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
                sortBy = "createdAt-desc";
            }
        }
        return { order };
    };
}
