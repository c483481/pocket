import { DateTime } from "luxon";

export const formatEpoch = (seconds: number | null | undefined, format: string, timezone?: string) => {
    if (!seconds) {
        return "";
    }
    if (timezone) {
        return DateTime.fromSeconds(seconds).setLocale("in").setZone(timezone).toFormat(format);
    }
    return DateTime.fromSeconds(seconds).setLocale("in").toFormat(format);
};

export const fromEpoch = (seconds: number): Date => {
    return DateTime.fromSeconds(seconds).toJSDate();
};

export const toEpoch = (date: Date | string | DateTime | null | undefined) => {
    if (!date) {
        return 0;
    }

    if (date instanceof DateTime) {
        return date.toUTC().toSeconds();
    }

    const dateObj = typeof date === "string" ? new Date(date) : date;

    return DateTime.fromJSDate(dateObj).toUTC().toSeconds();
};

export function calculateYearsFromEpoch(epochSeconds: number, target?: number): number {
    const fromDate = DateTime.fromSeconds(epochSeconds);

    const now = target ? DateTime.fromSeconds(target) : DateTime.now();

    const yearsElapsed = now.diff(fromDate, "years").years;

    return Math.floor(yearsElapsed);
}

export function calculateAgeFromEpoch(
    epochSeconds: number,
    target?: number
): { years: number; months: number; days: number } {
    const fromDate = DateTime.fromSeconds(epochSeconds);
    const toDate = target ? DateTime.fromSeconds(target) : DateTime.now();

    const diff = toDate.diff(fromDate, ["years", "months", "days"]).toObject();

    return {
        years: Math.floor(diff.years ?? 0),
        months: Math.floor(diff.months ?? 0),
        days: Math.floor(diff.days ?? 0),
    };
}
