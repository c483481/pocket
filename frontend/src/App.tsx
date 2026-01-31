import { Component as ErrorPage } from "@/pages/default-pages/error";
import { createBrowserRouter, RouteObject, RouterProvider } from "react-router-dom";
import Loading from "./pages/default-pages/loading";
import { router } from "./routers";
import { ALLOW_HOSTNAME } from "./constants/env";
import { NotAllowedHost } from "./pages/default-pages/not-allowed-host";
function App() {
    const enhancedRouter: RouteObject[] = [
        {
            path: "/",
            children: router,
            errorElement: <ErrorPage />,
        },
    ];

    const browser = createBrowserRouter(enhancedRouter);

    if (!ALLOW_HOSTNAME.includes(location.host.split(":")[0])) {
        return <NotAllowedHost />;
    }

    return (
        <>
            <RouterProvider router={browser} fallbackElement={<Loading />} future={{ v7_startTransition: true }} />
        </>
    );
}

export default App;
