import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface AccountsAttribute extends BaseSequelizeAttribute {
    name: string;
    accountNumber: string | null;
    balance: number;
}

export type AccountsCreationAttribute = Omit<AccountsAttribute, optionalSequelize>;

export class Accounts extends Model<AccountsAttribute, AccountsCreationAttribute> implements AccountsAttribute {
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    name!: string;
    accountNumber!: string | null;
    balance!: number;

    static initModels(sequelize: Sequelize): typeof Accounts {
        return Accounts.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                createdAt,
                deletedAt,
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                accountNumber: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                balance: {
                    type: DataTypes.DECIMAL(15, 3),
                    allowNull: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "accounts",
                timestamps: false,
            }
        );
    }
}
