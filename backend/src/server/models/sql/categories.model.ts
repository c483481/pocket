import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";
import { TransactionType } from "../../../constants/transaction";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface CategoriesAttribute extends BaseSequelizeAttribute {
    name: string;
    type: TransactionType;
}

export type CategoriesCreationAttribute = Omit<CategoriesAttribute, optionalSequelize>;

export class Categories extends Model<CategoriesAttribute, CategoriesCreationAttribute> implements CategoriesAttribute {
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    name!: string;
    type!: TransactionType;

    static initModels(sequelize: Sequelize): typeof Categories {
        return Categories.init(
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
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                type: {
                    type: DataTypes.STRING(10),
                    allowNull: false,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "categories",
                timestamps: false,
            }
        );
    }
}
