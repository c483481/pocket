import { DataTypes, Model, Sequelize } from "sequelize";
import { BaseSequelizeAttribute, optionalSequelize } from "./common.model";
import { ModifiedBy } from "../../../module/dto.module";
import { CommonColumn } from "../../../constants/sequelize";
import { TransactionType } from "../../../constants/transaction";
import { AccountsAttribute } from "./accounts.model";

const { id, xid, version, createdBy, modifiedBy, updatedAt, createdAt, deletedAt } = CommonColumn;

export interface TransactionsAttribute extends BaseSequelizeAttribute {
    accountId: number;
    amount: number;
    type: TransactionType;
    category: string;
    description: string | null;
    Account?: AccountsAttribute;
}

export type TransactionsCreationAttribute = Omit<TransactionsAttribute, optionalSequelize>;

export class Transactions
    extends Model<TransactionsAttribute, TransactionsCreationAttribute>
    implements TransactionsAttribute
{
    id!: number;
    xid!: string;
    version!: number;
    createdBy!: ModifiedBy;
    modifiedBy!: ModifiedBy;
    updatedAt!: Date;
    deletedAt!: Date | null;
    createdAt!: Date;

    accountId!: number;
    amount!: number;
    type!: TransactionType;
    category!: string;
    description!: string | null;

    static initModels(sequelize: Sequelize): typeof Transactions {
        return Transactions.init(
            {
                id,
                xid,
                version,
                createdBy,
                modifiedBy,
                updatedAt,
                createdAt,
                deletedAt,
                accountId: {
                    type: DataTypes.BIGINT,
                    allowNull: false,
                    references: {
                        model: "accounts",
                        key: "id",
                    },
                },
                amount: {
                    type: DataTypes.DECIMAL(15, 3),
                    allowNull: false,
                },
                category: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                type: {
                    type: DataTypes.STRING(10),
                    allowNull: false,
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
            },
            {
                sequelize,
                schema: "public",
                tableName: "transactions",
                timestamps: false,
            }
        );
    }
}
