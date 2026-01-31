import { TYPE_TAX_DISCOUNT, TypeTaxDiscount } from "@/constants/type-tax-discount";

export function calculateTaxDiscount(price: number, type: TypeTaxDiscount, value: number): number {
    if (type === "percentage") {
        return (price * value) / 100;
    } else if (type === "amount") {
        return value;
    }
    return 0;
}

export function calculateSubTotal(
    price: number,
    discount: number,
    tax: number,
    typeDiscount: TypeTaxDiscount,
    typeTax: TypeTaxDiscount,
    quantity: number
): number {
    let total = Number(price) * Number(quantity);

    if (typeDiscount === TYPE_TAX_DISCOUNT.PERCENTAGE) {
        total -= total * (Number(discount) / 100);
    } else if (typeDiscount === TYPE_TAX_DISCOUNT.AMOUNT) {
        total -= Number(discount);
    }

    if (typeTax === TYPE_TAX_DISCOUNT.PERCENTAGE) {
        total += total * (Number(tax) / 100);
    } else if (typeTax === TYPE_TAX_DISCOUNT.AMOUNT) {
        total += Number(tax);
    }

    return total;
}
