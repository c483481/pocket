export function findUnionAttribute(arr1: string[], arr2: string[]): string[] {
    const set = new Set(arr1);
    return arr2.filter((item) => set.has(item));
}
