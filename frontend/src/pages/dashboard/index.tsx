import { Navigate } from "react-router-dom";

export function Component(): JSX.Element {
    return <Navigate to={"/dashboard"} />;
}
