import { useQuery } from "@tanstack/react-query";
import {
    AlertCircle,
    ArrowDownRight,
    ArrowUpRight,
    Loader2,
    MoreHorizontal,
    PiggyBank,
    TrendingDown,
    TrendingUp,
    Wallet,
} from "lucide-react";
import { DateTime } from "luxon";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Cell, Legend, Pie, PieChart, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

// API IMPORTS
import { getListAccountsApi } from "@/service/api/finance/accounts.api";
import { getListInvestmentsApi } from "@/service/api/finance/investments.api";
import { getListReceivablesApi } from "@/service/api/finance/receivables.api";
import { getListTransactionsApi } from "@/service/api/finance/transactions.api";
import { formatEpoch, toEpoch } from "@/utils/time";

// --- UTILS ---
const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

// --- COMPONENTS ---

const StatCard = ({ title, amount, icon: Icon, type, subText }: any) => {
    const isPositive = type === "success";
    const isNegative = type === "danger";

    return (
        <div className="relative overflow-hidden rounded-2xl border border-light-gray bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md dark:border-dark-gray dark:bg-dark-white">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <h3 className="mt-2 text-2xl font-bold text-light-black dark:text-dark-black">
                        {formatRupiah(amount)}
                    </h3>
                </div>
                <div
                    className={`rounded-xl p-3 ${
                        isPositive
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30"
                            : isNegative
                              ? "bg-red-100 text-red-600 dark:bg-red-900/30"
                              : "bg-blue-100 text-blue-600 dark:bg-blue-900/30"
                    }`}
                >
                    <Icon size={24} />
                </div>
            </div>
            {subText && (
                <div className="mt-4 flex hidden items-center text-xs">
                    <span
                        className={`flex items-center font-medium ${isPositive ? "text-emerald-600" : isNegative ? "text-red-500" : "text-gray-500"}`}
                    >
                        {isPositive ? (
                            <ArrowUpRight size={14} className="mr-1" />
                        ) : (
                            <ArrowDownRight size={14} className="mr-1" />
                        )}
                        {subText}
                    </span>
                    <span className="ml-2 text-gray-400">vs bulan lalu</span>
                </div>
            )}
        </div>
    );
};

