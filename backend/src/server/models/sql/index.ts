import { Sequelize } from "sequelize";
import { Files } from "./files.model";
import { Users } from "./users.model";
import { Accounts } from "./accounts.model";
import { Transactions } from "./transactions.model";
import { Receivables } from "./receivables.model";
import { Invesments } from "./invesments.model";
import { Categories } from "./categories.model";

export interface AppSqlModel {
    Users: typeof Users;
    Files: typeof Files;
    Accounts: typeof Accounts;
    Transactions: typeof Transactions;
    Receivables: typeof Receivables;
    Invesments: typeof Invesments;
    Categories: typeof Categories;
}

export function initSqlModels(sequelize: Sequelize): AppSqlModel {
    Users.initModels(sequelize);
    Files.initModels(sequelize);
    Categories.initModels(sequelize);
    Accounts.initModels(sequelize);
    Transactions.initModels(sequelize);
    Receivables.initModels(sequelize);
    Invesments.initModels(sequelize);

    Transactions.belongsTo(Accounts, {
        foreignKey: "accountId",
        as: "Account",
    });

    Accounts.hasMany(Transactions, {
        foreignKey: "accountId",
        as: "Transactions",
    });

    return {
        Users,
        Files,
        Categories,
        Transactions,
        Accounts,
        Receivables,
        Invesments,
    };
}
