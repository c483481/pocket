import { baseValidator } from "../base.validator";

export class InvestmentsValidator {
    static Create = baseValidator.compile({
        name: "string|empty:false|required|min:3|max:100",
        accountXid: "xid",
        amount: "number|required|min:1",
        startDate: "number|required",
        maturityDate: "number|optional",
        $$strict: true,
    });

    static Update = baseValidator.compile({
        xid: "xid",
        currentAmount: "number|required|min:0",
        maturityDate: "number|optional",
        version: "number|required|min:1",
        $$strict: true,
    });

    static Clear = baseValidator.compile({
        accountXid: "xid",
        $$strict: true,
    });
}
