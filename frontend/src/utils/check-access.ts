export function checkAccess(access: Map<string, Set<string>>, attribute: string, value?: string): boolean {
    // Check access sets in priority order: wildcard (*) first, then specific attribute
    const accessSets = [access.get("*"), access.get(attribute)];

    // Return true if any matching access set is found
    return accessSets.some((accessSet) => {
        if (!accessSet) return false;

        // If no specific value to check, having access to attribute is enough
        if (!value) return true;

        // Check if there's a wildcard value or the specific value exists
        return accessSet.has("*") || accessSet.has(value);
    });
}

export function hasWildCard(access: Map<string, Set<string>>, attribute: string): boolean {
    const accessSets = [access.get("*"), access.get(attribute)];
    return accessSets.some((accessSet) => accessSet?.has("*"));
}
