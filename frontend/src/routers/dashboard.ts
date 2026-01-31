import { RouteObject } from "react-router-dom";

export const dashboardRoutes: RouteObject[] = [
    {
        path: "/dashboard",
        lazy: () => import("@/pages/dashboard/dashboard"),
    },
];
