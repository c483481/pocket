import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Building2, CreditCard, Loader2, Plus, Search, Wallet, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

// Import API & DTO
import { handleCopy } from "@/constants/copy-to-clipboard";
import { getError } from "@/service/api/common.api";
import { getListAccountsApi, postCreateAccountsApi } from "@/service/api/finance/accounts.api"; // Sesuaikan path
import { toastError, toastSuccess } from "@/utils/toast";

// --- UTILS ---
const formatRupiah = (number: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(number);
};

// --- COMPONENTS ---

// 1. Loading Skeleton
const AccountSkeleton = () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700/50"></div>
        ))}
    </div>
);

// 2. Main Page Component
export function Component() {
    const queryClient = useQueryClient();

    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        accountNumber: "",
        balance: "", // String dulu biar gampang handle input, nanti convert ke number
    });

    // --- EFFECT: Body Scroll Lock ---
    useEffect(() => {
        if (isFormModalOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isFormModalOpen]);

    // --- QUERIES ---
    const {
        data: listResult,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["accounts"],
        queryFn: () => getListAccountsApi({ sortBy: "createdAt-desc", showAll: true }),
    });

    const accounts = listResult?.items || [];

    // Hitung Total Aset
    const totalAssets = useMemo(() => {
        return accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
    }, [accounts]);

    // --- MUTATIONS ---
    const createMutation = useMutation({
        mutationFn: postCreateAccountsApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["accounts"] });
            toastSuccess("Rekening berhasil ditambahkan");
            closeFormModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    // --- HANDLERS ---
    const filteredAccounts = useMemo(() => {
        return accounts.filter(
            (acc) =>
                acc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (acc.accountNumber && acc.accountNumber.includes(searchTerm))
        );
    }, [accounts, searchTerm]);

    const openCreateModal = () => {
        setFormData({ name: "", accountNumber: "", balance: "" });
        setIsFormModalOpen(true);
    };

    const closeFormModal = () => {
        setIsFormModalOpen(false);
        setTimeout(() => {
            setFormData({ name: "", accountNumber: "", balance: "" });
        }, 300);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.balance) return;

        createMutation.mutate({
            name: formData.name,
            accountNumber: formData.accountNumber || null,
            balance: Number(formData.balance.replace(/\./g, "")), // Hapus format rupiah jika ada
        });
    };

    // --- RENDER ---
    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* HEADER SECTION */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-light-black dark:text-dark-black">Rekening & Dompet</h2>
                    <p className="text-sm text-light-gray-hover dark:text-dark-gray-hover">
                        Kelola saldo dan sumber dana Anda
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center justify-center rounded-xl bg-light-primary-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 active:scale-95 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Tambah Akun
                </button>
            </div>

            {/* TOTAL ASSETS CARD */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-light-primary-blue to-light-primary-blue-hover p-6 text-white shadow-xl dark:from-dark-primary-blue dark:to-dark-primary-blue-hover">
                <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-1 text-sm font-medium text-white/80">Total Aset</p>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{formatRupiah(totalAssets)}</h1>
                    </div>
                    <div className="rounded-lg bg-white/20 px-3 py-1.5 backdrop-blur-sm">
                        <p className="text-xs font-semibold text-white">{accounts.length} Akun Aktif</p>
                    </div>
                </div>
                {/* Background Decoration */}
                <Wallet className="absolute -bottom-6 -right-6 h-40 w-40 text-white/10" />
                <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
            </div>

            {/* SEARCH */}
            <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-light-gray-hover dark:text-dark-gray-hover" />
                <input
                    type="text"
                    placeholder="Cari nama akun atau nomor rekening..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-light-gray bg-white py-2.5 pl-10 pr-4 text-sm text-light-black shadow-sm outline-none transition-all focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white dark:text-dark-black dark:focus:border-dark-primary-blue"
                />
            </div>

            {/* ACCOUNTS GRID */}
            {isLoading ? (
                <AccountSkeleton />
            ) : isError ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-danger/50 bg-light-danger/5 p-8 text-center">
                    <AlertTriangle className="mb-2 h-10 w-10 text-light-danger" />
                    <p className="font-semibold text-light-danger">Gagal memuat data rekening</p>
                    <button onClick={() => window.location.reload()} className="mt-2 text-sm underline">
                        Coba lagi
                    </button>
                </div>
            ) : filteredAccounts.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-gray bg-light-white p-8 text-center dark:border-dark-gray dark:bg-dark-white">
                    <p className="text-lg font-medium text-light-gray-hover dark:text-dark-gray-hover">
                        Belum ada rekening
                    </p>
                    <p className="text-sm text-gray-400">Tambahkan akun bank atau dompet tunai Anda.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredAccounts.map((account) => (
                        <div
                            key={account.xid}
                            onClick={() =>
                                handleCopy(
                                    `${account.name}\n${account.accountNumber ? account.accountNumber : "Cash/Tunai"}`
                                )
                            }
                            className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-light-gray bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-light-primary-blue/30 hover:shadow-lg dark:border-dark-gray dark:bg-dark-white dark:hover:border-dark-primary-blue/30"
                        >
                            <div className="mb-4 flex items-start justify-between">
                                <div
                                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                                        account.accountNumber
                                            ? "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
                                            : "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                                    }`}
                                >
                                    {account.accountNumber ? <Building2 size={24} /> : <Wallet size={24} />}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-bold text-light-black dark:text-dark-black">
                                    {account.name}
                                </h3>
                                <p className="text-sm font-medium text-light-gray-hover dark:text-dark-gray-hover">
                                    {account.accountNumber ? account.accountNumber : "Cash / Tunai"}
                                </p>
                            </div>

                            <div className="mt-6 border-t border-dashed border-light-gray pt-4 dark:border-dark-gray">
                                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Saldo Saat Ini
                                </p>
                                <p className="text-xl font-bold text-light-primary-blue dark:text-dark-primary-blue">
                                    {formatRupiah(Number(account.balance))}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* --- CREATE MODAL (ANIMATED) --- */}
            <div
                className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity duration-300 ${
                    isFormModalOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
                }`}
                onClick={closeFormModal}
            >
                <div
                    className={`relative w-full max-w-md transform rounded-2xl bg-white p-6 shadow-2xl transition-all duration-300 dark:border dark:border-dark-gray dark:bg-dark-white ${
                        isFormModalOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="mb-6 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-light-black dark:text-dark-black">
                            Tambah Rekening Baru
                        </h3>
                        <button
                            onClick={closeFormModal}
                            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-white-hover"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-5">
                        {/* Nama Akun */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                Nama Akun / Dompet <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Wallet className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Contoh: BCA Utama, Dompet Saku"
                                    className="w-full rounded-xl border border-light-gray bg-light-white py-3 pl-10 pr-4 text-light-black outline-none focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:focus:border-dark-primary-blue"
                                />
                            </div>
                        </div>

                        {/* Nomor Rekening */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                Nomor Rekening <span className="text-xs font-normal text-gray-500">(Opsional)</span>
                            </label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                    placeholder="1234567890"
                                    className="w-full rounded-xl border border-light-gray bg-light-white py-3 pl-10 pr-4 text-light-black outline-none focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:focus:border-dark-primary-blue"
                                />
                            </div>
                        </div>

                        {/* Saldo Awal */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                Saldo Awal <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">
                                    Rp
                                </span>
                                <input
                                    type="text" // Ubah ke Text agar bisa ada titik
                                    required
                                    value={formData.balance}
                                    onChange={(e) => {
                                        // 1. Hapus karakter selain angka
                                        const rawValue = e.target.value.replace(/[^0-9]/g, "");

                                        // 2. Jika kosong, biarkan kosong
                                        if (rawValue === "") {
                                            setFormData({ ...formData, balance: "" });
                                            return;
                                        }

                                        // 3. Format angka dengan separator ribuan (id-ID)
                                        const formatted = new Intl.NumberFormat("id-ID").format(Number(rawValue));

                                        // 4. Update state
                                        setFormData({ ...formData, balance: formatted });
                                    }}
                                    placeholder="0"
                                    className="w-full rounded-xl border border-light-gray bg-light-white py-3 pl-10 pr-4 text-light-black outline-none focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:focus:border-dark-primary-blue"
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-400">Masukkan saldo saat ini. Contoh: 1.000.000</p>
                        </div>

                        <button
                            type="submit"
                            disabled={createMutation.isPending}
                            className="mt-4 flex w-full items-center justify-center rounded-xl bg-light-primary-blue py-3.5 font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-xl active:scale-95 disabled:opacity-70 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                        >
                            {createMutation.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                            Simpan Rekening
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
