import { baseValidator } from "../base.validator";

export class ReceivablesValidator {
    static Create = baseValidator.compile({
        accountXid: "xid",
        borrowerName: "string|empty:false|required|min:3|max:100",
        contactNumber: "string|optional|max:20",
        amount: "number|required|min:1",
        dueDate: "number|required",
        paidAmount: "number|optional|min:0",
        $$strict: true,
    });

    static Update = baseValidator.compile({
        xid: "xid",
        contactNumber: "string|optional|max:20",
        paidAmount: "number|required|min:0",
        dueDate: "number|required",
        version: "number|required|min:1",
        $$strict: true,
    });

    static Clear = baseValidator.compile({
        accountXid: "xid",
        $$strict: true,
    });
}
