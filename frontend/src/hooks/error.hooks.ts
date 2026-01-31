import { AxiosError } from "axios";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function useErrorHooks(error: Error | null) {
    const navigate = useNavigate();

    useEffect(() => {
        if (!error) {
            return;
        }

        if (error instanceof AxiosError) {
            const status = error.response?.status;
            switch (status) {
                case 404:
                    navigate("/not-found");
                    break;
                case 401:
                    navigate("/login");
                    break;
                case 403:
                    navigate("/forbidden");
                    break;
                default:
                    navigate("/error");
            }
        }
    }, [error, navigate]);
}
