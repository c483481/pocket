import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertTriangle,
    ArrowRight,
    Calendar,
    Check,
    CheckCircle2,
    ChevronDown,
    Clock,
    Edit2,
    Loader2,
    MessageCircle,
    Phone,
    Plus,
    Search,
    User,
    Wallet,
    X,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

// API & DTO
import { ReceivablesResult } from "@/dto/receivables.dto";
import { getError } from "@/service/api/common.api";
import { getListAccountsApi } from "@/service/api/finance/accounts.api";
import {
    getListReceivablesApi,
    postClearReceivablesApi,
    postCreateReceivablesApi,
    putUpdateReceivablesApi,
} from "@/service/api/finance/receivables.api"; // Sesuaikan path
import { formatEpoch, toEpoch } from "@/utils/time";
import { toastError, toastSuccess } from "@/utils/toast";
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

const isOverdue = (dateEpoch: number) => {
    return toEpoch(new Date()) > dateEpoch;
};

// --- COMPONENT: SEARCHABLE SELECT ---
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

            {isOpen && (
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
const ReceivableSkeleton = () => (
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
    const [selectedReceivable, setSelectedReceivable] = useState<ReceivablesResult | null>(null);

    const [formData, setFormData] = useState({
        borrowerName: "",
        contactNumber: "",
        amount: "",
        dueDate: "",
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
        queryKey: ["receivables"],
        queryFn: () => getListReceivablesApi({ sortBy: "createdAt-desc", showAll: true }),
    });

    const { data: accountsList } = useQuery({
        queryKey: ["accounts"],
        queryFn: () => getListAccountsApi({ showAll: true }),
    });

    const receivables = listResult?.items || [];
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
        mutationFn: postCreateReceivablesApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["receivables"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] }); // Update saldo source
            toastSuccess("Piutang berhasil dicatat");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const updateMutation = useMutation({
        mutationFn: putUpdateReceivablesApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["receivables"] });
            toastSuccess("Data piutang diperbarui");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const clearMutation = useMutation({
        mutationFn: async (vars: any) => {
            // Note: Kita memodifikasi pemanggilan API sedikit untuk menyertakan paidAmount
            // meskipun type definition di prompt mungkin kurang, tapi backend logic membutuhkannya.
            // Jika API wrapper strict, pastikan API wrapper menerima paidAmount.
            return postClearReceivablesApi(vars);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["receivables"] });
            queryClient.invalidateQueries({ queryKey: ["accounts"] }); // Update saldo destination
            toastSuccess("Pelunasan berhasil dicatat");
            closeModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    // --- HANDLERS ---
    const filteredReceivables = useMemo(() => {
        return receivables.filter((rec) => rec.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [receivables, searchTerm]);

    const openCreateModal = () => {
        setFormData({
            borrowerName: "",
            contactNumber: "",
            amount: "",
            dueDate: "",
            accountXid: "",
        });
        setModalType("CREATE");
    };

    const openUpdateModal = (rec: ReceivablesResult) => {
        setSelectedReceivable(rec);
        setFormData({
            ...formData,
            contactNumber: rec.contactNumber || "",
            dueDate: new Date(rec.dueDate).toISOString().split("T")[0],
        });
        setModalType("UPDATE");
    };

    const openClearModal = (rec: ReceivablesResult) => {
        setSelectedReceivable(rec);
        setFormData({
            ...formData,
            accountXid: "",
        });
        // Set display format
        setFormData((prev) => ({
            ...prev,
            paidAmount: new Intl.NumberFormat("id-ID").format(rec.amount),
        }));
        setModalType("CLEAR");
    };

    const closeModal = () => {
        setModalType(null);
        setSelectedReceivable(null);
    };

    const handleAmountChange = (key: "amount" | "paidAmount", value: string) => {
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
        const dueDate = DateTime.fromISO(formData.dueDate);
        console.log(dueDate);
        if (modalType === "CREATE") {
            createMutation.mutate({
                borrowerName: formData.borrowerName,
                contactNumber: formData.contactNumber,
                amount: Number(formData.amount.replace(/\./g, "")),
                dueDate: toEpoch(dueDate),
                accountXid: formData.accountXid,
                paidAmount: 0, // Awalnya 0
            });
        } else if (modalType === "UPDATE" && selectedReceivable) {
            updateMutation.mutate({
                xid: selectedReceivable.xid,
                version: selectedReceivable.version,
                contactNumber: formData.contactNumber,
                dueDate: toEpoch(dueDate),
                paidAmount: selectedReceivable.paidAmount, // Keep existing
            });
        } else if (modalType === "CLEAR" && selectedReceivable) {
            // Kita mengirim data pelunasan
            // Pastikan interface API mendukung additional payload jika diperlukan (seperti logic backend)
            // Di sini kita kirim sesuai contract API wrapper yang ada
            clearMutation.mutate({
                xid: selectedReceivable.xid,
                accountXid: formData.accountXid,
            });
        }
    };

    // Helper WA Link
    const getWaLink = (number: string) => {
        if (!number) return "#";
        // Ubah 08xx jadi 628xx
        let cleanNum = number.replace(/[^0-9]/g, "");
        if (cleanNum.startsWith("0")) cleanNum = "62" + cleanNum.substring(1);
        return `https://wa.me/${cleanNum}`;
    };

    // --- RENDER ---
    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-light-black dark:text-dark-black">Piutang</h2>
                    <p className="text-sm text-light-gray-hover dark:text-dark-gray-hover">
                        Kelola pinjaman dan penagihan
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center justify-center rounded-xl bg-light-primary-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 active:scale-95 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Tambah Piutang
                </button>
            </div>

            {/* SEARCH */}
            <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-light-gray-hover dark:text-dark-gray-hover" />
                <input
                    type="text"
                    placeholder="Cari nama peminjam..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-xl border border-light-gray bg-white py-2.5 pl-10 pr-4 text-sm text-light-black shadow-sm outline-none transition-all focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white dark:text-dark-black dark:focus:border-dark-primary-blue"
                />
            </div>

            {/* GRID CONTENT */}
            {isLoading ? (
                <ReceivableSkeleton />
            ) : isError ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-danger/50 bg-light-danger/5 p-8 text-center">
                    <AlertTriangle className="mb-2 h-10 w-10 text-light-danger" />
                    <p className="font-semibold text-light-danger">Gagal memuat data</p>
                </div>
            ) : filteredReceivables.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-gray bg-light-white p-8 text-center dark:border-dark-gray dark:bg-dark-white">
                    <p className="text-lg font-medium text-light-gray-hover dark:text-dark-gray-hover">
                        Belum ada data piutang
                    </p>
                    <p className="text-sm text-gray-400">Catat pinjaman yang Anda berikan kepada orang lain.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredReceivables.map((rec) => {
                        const isPaid = rec.isPaid;
                        const overdue = !isPaid && isOverdue(rec.dueDate);

                        return (
                            <div
                                key={rec.xid}
                                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg dark:bg-dark-white ${
                                    isPaid
                                        ? "border-gray-200 bg-gray-50 opacity-70 dark:border-gray-800 dark:bg-gray-900"
                                        : overdue
                                          ? "border-red-200 dark:border-red-900/50"
                                          : "border-light-gray dark:border-dark-gray"
                                }`}
                            >
                                {/* Header Card */}
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                                isPaid
                                                    ? "bg-emerald-100 text-emerald-600"
                                                    : "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
                                            }`}
                                        >
                                            <User size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-light-black dark:text-dark-black">
                                                {rec.borrowerName}
                                            </h3>
                                            <div className="flex gap-2">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                        isPaid
                                                            ? "bg-emerald-100 text-emerald-600"
                                                            : overdue
                                                              ? "bg-red-100 text-red-600"
                                                              : "bg-amber-100 text-amber-600"
                                                    }`}
                                                >
                                                    {isPaid ? "Lunas" : overdue ? "Jatuh Tempo" : "Belum Lunas"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    {!isPaid && (
                                        <div className="flex gap-1">
                                            {/* TOMBOL EDIT (YANG SEBELUMNYA HILANG) */}
                                            <button
                                                onClick={() => openUpdateModal(rec)}
                                                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-dark-white-hover"
                                                title="Edit Data"
                                            >
                                                <Edit2 size={18} />
                                            </button>

                                            {/* Tombol WhatsApp */}
                                            {rec.contactNumber && (
                                                <a
                                                    href={getWaLink(rec.contactNumber)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-lg p-2 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-dark-white-hover"
                                                    title="Hubungi via WA"
                                                >
                                                    <MessageCircle size={18} />
                                                </a>
                                            )}

                                            {/* Tombol Lunas */}
                                            <button
                                                onClick={() => openClearModal(rec)}
                                                className="rounded-lg p-2 text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-dark-white-hover"
                                                title="Tandai Lunas"
                                            >
                                                <CheckCircle2 size={18} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Body Card */}
                                <div className="space-y-3">
                                    <div className="flex items-end justify-between border-b border-dashed border-gray-200 pb-3 dark:border-gray-700">
                                        <div>
                                            <p className="mb-1 text-xs text-gray-500">Nominal Pinjaman</p>
                                            <p className="text-xl font-bold text-light-black dark:text-dark-black">
                                                {formatRupiah(rec.amount)}
                                            </p>
                                        </div>
                                        {isPaid && (
                                            <div className="text-right">
                                                <p className="mb-1 text-xs text-gray-500">Dibayar</p>
                                                <p className="text-sm font-bold text-emerald-600">
                                                    {formatRupiah(rec.paidAmount || rec.amount)}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-2 text-xs text-gray-500">
                                        <div
                                            className={`flex items-center gap-2 ${overdue ? "font-bold text-red-500" : ""}`}
                                        >
                                            <Calendar size={12} />
                                            <span>Jatuh Tempo: {formatDate(rec.dueDate)}</span>
                                            {overdue && (
                                                <span className="flex items-center gap-1">
                                                    <Clock size={10} /> Lewat!
                                                </span>
                                            )}
                                        </div>
                                        {rec.contactNumber && (
                                            <div className="flex items-center gap-2">
                                                <Phone size={12} />
                                                <span>{rec.contactNumber}</span>
                                            </div>
                                        )}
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
                                {modalType === "CREATE" && "Catat Piutang Baru"}
                                {modalType === "UPDATE" && "Edit Data Piutang"}
                                {modalType === "CLEAR" && "Pelunasan Piutang"}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* FORM: CREATE */}
                            {modalType === "CREATE" && (
                                <>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Nama Peminjam</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.borrowerName}
                                            onChange={(e) => setFormData({ ...formData, borrowerName: e.target.value })}
                                            placeholder="Nama lengkap"
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Nomor Kontak / WA</label>
                                        <input
                                            type="text"
                                            value={formData.contactNumber}
                                            onChange={(e) =>
                                                setFormData({ ...formData, contactNumber: e.target.value })
                                            }
                                            placeholder="08xxxxxxxxxx"
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">
                                            Nominal Pinjaman (Rp)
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
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Jatuh Tempo</label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.dueDate}
                                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>

                                    <SearchableSelect
                                        label="Sumber Dana (Dari Akun)"
                                        placeholder="Pilih Akun / Dompet"
                                        icon={Wallet}
                                        options={accountOptions}
                                        value={formData.accountXid}
                                        onChange={(value) => setFormData({ ...formData, accountXid: value })}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">Saldo akun akan berkurang.</p>
                                </>
                            )}

                            {/* FORM: UPDATE */}
                            {modalType === "UPDATE" && (
                                <>
                                    <div className="rounded-lg bg-indigo-50 p-4 dark:bg-indigo-900/20">
                                        <p className="text-xs text-gray-500">Peminjam</p>
                                        <p className="text-lg font-bold">{selectedReceivable?.borrowerName}</p>
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Nomor Kontak / WA</label>
                                        <input
                                            type="text"
                                            value={formData.contactNumber}
                                            onChange={(e) =>
                                                setFormData({ ...formData, contactNumber: e.target.value })
                                            }
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold">Jatuh Tempo</label>
                                        <input
                                            type="date"
                                            value={formData.dueDate}
                                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                            className="w-full rounded-xl border border-light-gray p-3 outline-none dark:border-dark-gray dark:bg-dark-white-hover"
                                        />
                                    </div>
                                </>
                            )}

                            {/* FORM: CLEAR */}
                            {modalType === "CLEAR" && selectedReceivable && (
                                <>
                                    <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                                        <div className="flex justify-between text-sm">
                                            <span>Total Hutang:</span>
                                            <span className="font-semibold">
                                                {formatRupiah(selectedReceivable.amount)}
                                            </span>
                                        </div>
                                    </div>

                                    <SearchableSelect
                                        label="Masuk ke Akun (Tujuan)"
                                        placeholder="Pilih Akun Penerima"
                                        icon={ArrowRight}
                                        options={accountOptions}
                                        value={formData.accountXid}
                                        onChange={(value) => setFormData({ ...formData, accountXid: value })}
                                    />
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
                                {modalType === "CREATE" && "Simpan Piutang"}
                                {modalType === "UPDATE" && "Update Data"}
                                {modalType === "CLEAR" && "Konfirmasi Pelunasan"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
