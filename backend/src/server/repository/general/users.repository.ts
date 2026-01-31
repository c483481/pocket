import { Op, Order, WhereOptions } from "sequelize";
import { UsersRepository } from "../../../contract/repository.contract";
import { AppDataSource } from "../../../module/datasource.module";
import { FindResult, List_Payload } from "../../../module/dto.module";
import { Users, UsersAttribute, UsersCreationAttribute } from "../../models/sql/users.model";
import { BaseRepository } from "../base.repository";

export class SequelizeUsersRepository extends BaseRepository implements UsersRepository {
    private users!: typeof Users;

    init(datasource: AppDataSource): void {
        this.users = datasource.sqlModel.Users;
    }

    insert = async (payload: UsersCreationAttribute): Promise<UsersAttribute> => {
        return this.users.create(payload);
    };

    findByXids = async (xids: Set<string>): Promise<UsersAttribute[]> => {
        return this.users.findAll({
            where: {
                xid: {
                    [Op.in]: [...xids],
                },
            },
        });
    };

    findByXid = async (xid: string): Promise<UsersAttribute | null> => {
        return this.users.findOne({
            where: {
                xid,
            },
        });
    };

    findById = async (id: number): Promise<UsersAttribute | null> => {
        return this.users.findOne({
            where: {
                id,
            },
        });
    };

    findByUsername = async (username: string): Promise<UsersAttribute | null> => {
        return this.users.findOne({
            where: {
                username,
            },
        });
    };

    findByEmail = async (email: string): Promise<UsersAttribute | null> => {
        return this.users.findOne({
            where: {
                email,
            },
        });
    };

    findList = async (payload: List_Payload): Promise<FindResult<UsersAttribute>> => {
        const { sortBy, showAll } = payload;

        let limit: number | undefined = undefined;
        let offset: number | undefined = undefined;

        if (!showAll) {
            limit = payload.limit;
            offset = payload.skip;
        }

        const where: WhereOptions<UsersAttribute> = {
            deletedAt: null,
        };

        const { order } = this.parseSortBy(sortBy);

        return this.users.findAndCountAll({
            where,
            limit,
            offset,
            order,
        });
    };

    update = async (id: number, payload: Partial<UsersAttribute>, version: number): Promise<number> => {
        const result = await this.users.update(payload, {
            where: {
                id,
                version,
            },
        });

        return result[0];
    };

    parseSortBy = (sortBy: string): { order: Order } => {
        // determine sorting option
        let order: Order;
        switch (sortBy) {
            case "name-asc":
                order = [["name", "ASC"]];
                break;
            case "name-desc":
                order = [["name", "DESC"]];
                break;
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
