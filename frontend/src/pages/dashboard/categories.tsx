import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, Edit2, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import React, { useMemo, useState, useEffect } from "react";

// Import API & DTO
import { TransactionType } from "@/constants/transaction";
import { CategoriesResult } from "@/dto/categories.dto";
import { getError } from "@/service/api/common.api";
import {
    deleteCategoriesApi,
    getListCategoriesApi,
    postCreateCategoriesApi,
    putUpdateCategoriesApi,
} from "@/service/api/finance/categories.api";
import { toastError, toastSuccess } from "@/utils/toast";

// --- COMPONENTS ---

// 1. Loading Skeleton
const CategorySkeleton = () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700/50"></div>
        ))}
    </div>
);

// 2. Main Page Component
export function Component() {
    const queryClient = useQueryClient();

    // --- STATE ---
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<"ALL" | "IN" | "OUT">("ALL");

    // Modal State
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Kita butuh state terpisah untuk data form agar saat modal close animasinya tidak glitch (data hilang tiba-tiba)
    const [selectedCategory, setSelectedCategory] = useState<CategoriesResult | null>(null);

    // Form State
    const [formData, setFormData] = useState<{ name: string; type: TransactionType; xid?: string; version?: number }>({
        name: "",
        type: "OUT",
    });

    // --- EFFECT: Body Scroll Lock ---
    useEffect(() => {
        if (isFormModalOpen || isDeleteModalOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isFormModalOpen, isDeleteModalOpen]);

    // --- QUERIES ---
    const {
        data: listResult,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ["categories"],
        queryFn: () => getListCategoriesApi({ sortBy: "createdAt-desc", showAll: true }),
    });

    const categories = listResult?.items || [];

    // --- MUTATIONS ---
    const createMutation = useMutation({
        mutationFn: postCreateCategoriesApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toastSuccess("Kategori berhasil dibuat");
            closeFormModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const updateMutation = useMutation({
        mutationFn: putUpdateCategoriesApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toastSuccess("Kategori berhasil diperbarui");
            closeFormModal();
        },
        onError: (err) => toastError(getError(err)),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteCategoriesApi,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toastSuccess("Kategori dihapus");
            setIsDeleteModalOpen(false);
        },
        onError: (err) => toastError(getError(err)),
    });

    // --- HANDLERS ---
    const filteredCategories = useMemo(() => {
        return categories.filter((cat) => {
            const matchesType = filterType === "ALL" ? true : cat.type === filterType;
            const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesType && matchesSearch;
        });
    }, [categories, filterType, searchTerm]);

    const openCreateModal = () => {
        setSelectedCategory(null);
        setFormData({ name: "", type: "OUT" });
        setIsFormModalOpen(true);
    };

    const openEditModal = (cat: CategoriesResult) => {
        setSelectedCategory(cat);
        setFormData({ name: cat.name, type: cat.type });
        setIsFormModalOpen(true);
    };

    const openDeleteModal = (cat: CategoriesResult) => {
        setSelectedCategory(cat);
        setIsDeleteModalOpen(true);
    };

    const closeFormModal = () => {
        setIsFormModalOpen(false);
        // Delay reset form data agar animasi close selesai dulu baru data hilang
        setTimeout(() => {
            setFormData({ name: "", type: "OUT" });
        }, 300);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) return;

        if (selectedCategory) {
            updateMutation.mutate({
                xid: selectedCategory.xid,
                version: selectedCategory.version,
                name: formData.name,
                type: formData.type,
            });
        } else {
            createMutation.mutate({
                name: formData.name,
                type: formData.type,
            });
        }
    };

    // --- RENDER ---
    return (
        <div className="animate-in fade-in space-y-6 duration-500">
            {/* HEADER SECTION */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-light-black dark:text-dark-black">Kategori</h2>
                    <p className="text-sm text-light-gray-hover dark:text-dark-gray-hover">
                        Kelola label untuk transaksi Anda
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center justify-center rounded-xl bg-light-primary-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-light-primary-blue/30 active:scale-95 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Tambah Kategori
                </button>
            </div>

            {/* CONTROLS (Search & Filter) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {/* Search Bar */}
                <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-light-gray-hover dark:text-dark-gray-hover" />
                    <input
                        type="text"
                        placeholder="Cari kategori..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-xl border border-light-gray bg-white py-2.5 pl-10 pr-4 text-sm text-light-black shadow-sm outline-none transition-all focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white dark:text-dark-black dark:focus:border-dark-primary-blue"
                    />
                </div>

                {/* Filter Tabs */}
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

            {/* CONTENT GRID */}
            {isLoading ? (
                <CategorySkeleton />
            ) : isError ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-danger/50 bg-light-danger/5 p-8 text-center">
                    <AlertTriangle className="mb-2 h-10 w-10 text-light-danger" />
                    <p className="font-semibold text-light-danger">Gagal memuat data</p>
                    <button onClick={() => window.location.reload()} className="mt-2 text-sm underline">
                        Coba lagi
                    </button>
                </div>
            ) : filteredCategories.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-light-gray bg-light-white p-8 text-center dark:border-dark-gray dark:bg-dark-white">
                    <p className="text-lg font-medium text-light-gray-hover dark:text-dark-gray-hover">
                        Belum ada kategori ditemukan
                    </p>
                    <p className="text-sm text-gray-400">Buat kategori baru atau ubah kata kunci pencarian.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredCategories.map((cat) => (
                        <div
                            key={cat.xid}
                            className="group relative flex items-center justify-between overflow-hidden rounded-xl border border-light-gray bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-light-primary-blue/30 hover:shadow-md dark:border-dark-gray dark:bg-dark-white dark:hover:border-dark-primary-blue/30"
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                                        cat.type === "IN"
                                            ? "bg-light-primary-green/10 text-light-primary-green dark:bg-dark-primary-green/10 dark:text-dark-primary-green"
                                            : "bg-light-danger/10 text-light-danger dark:bg-dark-danger/10 dark:text-dark-danger"
                                    }`}
                                >
                                    {cat.type === "IN" ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                                </div>
                                <div className="overflow-hidden">
                                    <h4
                                        className="truncate text-base font-bold text-light-black dark:text-dark-black"
                                        title={cat.name}
                                    >
                                        {cat.name}
                                    </h4>
                                    <span
                                        className={`text-xs font-semibold uppercase tracking-wider ${
                                            cat.type === "IN"
                                                ? "text-light-primary-green dark:text-dark-primary-green"
                                                : "text-light-danger dark:text-dark-danger"
                                        }`}
                                    >
                                        {cat.type === "IN" ? "Pemasukan" : "Pengeluaran"}
                                    </span>
                                </div>
                            </div>
                            <div className="absolute right-2 top-2 flex translate-x-10 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                                <button
                                    onClick={() => openEditModal(cat)}
                                    className="mr-1 rounded-lg bg-light-white p-2 text-light-primary-blue shadow-sm hover:bg-light-primary-blue hover:text-white dark:bg-dark-white-hover dark:text-dark-primary-blue dark:hover:bg-dark-primary-blue dark:hover:text-white"
                                    title="Edit"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => openDeleteModal(cat)}
                                    className="rounded-lg bg-light-white p-2 text-light-danger shadow-sm hover:bg-light-danger hover:text-white dark:bg-dark-white-hover dark:text-dark-danger dark:hover:bg-dark-danger dark:hover:text-white"
                                    title="Hapus"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* --- FORM MODAL (ANIMATED) --- */}
            {/* Backdrop dengan class visibility & opacity untuk animasi */}
            <div
                className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity duration-300 ${
                    isFormModalOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
                }`}
                onClick={closeFormModal} // Tutup saat klik backdrop
            >
                {/* Modal Container */}
                <div
                    className={`relative w-full max-w-md transform rounded-2xl bg-white p-6 shadow-2xl transition-all duration-300 dark:border dark:border-dark-gray dark:bg-dark-white ${
                        isFormModalOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
                    }`}
                    onClick={(e) => e.stopPropagation()} // Stop event agar tidak menutup modal saat klik isi
                >
                    {/* Content Scroll Wrapper (Jika konten panjang) */}
                    <div className="custom-scrollbar max-h-[85vh] overflow-y-auto">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-light-black dark:text-dark-black">
                                {selectedCategory ? "Ubah Kategori" : "Kategori Baru"}
                            </h3>
                            <button
                                onClick={closeFormModal}
                                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-dark-white-hover"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                    Nama Kategori
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Contoh: Gaji, Belanja, Tagihan"
                                    className="w-full rounded-xl border border-light-gray bg-light-white px-4 py-3 text-light-black outline-none focus:border-light-primary-blue focus:ring-2 focus:ring-light-primary-blue/20 dark:border-dark-gray dark:bg-dark-white-hover dark:text-dark-black dark:focus:border-dark-primary-blue"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-light-black dark:text-dark-black">
                                    Jenis Transaksi
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type: "IN" })}
                                        className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition-all ${
                                            formData.type === "IN"
                                                ? "border-light-primary-green bg-light-primary-green/10 text-light-primary-green ring-2 ring-light-primary-green/20 dark:border-dark-primary-green dark:bg-dark-primary-green/20"
                                                : "border-light-gray bg-white text-gray-500 hover:bg-gray-50 dark:border-dark-gray dark:bg-dark-white-hover dark:text-gray-400"
                                        }`}
                                    >
                                        <ArrowUpCircle size={20} /> Pemasukan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type: "OUT" })}
                                        className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition-all ${
                                            formData.type === "OUT"
                                                ? "border-light-danger bg-light-danger/10 text-light-danger ring-2 ring-light-danger/20 dark:border-dark-danger dark:bg-dark-danger/20"
                                                : "border-light-gray bg-white text-gray-500 hover:bg-gray-50 dark:border-dark-gray dark:bg-dark-white-hover dark:text-gray-400"
                                        }`}
                                    >
                                        <ArrowDownCircle size={20} /> Pengeluaran
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={createMutation.isPending || updateMutation.isPending}
                                className="mt-4 flex w-full items-center justify-center rounded-xl bg-light-primary-blue py-3.5 font-bold text-white shadow-lg transition-all hover:bg-light-primary-blue-hover hover:shadow-xl active:scale-95 disabled:opacity-70 dark:bg-dark-primary-blue dark:hover:bg-dark-primary-blue-hover"
                            >
                                {(createMutation.isPending || updateMutation.isPending) && (
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                )}
                                Simpan
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* --- DELETE MODAL (ANIMATED) --- */}
            <div
                className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity duration-300 ${
                    isDeleteModalOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
                }`}
                onClick={() => setIsDeleteModalOpen(false)}
            >
                <div
                    className={`w-full max-w-sm transform rounded-2xl bg-white p-6 shadow-2xl transition-all duration-300 dark:border dark:border-dark-gray dark:bg-dark-white ${
                        isDeleteModalOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-4 rounded-full bg-light-danger/10 p-4 dark:bg-dark-danger/10">
                            <Trash2 className="h-8 w-8 text-light-danger dark:text-dark-danger" />
                        </div>
                        <h3 className="mb-2 text-xl font-bold text-light-black dark:text-dark-black">
                            Hapus Kategori?
                        </h3>
                        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                            Anda akan menghapus kategori{" "}
                            <span className="font-bold text-light-black dark:text-dark-black">
                                "{selectedCategory?.name}"
                            </span>
                            . Tindakan ini tidak dapat dibatalkan.
                        </p>

                        <div className="flex w-full gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="flex-1 rounded-xl border border-light-gray py-2.5 font-bold text-light-gray-hover hover:bg-light-gray dark:border-dark-gray dark:text-dark-gray-hover dark:hover:bg-dark-gray"
                            >
                                Batal
                            </button>
                            <button
                                onClick={() => selectedCategory && deleteMutation.mutate({ xid: selectedCategory.xid })}
                                disabled={deleteMutation.isPending}
                                className="flex flex-1 items-center justify-center rounded-xl bg-light-danger py-2.5 font-bold text-white shadow-md hover:bg-light-danger-hover disabled:opacity-70 dark:bg-dark-danger dark:hover:bg-dark-danger-hover"
                            >
                                {deleteMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
