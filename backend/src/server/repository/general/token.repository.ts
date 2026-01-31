import { RedisClientType } from "@redis/client";
import { TokenRepository } from "../../../contract/repository.contract";
import { AppDataSource } from "../../../module/datasource.module";
import { ONE_MINUTE_IN_SECOND } from "../../../utils/date.utils";
import { BaseRepository } from "../base.repository";

export class RedisTokenRepository extends BaseRepository implements TokenRepository {
    private redis!: RedisClientType;
    private readonly tokenPrefix = "token:";

    init(datasource: AppDataSource): void {
        this.redis = datasource.redis;
    }

    save = async (token: string, userId: number): Promise<void> => {
        await this.redis.set(this.tokenPrefix + token, userId, {
            EX: ONE_MINUTE_IN_SECOND * 30,
        });
    };

    get = async (token: string): Promise<number | null> => {
        const userId = await this.redis.get(this.tokenPrefix + token);

        return userId ? Number(userId) : null;
    };

    delete = async (token: string): Promise<void> => {
        await this.redis.del(this.tokenPrefix + token);
    };
}
