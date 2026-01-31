import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { CommonColumn } from "../../../constants/sequelize";
import { ModifiedBy } from "../../../module/dto.module";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface UsersAttribute extends BaseSequelizeAttribute {
    name: string;
    email: string | null;
    username: string;
    password: string;
}

export type UsersCreationAttribute = Optional<UsersAttribute, optionalSequelize>;

export class Users extends Model<UsersAttribute, UsersCreationAttribute> implements UsersAttribute {
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    name!: string;
    email!: string | null;
    username!: string;
    password!: string;

    static initModels(sequelize: Sequelize): typeof Users {
        return Users.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                deletedAt,
                createdAt,
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                email: {
                    type: DataTypes.STRING(255),
                    allowNull: true,
                },
                username: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                },
                password: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "users",
                timestamps: false,
            }
        );
    }
}
