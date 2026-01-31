import { baseValidator } from "../base.validator";

export class AccountsValidator {
    static Create = baseValidator.compile({
        name: "string|empty:false|required|min:3|max:100",
        accountNumber: "string|optional|max:50",
        balance: "number|required|min:0",
        $$strict: true,
    });
}
