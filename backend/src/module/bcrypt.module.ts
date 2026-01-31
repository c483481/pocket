import { hash, compare } from "bcrypt";
import { DEFAULT_PASSWORD } from "../constants/password";
class BcryptModule {
    private defaultPassword!: string;

    constructor() {
        this.hash(DEFAULT_PASSWORD).then((item) => {
            console.log("initiate default password");
            this.defaultPassword = item;
        });
    }
    hash = async (str: string): Promise<string> => {
        return await hash(str, 10);
    };

    compare = async (pass: string, hash: string): Promise<boolean> => {
        return await compare(pass, hash);
    };

    getDefaultPassword = (): string => {
        return this.defaultPassword;
    };
}

export const bcryptModule = new BcryptModule();
