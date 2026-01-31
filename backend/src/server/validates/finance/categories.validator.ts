import { baseValidator } from "../base.validator";

export class CategoriesValidator {
    static Create = baseValidator.compile({
        name: { type: "string", empty: false, min: 3, max: 100 },
        type: { type: "enum", values: ["IN", "OUT"], empty: false },
        $$strict: true,
    });

    static Update = baseValidator.compile({
        xid: "xid",
        name: { type: "string", empty: false, min: 3, max: 100 },
        type: { type: "enum", values: ["IN", "OUT"], empty: false },
        version: { type: "number", min: 1 },
        $$strict: true,
    });
}
