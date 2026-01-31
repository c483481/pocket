import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertTriangle,
    AlignLeft,
    ArrowDownCircle,
    ArrowUpCircle,
    Check,
    ChevronDown,
    Loader2,
    Plus,
    Search,
    Tags,
    Wallet,
    X,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

// API & DTO
import { getError } from "@/service/api/common.api";
import { getListAccountsApi } from "@/service/api/finance/accounts.api";
import { getListCategoriesApi } from "@/service/api/finance/categories.api";
import { getListTransactionsApi, postCreateTransactionsApi } from "@/service/api/finance/transactions.api"; // Sesuaikan path
import { formatEpoch } from "@/utils/time";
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

// --- COMPONENT: SEARCHABLE SELECT ---
// (Component yang sama seperti di halaman Investments/Receivables)
interface Option {
    value: string;
    label: string;
    subLabel?: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label: string;
    icon?: React.ElementType;
    disabled?: boolean;
}

const SearchableSelect = ({
    options,
    value,
    onChange,
    placeholder,
    label,
    icon: Icon,
    disabled,
}: SearchableSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);

    const filteredOptions = options.filter(
        (opt) =>
            opt.label.toLowerCase().includes(search.toLowerCase()) ||
            (opt.subLabel && opt.subLabel.toLowerCase().includes(search.toLowerCase()))
    );

    const selectedOption = options.find((opt) => opt.value === value);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={wrapperRef}>
            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">{label}</label>
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`flex w-full items-center justify-between rounded-xl border bg-white p-3 transition-all dark:bg-dark-white-hover ${
                    isOpen
                        ? "border-light-primary-blue ring-2 ring-light-primary-blue/20 dark:border-dark-primary-blue"
                        : "border-light-gray dark:border-dark-gray"
                } ${disabled ? "cursor-not-allowed bg-gray-50 opacity-60" : "cursor-pointer hover:border-light-primary-blue/50"}`}
            >
                <div className="flex items-center gap-3 overflow-hidden">
                    {Icon && <Icon className="h-5 w-5 text-gray-400" />}
                    <div className="flex flex-col items-start truncate">
                        {selectedOption ? (
                            <>
                                <span className="truncate text-sm font-medium text-light-black dark:text-dark-black">
                                    {selectedOption.label}
                                </span>
                                {selectedOption.subLabel && (
                                    <span className="text-[10px] text-gray-500">{selectedOption.subLabel}</span>
                                )}
                            </>
                        ) : (
                            <span className="text-sm text-gray-400">{placeholder || "Pilih Opsi"}</span>
                        )}
                    </div>
                </div>
                {!disabled && (
                    <ChevronDown
                        className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                )}
            </div>

            {isOpen && !disabled && (
                <div className="animate-in fade-in zoom-in-95 absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-light-gray bg-white shadow-xl duration-100 dark:border-dark-gray dark:bg-dark-white">
                    <div className="border-b border-light-gray p-2 dark:border-dark-gray">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                autoFocus
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari..."
                                className="w-full rounded-lg bg-light-gray/20 py-2 pl-9 pr-3 text-sm outline-none focus:bg-light-gray/40 dark:bg-dark-gray/20 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="custom-scrollbar max-h-60 overflow-y-auto p-1">
                        {filteredOptions.length === 0 ? (
                            <div className="py-4 text-center text-xs text-gray-400">Tidak ditemukan</div>
                        ) : (
                            filteredOptions.map((opt) => (
                                <div
                                    key={opt.value}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                        setSearch("");
                                    }}
                                    className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 transition-colors ${
                                        value === opt.value
                                            ? "bg-light-primary-blue/10 text-light-primary-blue dark:bg-dark-primary-blue/20 dark:text-dark-primary-blue"
                                            : "text-light-black hover:bg-gray-100 dark:text-dark-black dark:hover:bg-dark-gray/20"
                                    }`}
                                >
                                    <div>
                                        <p className="text-sm font-medium">{opt.label}</p>
                                        {opt.subLabel && <p className="text-[10px] opacity-70">{opt.subLabel}</p>}
                                    </div>
                                    {value === opt.value && <Check className="h-4 w-4" />}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- SKELETON ---
const TransactionSkeleton = () => (
    <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
            <div
                key={i}
                className="flex h-20 animate-pulse items-center justify-between rounded-2xl bg-gray-200 p-4 dark:bg-gray-700/50"
            ></div>
        ))}
    </div>
);

// --- MAIN COMPONENT ---
export function Component() {
    const queryClient = useQueryClient();

    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<"ALL" | "IN" | "OUT">("ALL");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        amount: "",
        type: "OUT" as "IN" | "OUT", // Default Pengeluaran
        accountXid: "",
        categoryXid: "",
        description: "",
    });

    useEffect(() => {
        document.body.style.overflow = isCreateModalOpen ? "hidden" : "unset";
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isCreateModalOpen]);

    // --- QUERIES ---
    const {
        data: trxData,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["transactions"],
        queryFn: () =>
            getListTransactionsApi({ limit: 50, skip: 0, sortBy: "createdAt-desc", showAll: true, join: "account" }),
    });

    const { data: accountsData } = useQuery({
        queryKey: ["accounts"],
        queryFn: () => getListAccountsApi({ showAll: true }),
    });

    const { data: categoriesData } = useQuery({
        queryKey: ["categories"],
        queryFn: () => getListCategoriesApi({ showAll: true }),
    });

    const transactions = trxData?.items || [];
    const accounts = accountsData?.items || [];
    const categories = categoriesData?.items || [];

    // --- OPTIONS BUILDER ---
    const accountOptions = useMemo(
        () =>
            accounts.map((acc) => ({
                value: acc.xid,
                label: acc.name,
                subLabel: formatRupiah(Number(acc.balance)),
            })),
        [accounts]
    );

    // Filter Categories based on selected TYPE (IN/OUT)
    const categoryOptions = useMemo(() => {
        return categories
            .filter((cat) => cat.type === formData.type) // Filter logic here
            .map((cat) => ({
                value: cat.xid,
                label: cat.name,
                subLabel: cat.type === "IN" ? "Pemasukan" : "Pengeluaran",
            }));
    }, [categories, formData.type]);

    // --- MUTATION ---
    const createMutation = useMutation({
        mutationFn: postCreateTransactionsApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] }); // Saldo berubah
            toastSuccess("Transaksi berhasil disimpan");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    // --- HANDLERS ---
    const filteredTransactions = useMemo(() => {
        return transactions.filter((trx) => {
            const matchesSearch =
                (trx.description && trx.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                trx.category.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesType = filterType === "ALL" ? true : trx.type === filterType;
            return matchesSearch && matchesType;
        });
    }, [transactions, searchTerm, filterType]);

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, "");
        if (rawValue === "") {
            setFormData({ ...formData, amount: "" });
            return;
        }
        const formatted = new Intl.NumberFormat("id-ID").format(Number(rawValue));
        setFormData({ ...formData, amount: formatted });
    };

    const closeModal = () => {
        setIsCreateModalOpen(false);
        setFormData({
            amount: "",
            type: "OUT",
            accountXid: "",
            categoryXid: "",
            description: "",
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate({
            amount: Number(formData.amount.replace(/\./g, "")),
            accountXid: formData.accountXid,
            categoryXid: formData.categoryXid,
            description: formData.description,
        } as any);
    };

    // --- RENDER ---
    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-light-black dark:text-dark-black">Riwayat Transaksi</h2>
                    <p className="text-sm text-light-gray-hover dark:text-dark-gray-hover">
                        Catatan pemasukan dan pengeluaran Anda
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center rounded-xl bg-light-primary-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 active:scale-95 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Tambah Transaksi
                </button>
            </div>

            {/* CONTROLS */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-light-gray-hover dark:text-dark-gray-hover" />
                    <input
                        type="text"
                        placeholder="Cari deskripsi atau kategori..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-xl border border-light-gray bg-white py-2.5 pl-10 pr-4 text-sm text-light-black shadow-sm outline-none transition-all focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white dark:text-dark-black dark:focus:border-dark-primary-blue"
                    />
                </div>

                <div className="flex rounded-lg bg-light-gray/20 p-1 dark:bg-dark-gray/20">
                    {["ALL", "IN", "OUT"].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type as any)}
                            className={`rounded-md px-4 py-1.5 text-xs font-bold transition-all ${
                                filterType === type
                                    ? "bg-white text-light-primary-blue shadow-sm dark:bg-dark-white dark:text-dark-primary-blue"
                                    : "text-light-gray-hover hover:text-light-black dark:text-dark-gray-hover dark:hover:text-dark-black"
                            }`}
                        >
                            {type === "ALL" ? "Semua" : type === "IN" ? "Pemasukan" : "Pengeluaran"}
                        </button>
                    ))}
                </div>
            </div>

            {/* TRANSACTION LIST */}
            {isLoading ? (
                <TransactionSkeleton />
            ) : isError ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-danger/50 bg-light-danger/5 p-8 text-center">
                    <AlertTriangle className="mb-2 h-10 w-10 text-light-danger" />
                    <p className="font-semibold text-light-danger">Gagal memuat data</p>
                </div>
            ) : filteredTransactions.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-gray bg-light-white p-8 text-center dark:border-dark-gray dark:bg-dark-white">
                    <p className="text-lg font-medium text-light-gray-hover dark:text-dark-gray-hover">
                        Belum ada transaksi
                    </p>
                    <p className="text-sm text-gray-400">Mulailah mencatat keuangan Anda hari ini.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredTransactions.map((trx) => {
                        const isIncome = trx.type === "IN";
                        return (
                            <div
                                key={trx.xid}
                                className="group relative flex flex-col gap-4 rounded-2xl border border-light-gray bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-light-primary-blue/30 hover:shadow-md sm:flex-row sm:items-center sm:justify-between dark:border-dark-gray dark:bg-dark-white dark:hover:border-dark-primary-blue/30"
                            >
                                <div className="flex items-center gap-4">
                                    <div
                                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ${
                                            isIncome
                                                ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                                                : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                        }`}
                                    >
                                        {isIncome ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                                    </div>

                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-400">
                                            {formatEpoch(trx.createdAt, "dd MMM yyyy")} • {trx.category}
                                        </span>
                                        <h4 className="line-clamp-1 font-bold text-light-black dark:text-dark-black">
                                            {trx.description || "Tanpa Keterangan"}
                                        </h4>
                                        <span className="text-xs font-medium text-light-primary-blue sm:hidden dark:text-dark-primary-blue">
                                            {trx.account?.name || "Rekening"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center">
                                    <span
                                        className={`text-lg font-bold ${
                                            isIncome ? "text-emerald-600" : "text-red-500"
                                        }`}
                                    >
                                        {isIncome ? "+" : "-"}
                                        {formatRupiah(Number(trx.amount))}
                                    </span>
                                    <div className="hidden items-center gap-2 text-xs text-gray-500 sm:flex">
                                        <Wallet size={12} />
                                        {/* Jika backend inject account object, gunakan. Jika tidak, fallback text */}
                                        <span>{(trx as any).account?.name || "Dompet"}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* --- CREATE MODAL --- */}
            {isCreateModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity"
                    onClick={closeModal}
                >
                    <div
                        className="animate-in zoom-in-95 relative w-full max-w-md transform rounded-2xl bg-white p-6 shadow-2xl transition-all dark:border dark:border-dark-gray dark:bg-dark-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-light-black dark:text-dark-black">Catat Transaksi</h3>
                            <button
                                onClick={closeModal}
                                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Toggle Type */}
                            <div className="flex rounded-xl bg-light-gray/30 p-1 dark:bg-dark-gray/30">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, type: "OUT", categoryXid: "" });
                                    }}
                                    className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${
                                        formData.type === "OUT"
                                            ? "bg-white text-red-500 shadow-sm dark:bg-dark-white"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                >
                                    Pengeluaran
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, type: "IN", categoryXid: "" });
                                    }}
                                    className={`flex-1 rounded-lg py-2 text-sm font-bold transition-all ${
                                        formData.type === "IN"
                                            ? "bg-white text-emerald-600 shadow-sm dark:bg-dark-white"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                >
                                    Pemasukan
                                </button>
                            </div>

                            {/* Amount */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold">Nominal (Rp)</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.amount}
                                    onChange={handleAmountChange}
                                    placeholder="0"
                                    className="w-full rounded-xl border border-light-gray p-3 text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                    autoFocus
                                />
                            </div>

                            {/* Account & Category (2 Columns) */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <SearchableSelect
                                    label="Akun / Dompet"
                                    placeholder="Pilih..."
                                    icon={Wallet}
                                    options={accountOptions}
                                    value={formData.accountXid}
                                    onChange={(val) => setFormData({ ...formData, accountXid: val })}
                                />
                                <SearchableSelect
                                    label="Kategori"
                                    placeholder="Pilih..."
                                    icon={Tags}
                                    options={categoryOptions} // Filtered by Type automatically
                                    value={formData.categoryXid}
                                    onChange={(val) => setFormData({ ...formData, categoryXid: val })}
                                    disabled={!formData.type}
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Keterangan <span className="font-normal text-gray-400">(Opsional)</span>
                                </label>
                                <div className="relative">
                                    <AlignLeft className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                    <textarea
                                        rows={2}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Contoh: Makan siang, Gaji bulanan..."
                                        className="w-full resize-none rounded-xl border border-light-gray p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={createMutation.isPending}
                                className={`mt-4 flex w-full items-center justify-center rounded-xl py-3.5 font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-70 ${
                                    formData.type === "IN"
                                        ? "bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-500/30"
                                        : "bg-red-500 hover:bg-red-600 hover:shadow-red-500/30"
                                }`}
                            >
                                {createMutation.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                                Simpan Transaksi
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
