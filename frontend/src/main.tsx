import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import "@/css/tailwind.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider } from "./contexts/app.context";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "remixicon/fonts/remixicon.css";
import { StorageProvider } from "./contexts/storage.context";
import { getStorage, StorageUtils } from "./utils/storage";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 15,
            refetchOnWindowFocus: false,
            retry: false,
        },
    },
});

const storage: StorageUtils = getStorage();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <AppProvider>
                <StorageProvider storage={storage}>
                    <ToastContainer />
                    <App />
                </StorageProvider>
            </AppProvider>
        </QueryClientProvider>
    </StrictMode>
);
