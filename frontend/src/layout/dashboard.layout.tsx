import { useAppContext } from "@/hooks/app.hooks";
import { useAuth } from "@/hooks/auth.hooks";
import {
    ArrowRightLeft,
    HandCoins,
    LayoutDashboard,
    LogOut,
    Menu,
    PiggyBank,
    Tags,
    User,
    Wallet,
    X,
} from "lucide-react";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

export function Component() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const [controller] = useAppContext();
    const { themeType } = controller;
    const authData = useAuth();

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    // MENU DENGAN BAHASA INDONESIA
    const MENU_ITEMS = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Rekening", path: "/dashboard/accounts", icon: Wallet },
        { name: "Transaksi", path: "/dashboard/transactions", icon: ArrowRightLeft },
        { name: "Kategori", path: "/dashboard/categories", icon: Tags },
        { name: "Investasi", path: "/dashboard/investments", icon: PiggyBank },
        { name: "Piutang", path: "/dashboard/receivables", icon: HandCoins },
    ];

    return (
        <div
            className={`flex min-h-screen transition-colors duration-300 ${
                themeType === "dark" ? "bg-gray-900" : "bg-light-white-hover"
            }`}
        >
            <aside
                className={`fixed z-40 h-screen w-64 border-r transition-transform duration-300 ease-in-out ${
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                } border-light-gray bg-light-white md:translate-x-0 dark:border-dark-gray dark:bg-dark-white`}
            >
                {/* Logo Section */}
                <div className="flex h-16 items-center justify-center border-b border-light-gray px-6 dark:border-dark-gray">
                    <img src="/logo.png" alt="FinaNote Logo" className="h-10 w-auto object-contain drop-shadow-sm" />
                    <span className="ml-3 text-xl font-bold text-light-primary-blue dark:text-dark-primary-blue">
                        FinaNote
                    </span>
                </div>

                {/* Navigation Links */}
                <nav className="mt-6 space-y-1 px-4">
                    {MENU_ITEMS.map((item) => {
                        const Icon = item.icon;

                        // LOGIC ACTIVE STATE
                        // 1. Jika menu adalah "Dashboard" utama (/dashboard), harus match persis.
                        // 2. Jika menu lain (misal /dashboard/accounts), gunakan startsWith agar sub-halaman tetap aktif.
                        const isActive =
                            item.path === "/dashboard"
                                ? location.pathname === "/dashboard"
                                : location.pathname.startsWith(item.path);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`group flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                    isActive
                                        ? "bg-light-primary-blue/10 text-light-primary-blue dark:bg-dark-primary-blue/20 dark:text-dark-primary-blue"
                                        : "text-light-gray-hover hover:bg-light-gray/50 hover:text-light-black dark:text-dark-gray-hover dark:hover:bg-dark-white-hover dark:hover:text-dark-black"
                                } `}
                            >
                                <Icon
                                    className={`mr-3 h-5 w-5 ${
                                        isActive
                                            ? "text-light-primary-blue dark:text-dark-primary-blue"
                                            : "text-gray-400 group-hover:text-gray-500"
                                    }`}
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-0 w-full border-t border-light-gray p-4 dark:border-dark-gray">
                    <Link
                        to={"/logout"}
                        className="flex w-full items-center rounded-lg px-4 py-3 text-sm font-medium text-light-danger transition-colors hover:bg-light-danger/10 dark:text-dark-danger dark:hover:bg-dark-danger/10"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Keluar
                    </Link>
                </div>
            </aside>

            <div className="flex flex-1 flex-col md:ml-64">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-light-gray bg-light-white/80 px-6 backdrop-blur-md dark:border-dark-gray dark:bg-dark-white/80">
                    <div className="flex items-center">
                        <button
                            onClick={toggleSidebar}
                            className="mr-4 rounded-lg p-1 text-light-gray-hover hover:bg-light-gray md:hidden dark:text-dark-gray-hover dark:hover:bg-dark-gray"
                        >
                            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* User Profile */}
                        <div className="flex items-center gap-3">
                            <div className="text-right md:block">
                                <p className="text-sm font-semibold text-light-black dark:text-dark-black">
                                    Halo, {authData.username}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-light-primary-blue/20 text-light-primary-blue dark:bg-dark-primary-blue/20 dark:text-dark-primary-blue">
                                <User size={20} />
                            </div>
                        </div>
                    </div>
                </header>

                {/* --- PAGE CONTENT INJECTION --- */}
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setIsSidebarOpen(false)} />
            )}
        </div>
    );
}
