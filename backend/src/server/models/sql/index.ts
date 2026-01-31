import { Sequelize } from "sequelize";
import { Files } from "./files.model";
import { Users } from "./users.model";

export interface AppSqlModel {
    Users: typeof Users;
    Files: typeof Files;
}

export function initSqlModels(sequelize: Sequelize): AppSqlModel {
    Users.initModels(sequelize);
    Files.initModels(sequelize);

    return {
        Users,
        Files,
    };
}
