"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type ServiceArea = {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
};

const emptyForm = { name: "", city: "Dhaka", description: "", isActive: true };
const PAGE_SIZE = 6;

const AdminAreasPage = () => {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<ServiceArea | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadAreas = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/areas");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setAreas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load areas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/admin/areas")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setAreas(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load areas");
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

  const openEditForm = (area: ServiceArea) => {
    setEditing(area);
    setForm({
      name: area.name,
      city: area.city,
      description: area.description || "",
      isActive: area.isActive,
    });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const res = editing
        ? await apiFetch(`/api/admin/areas/${editing._id}`, {
            method: "PATCH",
            body: JSON.stringify(form),
          })
        : await apiFetch("/api/admin/areas", {
            method: "POST",
            body: JSON.stringify(form),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setFormOpen(false);
      await loadAreas();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save area");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (area: ServiceArea) => {
    const res = await apiFetch(`/api/admin/areas/${area._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !area.isActive }),
    });
    if (res.ok) await loadAreas();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    setDeleteError("");
    const res = await apiFetch(`/api/admin/areas/${deleting._id}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    setDeleteLoading(false);
    if (res.ok) {
      setDeleting(null);
      await loadAreas();
    } else {
      setDeleteError(data.message || "Failed to delete area");
    }
  };

  const filtered = areas
    .filter(
      (area) =>
        area.name.toLowerCase().includes(search.toLowerCase()) ||
        area.city.toLowerCase().includes(search.toLowerCase()),
    )
    .filter((area) =>
      statusFilter === ""
        ? true
        : statusFilter === "active"
          ? area.isActive
          : !area.isActive,
    )
    .sort((a, b) => a.name.localeCompare(b.name));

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
            Service Areas
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Customers can request pickups only from active areas.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Area
        </button>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
            placeholder="Search areas..."
            className={`${inputClass} pl-11`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer sm:w-44`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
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
          No service areas found.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} areas
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {paged.map((area) => (
              <article
                key={area._id}
                className="flex flex-col rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DFBFA0]/50 text-[#7A3E26] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]">
                    <MapPin size={20} aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      area.isActive
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {area.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                  {area.name}
                </h2>
                <p className="text-sm font-medium text-[#0C45B0] dark:text-[#8FB3FF]">
                  {area.city}
                </p>
                <p className="mt-1.5 flex-1 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                  {area.description}
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(area)}
                    className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-3 py-2.5 text-sm font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
                  >
                    {area.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(area)}
                    aria-label={`Edit ${area.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#DFBFA0]/50 text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]"
                  >
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleting(area);
                      setDeleteError("");
                    }}
                    aria-label={`Delete ${area.name}`}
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

      {formOpen && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setFormOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-6 sm:p-8 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {editing ? "Edit Service Area" : "Add Service Area"}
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
                    Area name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Mirpur"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    City / District
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Dhaka"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Short description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Which parts does this area cover?"
                    className={`${inputClass} resize-none`}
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

              <button
                type="submit"
                disabled={saving}
                className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving ? "Saving..." : editing ? "Save Changes" : "Add Area"}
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
                This cannot be undone. If requests already use this area,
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

export default AdminAreasPage;
