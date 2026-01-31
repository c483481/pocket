import { createContext, Dispatch, MutableRefObject, useContext } from "react";

export type ThemeType = "light" | "dark";

export type ServerStatusType = "Excellent" | "Good" | "Normal" | "Poor" | "Critical";

export interface AppContextType {
    themeType: ThemeType;
    fingerprint: string;
    openSidebar: boolean;
    expandSidebar: boolean;
    serverStatus: ServerStatusType;
    isActive: MutableRefObject<boolean>;
}

export type AppActionType =
    | { type: "THEME_TYPE"; value: ThemeType }
    | { type: "OPEN_SIDENAV"; value: boolean }
    | { type: "EXPAND_SIDENAV"; value: boolean }
    | { type: "SERVER_STATUS"; value: ServerStatusType };

export type ContextType = [AppContextType, Dispatch<AppActionType>] | null;

export const AppContext = createContext<ContextType | null>(null);

type DispatchFunction = (action: AppActionType) => void;

export const setOpenSidenav = (dispatch: DispatchFunction, value: boolean) => dispatch({ type: "OPEN_SIDENAV", value });

export const setThemeType = (dispatch: DispatchFunction, value: ThemeType) => dispatch({ type: "THEME_TYPE", value });
export const setExpandSidenav = (dispatch: DispatchFunction, value: boolean) =>
    dispatch({ type: "EXPAND_SIDENAV", value });
export const setServerStatus = (dispatch: DispatchFunction, value: ServerStatusType) =>
    dispatch({ type: "SERVER_STATUS", value });

export function reducer(state: AppContextType, action: AppActionType): AppContextType {
    switch (action.type) {
        case "THEME_TYPE":
            return { ...state, themeType: action.value };
        case "OPEN_SIDENAV":
            return { ...state, openSidebar: action.value };
        case "EXPAND_SIDENAV":
            return { ...state, expandSidebar: action.value };
        case "SERVER_STATUS":
            return { ...state, serverStatus: action.value };
        default:
            throw new Error("Invalid action type");
    }
}

export function useAppContext() {
    const context = useContext(AppContext);

    if (!context) {
        throw new Error("useAppContext must be used within an AppProvider");
    }

    return context;
}
