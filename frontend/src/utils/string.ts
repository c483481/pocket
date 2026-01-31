export function toRupiah(value: number | string): string {
    const number = typeof value === "string" ? parseFloat(value) : value;

    return number.toLocaleString("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
    });
}

export const truncate = (text: string, max = 20) => (text.length > max ? text.slice(0, max) + "..." : text);