export function Component() {
    // --- 1. FETCH DATA (PARALLEL) ---
    const { data: accountsData, isLoading: loadAcc } = useQuery({
        queryKey: ["accounts"],
        queryFn: () => getListAccountsApi({ showAll: true }),
    });

    const { data: trxData, isLoading: loadTrx } = useQuery({
        queryKey: ["transactions"],
        queryFn: () => getListTransactionsApi({ sortBy: "createdAt-desc", showAll: true }),
    });

    const { data: invData, isLoading: loadInv } = useQuery({
        queryKey: ["investments"],
        queryFn: () => getListInvestmentsApi({ showAll: true }),
    });

    const { data: recvData, isLoading: loadRecv } = useQuery({
        queryKey: ["receivables"],
        queryFn: () => getListReceivablesApi({ showAll: true }),
    });

    const isLoading = loadAcc || loadTrx || loadInv || loadRecv;

    // --- 2. AGGREGATE DATA (CALCULATIONS) ---
    const summary = useMemo(() => {
        if (isLoading) return null;

        const accounts = accountsData?.items || [];
        const transactions = trxData?.items || [];
        const investments = invData?.items || [];
        const receivables = recvData?.items || [];

        // A. Total Wealth (Liquid + Invested)
        const totalCash = accounts.reduce((acc, curr) => acc + Number(curr.balance), 0);
        const totalInvested = investments
            .filter((i) => i.isActive)
            .reduce((acc, curr) => acc + Number(curr.currentAmount), 0);
        const totalReceivables = receivables
            .filter((r) => !r.isPaid)
            .reduce((acc, curr) => acc + Number(curr.amount), 0);

        // B. Monthly Cashflow (Start of Month to Now)
        const startOfMonth = DateTime.now().startOf("month");
        const monthlyTrx = transactions.filter((t) => t.createdAt >= toEpoch(startOfMonth));

        const incomeMonth = monthlyTrx
            .filter((t) => t.type === "IN")
            .reduce((acc, curr) => acc + Number(curr.amount), 0);
        const expenseMonth = monthlyTrx
            .filter((t) => t.type === "OUT")
            .reduce((acc, curr) => acc + Number(curr.amount), 0);

        // C. Category Breakdown (Expense Only)
        const categoryMap: Record<string, number> = {};
        monthlyTrx
            .filter((t) => t.type === "OUT")
            .forEach((t) => {
                categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
            });
        const pieData = Object.keys(categoryMap).map((key) => ({ name: key, value: categoryMap[key] }));

        // D. Overdue Receivables
        const overdueReceivables = receivables.filter((r) => !r.isPaid && toEpoch(new Date()) > r.dueDate);

        return {
            totalWealth: totalCash + totalInvested,
            totalCash,
            totalInvested,
            totalReceivables,
            incomeMonth,
            expenseMonth,
            pieData,
            recentTrx: transactions.slice(0, 5),
            overdueReceivables,
        };
    }, [accountsData, trxData, invData, recvData, isLoading]);

    if (isLoading || !summary) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-light-primary-blue" />
            </div>
        );
    }

    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* --- HEADER --- */}
            <div>
                <h1 className="text-2xl font-bold text-light-black dark:text-dark-black">Dashboard</h1>
                <p className="text-light-gray-hover dark:text-dark-gray-hover">
                    Ringkasan kondisi finansial Anda per {DateTime.now().setLocale("id").toFormat("dd MMMM yyyy")}.
                </p>
            </div>

            {/* --- TOP METRICS CARDS --- */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Kekayaan Bersih"
                    amount={summary.totalWealth}
                    icon={Wallet}
                    type="primary"
                    subText="Termasuk Aset & Investasi"
                />
                <StatCard
                    title="Pemasukan (Bulan Ini)"
                    amount={summary.incomeMonth}
                    icon={TrendingUp}
                    type="success"
                    subText="Cashflow Masuk"
                />
                <StatCard
                    title="Pengeluaran (Bulan Ini)"
                    amount={summary.expenseMonth}
                    icon={TrendingDown}
                    type="danger"
                    subText="Cashflow Keluar"
                />
                <StatCard
                    title="Total Investasi Aktif"
                    amount={summary.totalInvested}
                    icon={PiggyBank}
                    type="warning"
                    subText="Nilai Aset Terkini"
                />
            </div>

            {/* --- MIDDLE SECTION: CHARTS & ALERTS --- */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* 1. EXPENSE BREAKDOWN (Chart) */}
                <div className="rounded-2xl border border-light-gray bg-white p-6 shadow-sm lg:col-span-2 dark:border-dark-gray dark:bg-dark-white">
                    <div className="mb-6 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-light-black dark:text-dark-black">
                            Pengeluaran per Kategori
                        </h3>
                        <span className="rounded-lg bg-light-gray/20 px-3 py-1 text-xs font-semibold dark:bg-dark-gray/20">
                            Bulan Ini
                        </span>
                    </div>

                    <div className="h-[300px] w-full">
                        {summary.pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={summary.pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {summary.pieData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        formatter={(value: number) => formatRupiah(value)}
                                        contentStyle={{
                                            borderRadius: "12px",
                                            border: "none",
                                            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                                        }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center text-gray-400">
                                <PieChart className="mb-2 h-10 w-10 opacity-20" />
                                <p>Belum ada data pengeluaran bulan ini</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. ALERTS & SUMMARY (Right Column) */}
                <div className="space-y-6">
                    {/* Piutang Jatuh Tempo */}
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-6 dark:border-red-900/30 dark:bg-red-900/10">
                        <div className="mb-4 flex items-center gap-2 text-red-600 dark:text-red-400">
                            <AlertCircle size={20} />
                            <h3 className="font-bold">Perhatian</h3>
                        </div>
                        {summary.overdueReceivables.length > 0 ? (
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    Ada <span className="font-bold">{summary.overdueReceivables.length} piutang</span>{" "}
                                    yang sudah jatuh tempo.
                                </p>
                                <div className="custom-scrollbar max-h-40 space-y-2 overflow-y-auto pr-2">
                                    {summary.overdueReceivables.map((rec) => (
                                        <div
                                            key={rec.xid}
                                            className="flex justify-between rounded-lg bg-white p-3 text-sm shadow-sm dark:bg-dark-white"
                                        >
                                            <span className="font-medium text-gray-700 dark:text-gray-200">
                                                {rec.borrowerName}
                                            </span>
                                            <span className="font-bold text-red-500">{formatRupiah(rec.amount)}</span>
                                        </div>
                                    ))}
                                </div>
                                <Link
                                    to="/dashboard/receivables"
                                    className="block w-full rounded-xl bg-red-600 py-2 text-center text-sm font-bold text-white hover:bg-red-700"
                                >
                                    Lihat Piutang
                                </Link>
                            </div>
                        ) : (
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Tidak ada piutang jatuh tempo. Semua aman!
                            </div>
                        )}
                    </div>

                    {/* Quick Stats Investment */}
                    <div className="rounded-2xl border border-light-gray bg-white p-6 shadow-sm dark:border-dark-gray dark:bg-dark-white">
                        <h3 className="mb-4 font-bold text-light-black dark:text-dark-black">Portofolio</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between border-b border-dashed border-gray-200 pb-2 dark:border-gray-700">
                                <span className="text-sm text-gray-500">Uang Tunai (Cash)</span>
                                <span className="font-semibold text-light-black dark:text-dark-black">
                                    {formatRupiah(summary.totalCash)}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-dashed border-gray-200 pb-2 dark:border-gray-700">
                                <span className="text-sm text-gray-500">Investasi</span>
                                <span className="font-semibold text-blue-600">
                                    {formatRupiah(summary.totalInvested)}
                                </span>
                            </div>
                            <div className="flex justify-between pb-2">
                                <span className="text-sm text-gray-500">Piutang (Tertunda)</span>
                                <span className="font-semibold text-orange-500">
                                    {formatRupiah(summary.totalReceivables)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- BOTTOM: RECENT TRANSACTIONS --- */}
            <div className="rounded-2xl border border-light-gray bg-white p-6 shadow-sm dark:border-dark-gray dark:bg-dark-white">
                <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-light-black dark:text-dark-black">Transaksi Terakhir</h3>
                    <Link
                        to="/dashboard/transactions"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-light-primary-blue dark:hover:bg-dark-white-hover"
                    >
                        <MoreHorizontal size={20} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500 dark:bg-dark-white-hover dark:text-gray-400">
                            <tr>
                                <th className="rounded-l-lg px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 font-medium">Deskripsi</th>
                                <th className="rounded-r-lg px-4 py-3 text-right font-medium">Jumlah</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {summary.recentTrx.map((trx) => (
                                <tr key={trx.xid} className="group hover:bg-gray-50 dark:hover:bg-dark-white-hover">
                                    <td className="px-4 py-3 text-gray-500">
                                        {formatEpoch(trx.createdAt, "dd MMM, HH:mm")}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                            {trx.category}
                                        </span>
                                    </td>
                                    <td className="max-w-[200px] truncate px-4 py-3 font-medium text-light-black dark:text-dark-black">
                                        {trx.description || "-"}
                                    </td>
                                    <td
                                        className={`px-4 py-3 text-right font-bold ${
                                            trx.type === "IN" ? "text-emerald-600" : "text-red-500"
                                        }`}
                                    >
                                        {trx.type === "IN" ? "+" : "-"}
                                        {formatRupiah(Number(trx.amount))}
                                    </td>
                                </tr>
                            ))}
                            {summary.recentTrx.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-gray-400">
                                        Belum ada transaksi
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
