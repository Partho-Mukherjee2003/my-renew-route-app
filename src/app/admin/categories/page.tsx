"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
  isActive: boolean;
};

const emptyForm = {
  name: "",
  description: "",
  image: "",
  pricePerKg: "",
  acceptedExamples: "",
  isActive: true,
};

const PAGE_SIZE = 5;

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [viewing, setViewing] = useState<Category | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/categories");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setCategories(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load categories",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/admin/categories")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load categories",
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const openAddForm = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEditForm = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description,
      image: category.image,
      pricePerKg: String(category.pricePerKg),
      acceptedExamples: category.acceptedExamples.join(", "),
      isActive: category.isActive,
    });
    setFormError("");
    setFormOpen(true);
  };

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be smaller than 5 MB.");
      return;
    }
    setFormError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error("Image upload failed");
      setForm((prev) => ({
        ...prev,
        image: data.data.display_url || data.data.url,
      }));
    } catch {
      setFormError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.image.trim()) {
      setFormError("Upload a category image or paste an image link.");
      return;
    }
    setSaving(true);
    setFormError("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      pricePerKg: Number(form.pricePerKg),
      acceptedExamples: form.acceptedExamples
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      isActive: form.isActive,
    };

    try {
      const res = editing
        ? await apiFetch(`/api/admin/categories/${editing._id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiFetch("/api/admin/categories", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setFormOpen(false);
      await loadCategories();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save category",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (category: Category) => {
    const res = await apiFetch(`/api/admin/categories/${category._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !category.isActive }),
    });
    if (res.ok) await loadCategories();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const res = await apiFetch(`/api/admin/categories/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete");
      setDeleting(null);
      await loadCategories();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete category",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const filtered = categories
    .filter((category) =>
      category.name.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((category) =>
      statusFilter === ""
        ? true
        : statusFilter === "active"
          ? category.isActive
          : !category.isActive,
    )
    .sort((a, b) => {
      if (sort === "price-high") return b.pricePerKg - a.pricePerKg;
      if (sort === "price-low") return a.pricePerKg - b.pricePerKg;
      return a.name.localeCompare(b.name);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
            Admin
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
            Waste Categories
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Add, edit or deactivate categories. Changes appear on the website
            instantly.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Category
        </button>
      </div>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B5D54] dark:text-[#CBB8A6]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search categories..."
            className={`${inputClass} pl-11`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer lg:w-44`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer lg:w-52`}
          aria-label="Sort categories"
        >
          <option value="name">Name A–Z</option>
          <option value="price-high">Price: high to low</option>
          <option value="price-low">Price: low to high</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
            />
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white px-6 py-10 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
          No categories found.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} categories
          </p>
          <div className="mt-4 space-y-4">
            {paged.map((category) => (
              <article
                key={category._id}
                className="flex flex-col gap-4 rounded-3xl border border-[#E7D8C8] bg-white p-5 sm:flex-row sm:items-center dark:border-[#4A3328] dark:bg-[#2B1B14]"
              >
                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:w-32">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      {category.name}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        category.isActive
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEE2E2] text-[#991B1B]"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                    <span className="text-sm font-bold text-[#0C45B0] dark:text-[#8FB3FF]">
                      ৳{category.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                    {category.description}
                  </p>
                  <p className="mt-1 text-sm text-[#7A3E26] dark:text-[#DFBFA0]">
                    {category.acceptedExamples.join(" · ")}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setViewing(category)}
                    aria-label={`View ${category.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#DBEAFE] text-[#0C45B0] transition-colors duration-200 hover:bg-[#BFDBFE]"
                  >
                    <Eye size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(category)}
                    className="cursor-pointer rounded-lg border border-[#E7D8C8] px-3.5 py-2.5 text-sm font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
                  >
                    {category.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(category)}
                    aria-label={`Edit ${category.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#DFBFA0]/50 text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]"
                  >
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setDeleting(category);
                    }}
                    aria-label={`Delete ${category.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#FEE2E2] text-[#991B1B] transition-colors duration-200 hover:bg-[#FECACA]"
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    className={`h-11 w-11 cursor-pointer rounded-lg text-sm font-bold transition-colors duration-200 ${
                      pageNumber === currentPage
                        ? "bg-[#0C45B0] text-white"
                        : "border border-[#E7D8C8] bg-white text-[#7A3E26] hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {viewing && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setViewing(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg animate-[fadeUp_0.35s_ease_both] overflow-hidden rounded-3xl bg-white dark:bg-[#2B1B14]"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={viewing.image}
                  alt={viewing.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 512px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  aria-label="Close"
                  className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2B211C]/70 text-white transition-colors duration-200 hover:bg-[#991B1B]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="p-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {viewing.name}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      viewing.isActive
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {viewing.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="font-bold text-[#0C45B0] dark:text-[#8FB3FF]">
                    ৳{viewing.pricePerKg}/kg
                  </span>
                </div>
                <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                  {viewing.description}
                </p>
                <p className="mt-3 text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
                  Accepted: {viewing.acceptedExamples.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setFormOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-6 sm:p-8 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {editing ? "Edit Category" : "Add Category"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label="Close form"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {formError}
                </p>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Category name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Plastic Waste"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="What happens to this waste after collection?"
                    className={`${inputClass} resize-none`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Category image
                  </label>
                  {form.image ? (
                    <div className="relative overflow-hidden rounded-2xl">
                      <Image
                        src={form.image}
                        alt="Category preview"
                        width={640}
                        height={360}
                        className="h-44 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, image: "" })}
                        aria-label="Remove category image"
                        className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2B211C]/70 text-white transition-colors duration-200 hover:bg-[#991B1B]"
                      >
                        <X size={18} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFBFA0] bg-[#F7EFE6] px-4 py-6 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:border-[#0C45B0] hover:text-[#0C45B0] dark:bg-[#201511] dark:text-[#DFBFA0]">
                      {uploading ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <ImagePlus size={18} aria-hidden="true" />
                      )}
                      {uploading
                        ? "Uploading to ImgBB..."
                        : "Click to upload image"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadImage(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    placeholder="Or paste ImgBB direct link"
                    className={`${inputClass} mt-3`}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      Price per kg (৳)
                    </label>
                    <input
                      required
                      type="number"
                      min={0}
                      step="any"
                      value={form.pricePerKg}
                      onChange={(e) =>
                        setForm({ ...form, pricePerKg: e.target.value })
                      }
                      placeholder="30"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      Status
                    </label>
                    <select
                      value={form.isActive ? "active" : "inactive"}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          isActive: e.target.value === "active",
                        })
                      }
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Accepted examples (comma diye alada koro)
                  </label>
                  <input
                    value={form.acceptedExamples}
                    onChange={(e) =>
                      setForm({ ...form, acceptedExamples: e.target.value })
                    }
                    placeholder="Bottles, Containers, Bags"
                    className={inputClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || uploading}
                className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Add Category"}
              </button>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setDeleting(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 text-center dark:bg-[#2B1B14]"
            >
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
                <Trash2 size={24} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                Delete {deleting.name}?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                This cannot be undone. If requests already use this category,
                deactivate it instead.
              </p>
              {deleteError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {deleteError}
                </p>
              )}
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeleting(null)}
                  className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-4 py-3 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-4 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleteLoading && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
