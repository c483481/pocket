import { ChangeEvent } from "react";

export const handleInputDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");

    if (value.length > 2) value = value.slice(0, 2) + "-" + value.slice(2);
    if (value.length > 5) value = value.slice(0, 5) + "-" + value.slice(5, 9);

    e.target.value = value;
};

export const handleInputMustUpperCase = (e: ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.toUpperCase();
};

export const handleInputNumber = (e: ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replace(/\D/g, "");
};

export const handleInputCurreny = (e: ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace(/[^0-9]/g, "");
    if (inputValue === "") {
        e.target.value = "";
        return;
    }

    const parsedValue = parseInt(inputValue, 10);

    if (!isNaN(parsedValue)) {
        e.target.value = parsedValue.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        });
    } else {
        e.target.value = "";
    }
};

export const handleInputNumberFloat = (e: ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty input
    if (inputValue === "") {
        return;
    }

    // Allow a single decimal point or digits
    if (/^-?\d*\.?\d*$/.test(inputValue)) {
        // Valid input, do nothing
        return;
    }

    // If invalid, try to extract a valid number
    const parsed = parseFloat(inputValue);
    if (!isNaN(parsed)) {
        e.target.value = parsed.toString();
    } else {
        // If cannot parse at all, clear or restore to previous valid value
        e.target.value = "";
    }
};

export const handleInputPhoneNumber = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    e.target.value = value.slice(0, 15);
};

export const handleInputTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    // Hapus semua karakter non-digit dan batasi maksimal 6 digit (2 untuk jam, 2 untuk menit, 2 untuk detik)
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);

    let hourPart = digits.slice(0, 2);
    let minutePart = digits.slice(2, 4);
    let secondPart = digits.slice(4, 6);

    if (hourPart.length === 2) {
        let hourNum = parseInt(hourPart, 10);
        if (hourNum > 23) {
            hourNum = 23;
        }
        hourPart = hourNum.toString().padStart(2, "0");
    }

    if (minutePart.length === 2) {
        let minuteNum = parseInt(minutePart, 10);
        if (minuteNum > 59) {
            minuteNum = 59;
        }
        minutePart = minuteNum.toString().padStart(2, "0");
    }

    if (secondPart.length === 2) {
        let secondNum = parseInt(secondPart, 10);
        if (secondNum > 59) {
            secondNum = 59;
        }
        secondPart = secondNum.toString().padStart(2, "0");
    }

    let formattedValue = hourPart;
    if (digits.length > 2) {
        formattedValue += ":" + minutePart;
    }
    if (digits.length > 4) {
        formattedValue += ":" + secondPart;
    }

    e.target.value = formattedValue;
};
