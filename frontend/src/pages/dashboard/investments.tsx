import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    PiggyBank,
    Loader2,
    Plus,
    Search,
    TrendingUp,
    TrendingDown,
    Calendar,
    Wallet,
    CheckCircle2,
    X,
    AlertTriangle,
    ArrowRight,
    ChevronDown,
    Check,
} from "lucide-react";
import React, { useMemo, useState, useEffect, useRef } from "react";

// API & DTO
import {
    getListInvestmentsApi,
    postCreateInvestmentsApi,
    putUpdateInvestmentsApi,
    postClearInvestmentsApi,
} from "@/service/api/finance/investments.api";
import { getListAccountsApi } from "@/service/api/finance/accounts.api";
import { InvesmentsResult } from "@/dto/invesments.dto";
import { toastError, toastSuccess } from "@/utils/toast";
import { getError } from "@/service/api/common.api";
import { formatEpoch, toEpoch } from "@/utils/time";
import { DateTime } from "luxon";

// --- UTILS ---
const formatRupiah = (number: number) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(number);
};

const formatDate = (epoch: number | null) => {
    if (!epoch) return "-";
    return formatEpoch(epoch, "dd MMM yyyy");
};

// --- COMPONENT: SEARCHABLE SELECT (CUSTOM DROPDOWN) ---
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
}

