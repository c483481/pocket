export function formatRmNumber(rm: number = 0): string {
    const str = rm.toString();

    const paddedStr = str.padStart(10, "0");

    const parts = [
        paddedStr.slice(0, 2),
        paddedStr.slice(2, 4),
        paddedStr.slice(4, 6),
        paddedStr.slice(6, 8),
        paddedStr.slice(8, 10),
    ];

    return parts.join("-");
}
