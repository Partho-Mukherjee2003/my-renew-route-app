"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Recycle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Center = {
  _id: string;
  name: string;
  address: string;
  areaName: string;
  isActive: boolean;
};

const PAGE_SIZE = 6;

const RecyclingCentersPage = () => {
  const [centers, setCenters] = useState<Center[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Center | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [areaName, setAreaName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<Center | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const loadCenters = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/recycling-centers");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setCenters(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load centers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/admin/recycling-centers")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setCenters(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load centers",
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

  const openAdd = () => {
    setEditing(null);
    setName("");
    setAddress("");
    setAreaName("");
    setIsActive(true);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (center: Center) => {
    setEditing(center);
    setName(center.name);
    setAddress(center.address);
    setAreaName(center.areaName);
    setIsActive(center.isActive);
    setFormError("");
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const res = await apiFetch(
        editing
          ? `/api/admin/recycling-centers/${editing._id}`
          : "/api/admin/recycling-centers",
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify({ name, address, areaName, isActive }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setSuccess(
        editing ? "Recycling center updated." : "Recycling center added.",
      );
      setFormOpen(false);
      await loadCenters();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (center: Center) => {
    try {
      const res = await apiFetch(`/api/admin/recycling-centers/${center._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !center.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update");
      await loadCenters();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteError("");
    try {
      const res = await apiFetch(
        `/api/admin/recycling-centers/${deleting._id}`,
        {
          method: "DELETE",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete");
      setSuccess("Recycling center deleted.");
      setDeleting(null);
      await loadCenters();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const filtered = centers
    .filter((center) =>
      `${center.name} ${center.areaName} ${center.address}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
    .filter((center) =>
      statusFilter === ""
        ? true
        : statusFilter === "active"
          ? center.isActive
          : !center.isActive,
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3.5 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
            Admin
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
            Recycling Centers
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Places where collected waste is processed.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Center
        </button>
      </div>

      {success && (
        <p className="mt-6 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          {success}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B5D54] dark:text-[#CBB8A6]"
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or area..."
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
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white px-6 py-10 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
          No recycling centers found.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} centers
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {paged.map((center) => (
              <article
                key={center._id}
                className="rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DFBFA0]/50 text-[#7A3E26] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]">
                    <Recycle size={22} aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      center.isActive
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {center.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {center.name}
                </h2>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  <MapPin size={15} aria-hidden="true" />
                  {center.address || center.areaName}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(center)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#DFBFA0]/50 px-4 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]"
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(center)}
                    className="cursor-pointer rounded-lg bg-[#DBEAFE] px-4 py-2.5 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:bg-[#BFDBFE]"
                  >
                    {center.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleting(center);
                      setDeleteError("");
                    }}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#FEE2E2] px-4 py-2.5 text-sm font-semibold text-[#991B1B] transition-colors duration-200 hover:bg-[#FECACA]"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Delete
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
              onSubmit={handleSave}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {editing ? "Edit Center" : "Add Center"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label="Close"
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

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="center-name"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Center name
                  </label>
                  <input
                    id="center-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Mirpur Recycling Hub"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="center-address"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Address
                  </label>
                  <input
                    id="center-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Mirpur 10, Dhaka"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="center-area"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Area
                  </label>
                  <input
                    id="center-area"
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    placeholder="Mirpur"
                    className={inputClass}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-medium text-[#2B211C] dark:text-[#F7EFE6]">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[#0C45B0]"
                  />
                  Active center
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving ? "Saving..." : editing ? "Save Changes" : "Add Center"}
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
              <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                Delete this center?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                {deleting.name} will be removed permanently.
              </p>
              {deleteError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {deleteError}
                </p>
              )}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeleting(null)}
                  className="cursor-pointer rounded-lg bg-[#F7EFE6] px-5 py-3 text-sm font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="cursor-pointer rounded-lg bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#7F1D1D]"
                >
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

export default RecyclingCentersPage;
