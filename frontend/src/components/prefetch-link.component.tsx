import { router } from "@/routers";
import { useCallback } from "react";
import { Link, LinkProps, matchRoutes } from "react-router-dom";

export default function PrefetchingLink({
    to,
    children,
    ...props
}: { to: string; children: React.ReactNode } & LinkProps): JSX.Element {
    const prefetch = useCallback(async () => {
        const matches = matchRoutes(router, to);
        if (matches && matches.length > 0) {
            const route = matches[matches.length - 1].route;
            if (route.lazy) {
                const module = (await route.lazy()) as { preload?: () => Promise<void> };
                if (module && module.preload && typeof module.preload === "function") {
                    await module.preload();
                }
            }
        }
    }, [to]);

    return (
        <Link to={to} onMouseEnter={prefetch} onFocus={prefetch} {...props}>
            {children}
        </Link>
    );
}
