"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Operator = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  isActive: boolean;
};

type OperatorDetails = {
  operator: Operator;
  stats: {
    totalAssigned: number;
    scheduled: number;
    collected: number;
    completed: number;
    totalCollectedKg: number;
    totalRevenue: number;
  };
  requests: {
    _id: string;
    requestNumber: string;
    customerName: string;
    areaName: string;
    status: string;
    finalFee: number | null;
    estimatedFee: number;
  }[];
};

const emptyForm = { name: "", email: "", phone: "", password: "" };
const PAGE_SIZE = 6;

const AdminOperatorsPage = () => {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Operator | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleting, setDeleting] = useState<Operator | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [details, setDetails] = useState<OperatorDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadOperators = useCallback(async () => {
    try {
      const res = await apiFetch("/api/admin/operators");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setOperators(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load operators");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/admin/operators")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setOperators(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load operators",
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
    setSuccess("");
    setFormOpen(true);
  };

  const openEditForm = (operator: Operator) => {
    setEditing(operator);
    setForm({
      name: operator.name,
      email: operator.email,
      phone: operator.phone,
      password: "",
    });
    setFormError("");
    setSuccess("");
    setFormOpen(true);
  };

  const openDetails = async (operator: Operator) => {
    setDetailsLoading(true);
    try {
      const res = await apiFetch(
        `/api/admin/operators/${operator._id}/details`,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load details");
      setDetails(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load operator details",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const res = editing
        ? await apiFetch(`/api/admin/operators/${editing._id}`, {
            method: "PATCH",
            body: JSON.stringify({ name: form.name, phone: form.phone }),
          })
        : await apiFetch("/api/admin/operators", {
            method: "POST",
            body: JSON.stringify(form),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setFormOpen(false);
      setSuccess(
        editing
          ? "Operator updated successfully."
          : "Operator created. Share the email and temporary password with them.",
      );
      await loadOperators();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save operator",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (operator: Operator) => {
    const res = await apiFetch(`/api/admin/operators/${operator._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !operator.isActive }),
    });
    if (res.ok) await loadOperators();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    setDeleteError("");
    const res = await apiFetch(`/api/admin/operators/${deleting._id}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    setDeleteLoading(false);
    if (res.ok) {
      setDeleting(null);
      await loadOperators();
    } else {
      setDeleteError(data.message || "Failed to delete operator");
    }
  };

  const filtered = operators.filter(
    (operator) =>
      operator.name.toLowerCase().includes(search.toLowerCase()) ||
      operator.email.toLowerCase().includes(search.toLowerCase()),
  );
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
            Operators
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Only admins can create operator accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Plus size={18} aria-hidden="true" />
          Add Operator
        </button>
      </div>

      {success && (
        <p className="mt-6 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          {success}
        </p>
      )}

      <div className="relative mt-8 max-w-md">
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
          placeholder="Search operators..."
          className={`${inputClass} pl-11`}
        />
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
      ) : error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white px-6 py-10 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
          No operators yet. Add your first operator.
        </p>
      ) : (
        <>
          <p className="mt-6 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} operators
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {paged.map((operator) => (
              <article
                key={operator._id}
                className="flex flex-col rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
              >
                <div className="flex items-start justify-between gap-3">
                  {operator.image ? (
                    <Image
                      src={operator.image}
                      alt={operator.name}
                      width={52}
                      height={52}
                      className="h-[52px] w-[52px] rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#7A3E26] text-lg font-bold text-white">
                      {operator.name?.trim()[0]?.toUpperCase() || "O"}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      operator.isActive
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {operator.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                  {operator.name}
                </h2>
                <p className="mt-1.5 flex items-center gap-2 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  <Mail size={15} aria-hidden="true" />
                  {operator.email}
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  <Phone size={15} aria-hidden="true" />
                  {operator.phone || "No phone"}
                </p>
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openDetails(operator)}
                    disabled={detailsLoading}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#7A3E26] px-3 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Eye size={15} aria-hidden="true" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(operator)}
                    className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-3 py-2.5 text-sm font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
                  >
                    {operator.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(operator)}
                    aria-label={`Edit ${operator.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#DFBFA0]/50 text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]"
                  >
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleting(operator);
                      setDeleteError("");
                    }}
                    aria-label={`Delete ${operator.name}`}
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

      {details && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setDetails(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {details.operator.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {details.operator.email} ·{" "}
                    {details.operator.phone || "No phone"} ·{" "}
                    {details.operator.isActive ? "Active" : "Inactive"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetails(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["Assigned", details.stats.totalAssigned],
                  ["Scheduled", details.stats.scheduled],
                  ["Collected", details.stats.collected],
                  ["Completed", details.stats.completed],
                  ["Collected kg", details.stats.totalCollectedKg],
                  ["Revenue", `৳${details.stats.totalRevenue}`],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl bg-[#F7EFE6] p-4 text-center dark:bg-[#201511]"
                  >
                    <p className="text-xl font-extrabold text-[#7A3E26] dark:text-[#DFBFA0]">
                      {value}
                    </p>
                    <p className="mt-1 text-xs font-semibold tracking-wide text-[#6B5D54] uppercase dark:text-[#CBB8A6]">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              <h3 className="mt-6 font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                Assigned Requests
              </h3>
              {details.requests.length === 0 ? (
                <p className="mt-3 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  No requests assigned yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {details.requests.map((request) => (
                    <div
                      key={request._id}
                      className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm dark:bg-[#201511]"
                    >
                      <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                        {request.requestNumber}
                      </strong>
                      <span className="text-[#6B5D54] dark:text-[#CBB8A6]">
                        {request.customerName} · {request.areaName}
                      </span>
                      <span className="ml-auto rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-bold text-[#0C45B0]">
                        {request.status.replaceAll("_", " ")}
                      </span>
                      <strong className="text-[#0C45B0] dark:text-[#8FB3FF]">
                        ৳{request.finalFee ?? request.estimatedFee}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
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
              className="w-full max-w-lg animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-6 sm:p-8 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {editing ? "Edit Operator" : "Add Operator"}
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
                    Full name
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Operator name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    disabled={!!editing}
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="operator@example.com"
                    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Phone
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </div>
                {!editing && (
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      Temporary password
                    </label>
                    <div className="relative">
                      <input
                        required
                        type={showPassword ? "text" : "password"}
                        minLength={8}
                        value={form.password}
                        onChange={(e) =>
                          setForm({ ...form, password: e.target.value })
                        }
                        placeholder="Minimum 8 characters"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                        className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#6B5D54] transition-colors duration-200 hover:bg-[#F7EFE6] dark:text-[#CBB8A6] dark:hover:bg-[#201511]"
                      >
                        {showPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Operator"}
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
                This cannot be undone. If this operator has collection records,
                deactivate them instead.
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

export default AdminOperatorsPage;
