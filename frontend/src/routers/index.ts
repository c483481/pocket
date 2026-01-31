import { RouteObject } from "react-router-dom";
import { dashboardRoutes } from "./dashboard";
const contentRoute: RouteObject[] = [
    {
        index: true,
        path: "/",
        lazy: () => import("@/pages/dashboard/index"),
    },
    {
        path: "/dashboard",
        lazy: () => import("@/layout/dashboard.layout"),
        children: dashboardRoutes,
    },
    {
        path: "/template",
        lazy: () => import("@/pages/pdf-template/index"),
    },
];

export const router: RouteObject[] = [
    {
        path: "/",
        lazy: () => import("@/layout/auth.layout"),
        children: contentRoute,
    },
    {
        path: "/login",
        lazy: () => import("@/pages/auth/login.page"),
        loader: () => import("@/service/loader/auth.loader").then((loader) => loader.CheckAuth()),
    },
    {
        path: "/oauth/callback",
        lazy: () => import("@/pages/auth/callback.page"),
        loader: () => import("@/service/loader/auth.loader").then((loader) => loader.CheckAuth()),
    },
    {
        path: "/logout",
        lazy: () => import("@/pages/auth/logout.page"),
    },
];

router.push({
    path: "/forbidden",
    lazy: () => import("@/pages/default-pages/forbidden"),
});

router.push({
    path: "/not-found",
    lazy: () => import("@/pages/default-pages/not-found"),
});

router.push({
    path: "/error",
    lazy: () => import("@/pages/default-pages/error"),
});

router.push({
    path: "*",
    lazy: () => import("@/pages/default-pages/not-found"),
});