const SearchableSelect = ({ options, value, onChange, placeholder, label, icon: Icon }: SearchableSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Filter options based on search
    const filteredOptions = options.filter(
        (opt) =>
            opt.label.toLowerCase().includes(search.toLowerCase()) ||
            (opt.subLabel && opt.subLabel.toLowerCase().includes(search.toLowerCase()))
    );

    // Get selected option object
    const selectedOption = options.find((opt) => opt.value === value);

    // Click Outside to close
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

            {/* TRIGGER BUTTON */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white p-3 transition-all dark:bg-dark-white-hover ${
                    isOpen
                        ? "border-light-primary-blue ring-2 ring-light-primary-blue/20 dark:border-dark-primary-blue"
                        : "border-light-gray hover:border-light-primary-blue/50 dark:border-dark-gray"
                }`}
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
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </div>

            {/* DROPDOWN CONTENT */}
            {isOpen && (
                <div className="animate-in fade-in zoom-in-95 absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-light-gray bg-white shadow-xl duration-100 dark:border-dark-gray dark:bg-dark-white">
                    {/* Search Input Sticky Top */}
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

                    {/* Options List */}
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
const InvestmentSkeleton = () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700/50"></div>
        ))}
    </div>
);

// --- MAIN COMPONENT ---
export function Component() {
    const queryClient = useQueryClient();

    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [modalType, setModalType] = useState<"CREATE" | "UPDATE" | "CLEAR" | null>(null);
    const [selectedInvestment, setSelectedInvestment] = useState<InvesmentsResult | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        amount: "",
        currentAmount: "",
        startDate: new Date().toISOString().split("T")[0],
        maturityDate: "",
        accountXid: "",
    });

    useEffect(() => {
        document.body.style.overflow = modalType ? "hidden" : "unset";
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [modalType]);

    // --- QUERIES ---
    const {
        data: listResult,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["investments"],
        queryFn: () => getListInvestmentsApi({ sortBy: "createdAt-desc", showAll: true }),
    });

    const { data: accountsList } = useQuery({
        queryKey: ["accounts"],
        queryFn: () => getListAccountsApi({ showAll: true }),
    });

    const investments = listResult?.items || [];
    const accounts = accountsList?.items || [];

    // Transform accounts for SearchableSelect
    const accountOptions = useMemo(() => {
        return accounts.map((acc) => ({
            value: acc.xid,
            label: acc.name,
            subLabel: `Saldo: ${formatRupiah(Number(acc.balance))}`,
        }));
    }, [accounts]);

    // --- MUTATIONS ---
    const createMutation = useMutation({
        mutationFn: postCreateInvestmentsApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] });
            toastSuccess("Investasi dimulai!");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const updateMutation = useMutation({
        mutationFn: putUpdateInvestmentsApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            toastSuccess("Nilai investasi diperbarui");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const clearMutation = useMutation({
        mutationFn: postClearInvestmentsApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["investments"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] });
            toastSuccess("Investasi berhasil dicairkan");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    // --- HANDLERS ---
    const filteredInvestments = useMemo(() => {
        return investments.filter((inv) => inv.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [investments, searchTerm]);

    const openCreateModal = () => {
        setFormData({
            name: "",
            amount: "",
            currentAmount: "",
            startDate: new Date().toISOString().split("T")[0],
            maturityDate: "",
            accountXid: "",
        });
        setModalType("CREATE");
    };

    const openUpdateModal = (inv: InvesmentsResult) => {
        setSelectedInvestment(inv);
        setFormData({
            ...formData,
            currentAmount: formatRupiah(inv.currentAmount)
                .replace(/[^0-9]/g, "")
                .replace(/\./g, "."),
            maturityDate: inv.maturityDate ? new Date(inv.maturityDate).toISOString().split("T")[0] : "",
        });
        setFormData((prev) => ({
            ...prev,
            currentAmount: new Intl.NumberFormat("id-ID").format(inv.currentAmount),
        }));
        setModalType("UPDATE");
    };

    const openClearModal = (inv: InvesmentsResult) => {
        setSelectedInvestment(inv);
        setFormData((prev) => ({ ...prev, accountXid: "" }));
        setModalType("CLEAR");
    };

    const closeModal = () => {
        setModalType(null);
        setSelectedInvestment(null);
    };

    const handleAmountChange = (key: "amount" | "currentAmount", value: string) => {
        const rawValue = value.replace(/[^0-9]/g, "");
        if (rawValue === "") {
            setFormData({ ...formData, [key]: "" });
            return;
        }
        const formatted = new Intl.NumberFormat("id-ID").format(Number(rawValue));
        setFormData({ ...formData, [key]: formatted });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const maturityDate = DateTime.fromISO(formData.maturityDate);
        const startDate = DateTime.fromISO(formData.startDate);

        if (modalType === "CREATE") {
            createMutation.mutate({
                name: formData.name,
                amount: Number(formData.amount.replace(/\./g, "")),
                startDate: toEpoch(startDate),
                maturityDate: formData.maturityDate ? toEpoch(maturityDate) : null,
                accountXid: formData.accountXid,
            });
        } else if (modalType === "UPDATE" && selectedInvestment) {
            updateMutation.mutate({
                xid: selectedInvestment.xid,
                version: selectedInvestment.version,
                currentAmount: Number(formData.currentAmount.replace(/\./g, "")),
                maturityDate: formData.maturityDate ? toEpoch(maturityDate) : null,
            });
        } else if (modalType === "CLEAR" && selectedInvestment) {
            clearMutation.mutate({
                xid: selectedInvestment.xid,
                accountXid: formData.accountXid,
            });
        }
    };

    // --- RENDER ---
    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-light-black dark:text-dark-black">Investasi</h2>
                    <p className="text-sm text-light-gray-hover dark:text-dark-gray-hover">
                        Pantau pertumbuhan aset dan portofolio Anda
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center justify-center rounded-xl bg-light-primary-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 active:scale-95 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Mulai Investasi
                </button>
            </div>

            {/* SEARCH */}
            <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-light-gray-hover dark:text-dark-gray-hover" />
                <input
                    type="text"
                    placeholder="Cari nama investasi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-light-gray bg-white py-2.5 pl-10 pr-4 text-sm text-light-black shadow-sm outline-none transition-all focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white dark:text-dark-black dark:focus:border-dark-primary-blue"
                />
            </div>

            {/* GRID CONTENT */}
            {isLoading ? (
                <InvestmentSkeleton />
            ) : isError ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-danger/50 bg-light-danger/5 p-8 text-center">
                    <AlertTriangle className="mb-2 h-10 w-10 text-light-danger" />
                    <p className="font-semibold text-light-danger">Gagal memuat data</p>
                </div>
            ) : filteredInvestments.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-gray bg-light-white p-8 text-center dark:border-dark-gray dark:bg-dark-white">
                    <p className="text-lg font-medium text-light-gray-hover dark:text-dark-gray-hover">
                        Belum ada investasi
                    </p>
                    <p className="text-sm text-gray-400">Mulai tabungan berjangka atau investasi saham Anda.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredInvestments.map((inv) => {
                        const isProfit = inv.currentAmount >= inv.amount;
                        const profitLoss = inv.currentAmount - inv.amount;
                        const percentage = inv.amount > 0 ? (profitLoss / inv.amount) * 100 : 0;

                        return (
                            <div
                                key={inv.xid}
                                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg dark:bg-dark-white ${
                                    inv.isActive
                                        ? "border-light-gray dark:border-dark-gray"
                                        : "border-gray-200 bg-gray-50 opacity-70 dark:border-gray-800 dark:bg-gray-900"
                                }`}
                            >
                                {/* Header Card */}
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                            <PiggyBank size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-light-black dark:text-dark-black">
                                                {inv.name}
                                            </h3>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                    inv.isActive
                                                        ? "bg-emerald-100 text-emerald-600"
                                                        : "bg-gray-200 text-gray-500"
                                                }`}
                                            >
                                                {inv.isActive ? "Aktif" : "Selesai"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons (Only for Active) */}
                                    {inv.isActive && (
                                        <div className="flex gap-1">
                                            <button
                                                onClick={() => openUpdateModal(inv)}
                                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-dark-white-hover"
                                                title="Update Nilai"
                                            >
                                                <TrendingUp size={18} />
                                            </button>
                                            <button
                                                onClick={() => openClearModal(inv)}
                                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-emerald-600 dark:hover:bg-dark-white-hover"
                                                title="Cairkan (Selesai)"
                                            >
                                                <CheckCircle2 size={18} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Body Card */}
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Modal Awal</span>
                                        <span className="font-semibold text-light-black dark:text-dark-black">
                                            {formatRupiah(inv.amount)}
                                        </span>
                                    </div>

                                    <div className="flex items-end justify-between border-t border-dashed border-gray-200 pt-3 dark:border-gray-700">
                                        <div>
                                            <p className="mb-1 text-xs text-gray-500">Nilai Sekarang</p>
                                            <p
                                                className={`text-xl font-bold ${isProfit ? "text-emerald-600" : "text-red-500"}`}
                                            >
                                                {formatRupiah(inv.currentAmount)}
                                            </p>
                                        </div>
                                        <div
                                            className={`text-right text-xs font-bold ${isProfit ? "text-emerald-600" : "text-red-500"}`}
                                        >
                                            <div className="flex items-center justify-end gap-1">
                                                {isProfit ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                                {Math.abs(percentage).toFixed(2)}%
                                            </div>
                                            <p>
                                                {isProfit ? "+" : ""}
                                                {formatRupiah(profitLoss)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                                        <Calendar size={12} />
                                        <span>Mulai: {formatDate(inv.startDate)}</span>
                                        {inv.maturityDate && <span>• Jatuh Tempo: {formatDate(inv.maturityDate)}</span>}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* --- MODAL FORM --- */}
            {modalType && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity"
                    onClick={closeModal}
                >
                    <div
                        className="animate-in zoom-in-95 relative w-full max-w-md transform rounded-2xl bg-white p-6 shadow-2xl transition-all dark:border dark:border-dark-gray dark:bg-dark-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-light-black dark:text-dark-black">
                                {modalType === "CREATE" && "Mulai Investasi Baru"}
                                {modalType === "UPDATE" && "Update Nilai Investasi"}
                                {modalType === "CLEAR" && "Cairkan Investasi"}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-white-hover"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* FORM: CREATE */}
                            {modalType === "CREATE" && (
                                <>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                            Nama Investasi
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Contoh: Deposito BNI, Saham BBCA"
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                            Modal Awal (Rp)
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.amount}
                                            onChange={(e) => handleAmountChange("amount", e.target.value)}
                                            placeholder="0"
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                                Tanggal Mulai
                                            </label>
                                            <input
                                                type="date"
                                                required
                                                value={formData.startDate}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, startDate: e.target.value })
                                                }
                                                className="w-full rounded-xl border border-light-gray p-3 outline-none dark:border-dark-gray dark:bg-dark-white-hover"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                                Jatuh Tempo{" "}
                                                <span className="font-normal text-gray-400">(Opsional)</span>
                                            </label>
                                            <input
                                                type="date"
                                                value={formData.maturityDate}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, maturityDate: e.target.value })
                                                }
                                                className="w-full rounded-xl border border-light-gray p-3 outline-none dark:border-dark-gray dark:bg-dark-white-hover"
                                            />
                                        </div>
                                    </div>

                                    {/* USE SEARCHABLE SELECT HERE */}
                                    <SearchableSelect
                                        label="Sumber Dana (Akun)"
                                        placeholder="Pilih Akun / Dompet"
                                        icon={Wallet}
                                        options={accountOptions}
                                        value={formData.accountXid}
                                        onChange={(value) => setFormData({ ...formData, accountXid: value })}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">
                                        Saldo akun akan terpotong sesuai modal awal.
                                    </p>
                                </>
                            )}

                            {/* FORM: UPDATE */}
                            {modalType === "UPDATE" && (
                                <>
                                    <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                                        <p className="text-xs text-gray-500">Modal Awal</p>
                                        <p className="text-lg font-bold text-light-black dark:text-dark-black">
                                            {selectedInvestment && formatRupiah(selectedInvestment.amount)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                            Nilai Aset Sekarang (Rp)
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.currentAmount}
                                            onChange={(e) => handleAmountChange("currentAmount", e.target.value)}
                                            placeholder="0"
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                            autoFocus
                                        />
                                        <p className="mt-1 text-xs text-gray-500">
                                            Masukkan nilai pasar terkini dari investasi ini.
                                        </p>
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                            Update Jatuh Tempo
                                        </label>
                                        <input
                                            type="date"
                                            value={formData.maturityDate}
                                            onChange={(e) => setFormData({ ...formData, maturityDate: e.target.value })}
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                </>
                            )}

                            {/* FORM: CLEAR */}
                            {modalType === "CLEAR" && selectedInvestment && (
                                <>
                                    <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">Modal Awal:</span>
                                            <span className="font-semibold text-light-black dark:text-dark-black">
                                                {formatRupiah(selectedInvestment.amount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Nilai Akhir (Cair):
                                            </span>
                                            <span className="font-bold text-emerald-600">
                                                {formatRupiah(selectedInvestment.currentAmount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-t border-dashed border-gray-300 pt-2 text-sm font-bold dark:border-gray-600">
                                            <span className="text-gray-600 dark:text-gray-400">Profit/Loss:</span>
                                            <span
                                                className={
                                                    selectedInvestment.currentAmount >= selectedInvestment.amount
                                                        ? "text-emerald-600"
                                                        : "text-red-500"
                                                }
                                            >
                                                {formatRupiah(
                                                    selectedInvestment.currentAmount - selectedInvestment.amount
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* USE SEARCHABLE SELECT HERE */}
                                    <SearchableSelect
                                        label="Masuk ke Akun (Tujuan)"
                                        placeholder="Pilih Akun Penerima"
                                        icon={ArrowRight}
                                        options={accountOptions}
                                        value={formData.accountXid}
                                        onChange={(value) => setFormData({ ...formData, accountXid: value })}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">
                                        Dana beserta keuntungan/kerugian akan dicatat ke akun ini.
                                    </p>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={
                                    createMutation.isPending || updateMutation.isPending || clearMutation.isPending
                                }
                                className={`mt-4 flex w-full items-center justify-center rounded-xl py-3.5 font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-70 ${
                                    modalType === "CLEAR"
                                        ? "bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-500/30"
                                        : "bg-light-primary-blue hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 dark:bg-dark-primary-blue"
                                }`}
                            >
                                {(createMutation.isPending || updateMutation.isPending || clearMutation.isPending) && (
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                )}
                                {modalType === "CREATE" && "Mulai Investasi"}
                                {modalType === "UPDATE" && "Simpan Perubahan"}
                                {modalType === "CLEAR" && "Konfirmasi Pencairan"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
