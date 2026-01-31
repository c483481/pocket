import FV, { ValidatorConstructorOptions } from "fastest-validator";
import { isValid } from "ulidx";
import { MB } from "../../constants/file";

export class Validator extends FV {
    constructor(opts: ValidatorConstructorOptions = {}) {
        // always enable new useNewCustomCheckerFunction
        opts.useNewCustomCheckerFunction = true;
        super(opts);

        this.alias("version", {
            type: "number",
            min: 1,
        });

        this.alias("num", {
            type: "number",
            min: 0,
            positive: true,
        });

        this.alias("num-null", {
            type: "number",
            min: 1,
            positive: true,
            nullable: true,
        });

        this.alias("str", {
            type: "string",
            min: 1,
            max: 255,
            empty: false,
        });

        this.alias("str-null", {
            type: "string",
            min: 1,
            max: 255,
            nullable: true,
        });

        this.alias("xid-null", {
            type: "string",
            custom: (value: unknown, err: unknown[]): string | null | false => {
                if (value === null) return null;

                if (typeof value !== "string") {
                    err.push("The value must be a string");
                    return false;
                }

                if (!isValid(value)) {
                    err.push("The value must be a valid ULID string");
                    return false;
                }

                return value;
            },
            messages: {
                xid: "The value must be a valid ULID string",
            },
            nullable: true,
        });

        this.alias("xid", {
            type: "string",
            custom: (value: unknown, err: unknown[]): string | false => {
                if (typeof value !== "string") {
                    err.push("The value must be a string");
                    return false;
                }

                if (!isValid(value)) {
                    err.push("The value must be a valid ULID string");
                    return false;
                }

                return value;
            },
            messages: {
                xid: "The value must be a valid ULID string",
            },
        });

        this.alias("arrStr", {
            type: "array",
            custom: (value: unknown, err: unknown[]): string[] | false => {
                if (!Array.isArray(value)) {
                    err.push("Items Must Be Array");
                    return [];
                }

                const len = value.length;

                if (!len) {
                    return [];
                }

                const setLen = new Set(value);

                if (len !== setLen.size) {
                    err.push("Items Must Be Unique");
                    return [];
                }

                const isNotString = value.find((v) => typeof v !== "string");

                if (isNotString) {
                    err.push("Items Must Be String");
                    return [];
                }

                return value;
            },
        });
    }
}

export const baseValidator = new Validator();

export function validFileName(value: unknown, err: unknown[]): string | null {
    if (!value) {
        return null;
    }
    if (typeof value !== "string") {
        err.push("File Name Must A String");
        return null;
    }

    const allowExt = ["jpg", "jpeg", "png", "pdf"];

    const maxImage = 5 * MB;

    const maxPDF = 500 * MB;

    const splitValue = value.split("|");

    if (splitValue.length !== 2) {
        err.push("File Name Must A Contains Size file");
        return null;
    }

    const [fileName, size] = splitValue;

    const numSize = Number(size);

    if (isNaN(numSize)) {
        err.push("Size Is Not Valid");
        return null;
    }

    const splitFileName = fileName.split(".");

    const ext = splitFileName[1];

    if (!ext) {
        err.push("Ext Is Not Valid");
        return null;
    }

    if (!allowExt.includes(ext.toLowerCase())) {
        err.push("Ext Is Not Valid");
        return null;
    }

    if (ext === "pdf" && numSize > maxPDF) {
        err.push("File Too Large");
        return null;
    } else if (ext !== "pdf" && numSize > maxImage) {
        err.push("File Too Large");
        return null;
    }

    return value;
}
