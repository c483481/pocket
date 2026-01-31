export function formUnixEpoch(epoch: number): Date {
    return new Date(epoch * 1000);
}

export function toUnixEpoch(d: Date | string): number {
    if (typeof d === "string") {
        d = new Date(d);
    }
    return Math.round(d.getTime() / 1000);
}

export function since(t: Date | number): string {
    if (t instanceof Date) {
        t = toUnixEpoch(t);
    }

    let secs = toUnixEpoch(new Date()) - t;

    let mins = Math.floor(secs / 60);

    let hours = Math.floor(mins / 60);

    const days = Math.floor(hours / 24);

    let result = "";

    if (days > 0) {
        result += `${days}d `;
        hours = hours % 24;
    }

    if (hours > 0) {
        result += `${hours}h `;
        mins = mins % 60;
    }

    if (mins > 0) {
        result += `${mins}m `;
        secs = secs % 60;
    }

    result += `${secs}s`;

    return result;
}

export function getEpochOneYearAgo(): number {
    const nowDate = new Date();
    const oneYearAgo = new Date(nowDate);

    const year = oneYearAgo.getFullYear() - 1;
    const month = nowDate.getMonth();
    const day = nowDate.getDate();

    if (month === 1 && day === 29 && !isLeapYear(year)) {
        oneYearAgo.setDate(28);
    }

    oneYearAgo.setFullYear(year);

    return oneYearAgo.getTime();
}

export function isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getEpoch30DaysAgo(): number {
    const today = new Date();
    today.setDate(today.getDate() - 30);
    return toUnixEpoch(today);
}

export function differenceInYears(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date1.getTime() - date2.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365.25));
}

export function stringToDate(str: string): Date {
    const [day, month, year] = str.split("-");
    return new Date(Number(year), Number(month) - 1, Number(day));
}

export function getStartAndEndDateForToday(): [Date, Date] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);
    return [today, end];
}

export const ONE_DAY_IN_SECONDS = 24 * 60 * 60;

export const ONE_HOUR_IN_SECOND = 60 * 60;

export const ONE_MINUTE_IN_SECOND = 60;

export const ONE_SECOND_IN_SECOND = 1;
