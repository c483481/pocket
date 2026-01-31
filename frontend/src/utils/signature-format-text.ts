import { RS_LOCATION, RS_NAME } from "@/constants/env";
import { formatEpoch } from "./time";

function getDateFormat(date: Date | string | number): string {
    if (typeof date === "string") {
        return date;
    }
    if (typeof date === "number") {
        return formatEpoch(date, "yyyy-MM-dd");
    }
    return date.toLocaleString();
}

export function getSignatureFormatText(name: string, createdAt: Date | string | number): string {
    return `Dikeluarkan di ${RS_NAME}, Kabupaten/Kota ${RS_LOCATION}. Ditandatangani secara elektronik oleh ${name} ${getDateFormat(createdAt)}`;
}
