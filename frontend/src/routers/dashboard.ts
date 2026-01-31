import { RouteObject } from "react-router-dom";

export const dashboardRoutes: RouteObject[] = [
    {
        path: "/dashboard",
        lazy: () => import("@/pages/dashboard/dashboard"),
    },
    {
        path: "/dashboard/categories",
        lazy: () => import("@/pages/dashboard/categories"),
    },
    {
        path: "/dashboard/accounts",
        lazy: () => import("@/pages/dashboard/accounts"),
    },
    {
        path: "/dashboard/investments",
        lazy: () => import("@/pages/dashboard/investments"),
    },
    {
        path: "/dashboard/receivables",
        lazy: () => import("@/pages/dashboard/receivables"),
    },
    {
        path: "/dashboard/transactions",
        lazy: () => import("@/pages/dashboard/transactions"),
    },
];
