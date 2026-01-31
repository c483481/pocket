export const LAST_VISITED_PATH = "lvp";
export const BEFORE_VISITED_PATH = "bvp";
export const REDIRECT_TO = "rt";

export const saveLastVisitedPath = (path: string) => {
    if (["/login", "/not-found", "/forbidden", "/pdf-template"].includes(path)) return;
    if (path.includes("/pdf-template")) return;
    const lastPath = getLastVisitedPath();
    localStorage.setItem(LAST_VISITED_PATH, path);
    if (lastPath !== path) {
        localStorage.setItem(BEFORE_VISITED_PATH, lastPath);
    }
};

export const getLastVisitedPath = (): string => {
    return localStorage.getItem(LAST_VISITED_PATH) || "/dashboard";
};

export const clearLastVisitedPath = () => {
    localStorage.removeItem(LAST_VISITED_PATH);
};

export const getRedirectTo = (): string => {
    return localStorage.getItem(BEFORE_VISITED_PATH) || "/dashboard";
};
