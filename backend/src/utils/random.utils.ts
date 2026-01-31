import { randomBytes } from "crypto";

export function secureRandomString(length: number): string {
    const bytes = randomBytes(Math.ceil(length / 2));
    return bytes.toString("hex").slice(0, length);
}

export function secureRandomNumber(length: number): number {
    if (length <= 0) {
        throw new Error("Length harus lebih dari 0");
    }

    let result = "";

    while (result.length < length) {
        const bytes = randomBytes(Math.ceil(length / 2));

        for (const byte of bytes) {
            const digit = byte % 10;
            result += digit.toString();

            if (result.length === length) break;
        }
    }

    return Number(result);
}
