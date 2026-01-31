import { getRedirectTo } from "@/utils/session-page";
import { useRouteError, isRouteErrorResponse, Link, useNavigate } from "react-router-dom";

export function Component(): JSX.Element {
    const error = useRouteError();
    const navigate = useNavigate();

    const getErrorContent = () => {
        if (isRouteErrorResponse(error) || error instanceof Response) {
            return {
                status: error.status,
                title: error.statusText || "Something's Wrong",
                message: "We can't seem to find the page you're looking for.",
            };
        }
        return {
            status: "500",
            title: "Internal Server Error",
            message: "Our servers are having trouble processing your request.",
        };
    };

    const { status, title, message } = getErrorContent();

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-light-white transition-colors duration-300 dark:bg-dark-white">
            {/* --- BACKGROUND DECORATIONS --- */}

            {/* Blob 1: Biru (Kiri Atas) */}
            <div className="animate-float absolute left-[-5%] top-[-5%] h-80 w-80 rounded-full bg-light-primary-blue/5 blur-3xl dark:bg-dark-primary-blue/10"></div>

            {/* Blob 2: Kuning (Kanan Bawah) */}
            <div className="animate-float animation-delay-2000 absolute bottom-[-5%] right-[-5%] h-64 w-64 rounded-full bg-light-primary-green/10 blur-3xl dark:bg-dark-primary-green/10"></div>

            {/* --- CONTENT --- */}
            <div className="relative z-10 mx-auto max-w-screen-xl px-4 py-8 text-center lg:px-6">
                {/* Animated Status Number & Icon */}
                <div className="relative mb-6 flex items-center justify-center">
                    {/* Watermark Status Number (Background) */}
                    <h1 className="select-none text-9xl font-extrabold tracking-tighter text-light-primary-blue/10 transition-colors duration-300 lg:text-[10rem] xl:text-[12rem] dark:text-dark-primary-blue/10">
                        {status}
                    </h1>
                </div>

                {/* Error Details */}
                <div className="relative z-20 mx-auto max-w-lg">
                    <h2 className="mb-4 text-3xl font-extrabold text-light-black dark:text-dark-black">{title}</h2>
                    <p className="mb-8 text-lg font-medium text-dark-gray dark:text-light-gray">{message}</p>

                    {/* Action Buttons */}
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        {/* Primary Button: Go Home */}
                        <Link
                            to="/"
                            className="inline-flex transform items-center justify-center rounded-lg bg-light-primary-blue px-6 py-3 text-sm font-bold text-light-white shadow-lg shadow-light-primary-blue/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-light-primary-blue-hover hover:shadow-xl dark:bg-dark-primary-blue dark:text-dark-black dark:hover:bg-dark-primary-blue-hover"
                        >
                            <i className="ri-home-4-line mr-2 text-lg"></i>
                            Halaman Utama
                        </Link>

                        {/* Secondary Button: Back */}
                        <button
                            onClick={() => navigate(getRedirectTo())}
                            className="inline-flex transform items-center justify-center rounded-lg border border-light-gray bg-white px-6 py-3 text-sm font-bold text-dark-gray transition-all duration-200 hover:-translate-y-0.5 hover:bg-light-white-hover hover:text-light-black dark:border-dark-gray dark:bg-transparent dark:text-light-gray dark:hover:bg-dark-white-hover dark:hover:text-dark-black"
                        >
                            <i className="ri-arrow-left-line mr-2 text-lg"></i>
                            Kembali
                        </button>
                    </div>
                </div>

                {/* Fun Element / System Note */}
                <div className="mt-12 select-none opacity-80 transition-opacity hover:opacity-100">
                    <div className="inline-flex items-center gap-3 rounded-full bg-light-primary-green/10 px-5 py-2 dark:bg-dark-primary-green/10">
                        <i className="ri-tools-fill animate-bounce text-xl text-light-primary-green dark:text-dark-primary-green"></i>
                        <span className="text-sm font-medium text-dark-gray dark:text-light-gray">
                            "Jangan khawatir, tim kami sedang memperbaikinya!"
                        </span>
                    </div>
                </div>
            </div>
        </main>
    );
}
