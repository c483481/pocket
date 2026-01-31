export type CallbackFunction<T> = (options: T[]) => void;

export type DebouncedFunction<T> = (inputValue: string, callback: CallbackFunction<T>) => void;

export function debounce<T>(
    func: (inputValue: string, callback: CallbackFunction<T>) => void,
    wait: number
): DebouncedFunction<T> {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    return (inputValue: string, callback: CallbackFunction<T>): void => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
            func(inputValue, callback);
        }, wait);
    };
}
