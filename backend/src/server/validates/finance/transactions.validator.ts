import { baseValidator } from "../base.validator";

export class TransactionsValidator {
    static Create = baseValidator.compile({
        accountXid: "xid",
        categoryXid: "xid",
        amount: "number|required|min:1",
        description: "string|optional|max:255",
        $$strict: true,
    });
}
