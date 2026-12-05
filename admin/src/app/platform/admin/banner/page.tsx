"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Images,
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  Upload,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import Pagination from "@/components/Admin/Pagination";

import {
  type HeroBanner as Banner,
  useGetAdminHeroBannersQuery,
  useAddHeroBannerMutation,
  useUpdateHeroBannerMutation,
  useDeleteHeroBannerMutation,
} from "@/store/api/heroBannerApi";

type BannerRecord = Banner & {
  bannerType?: "dynamic" | "imageOnly";
  bannerLink?: string;
};

type BannerForm = {
  bannerType: "dynamic" | "imageOnly";
  bannerLink: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  order: number;
  isActive: "true" | "false";
};

const DEFAULT_FORM: BannerForm = {
  bannerType: "dynamic",
  bannerLink: "/sarees",
  eyebrow: "",
  title: "",
  description: "",
  primaryButtonText: "Shop Sarees",
  primaryButtonLink: "/sarees",
  secondaryButtonText: "Shop New Arrivals",
  secondaryButtonLink: "/sarees",
  order: 0,
  isActive: "true",
};
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
function getError(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const e = error as {
      data?: { message?: string };
      error?: string;
      message?: string;
    };
    return e.data?.message || e.error || e.message || "Request failed";
  }
  return "Something went wrong";
}

export default function BannerPage() {
  const {
    data: bannerResponse,
    isLoading: loading,
    isError,
    error: queryError,
  } = useGetAdminHeroBannersQuery();
  const banners = (bannerResponse?.data ?? []) as BannerRecord[];
  const [addHeroBanner] = useAddHeroBannerMutation();
  const [updateHeroBanner] = useUpdateHeroBannerMutation();
  const [deleteHeroBanner] = useDeleteHeroBannerMutation();
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editing, setEditing] = useState<BannerRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<BannerRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const itemsPerPage = 5;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<BannerForm>({
    defaultValues: DEFAULT_FORM,
  });

  const bannerType = watch("bannerType");

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  useEffect(() => {
    if (!showForm && !deleting) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [showForm, deleting]);

  const closeForm = () => {
    if (busy) return;
    setShowForm(false);
    setEditing(null);
    setImageFile(null);
    setPreview(null);
    setFormError("");
    reset(DEFAULT_FORM);
    if (fileRef.current) fileRef.current.value = "";
  };

  const openAdd = () => {
    setEditing(null);
    setImageFile(null);
    setPreview(null);
    setFormError("");
    reset({
      ...DEFAULT_FORM,
      order: banners.length ? Math.max(...banners.map((b) => b.order)) + 1 : 0,
    });
    if (fileRef.current) fileRef.current.value = "";
    setShowForm(true);
  };

  const openEdit = (banner: BannerRecord) => {
    setEditing(banner);
    setImageFile(null);
    setPreview(null);
    setFormError("");
    reset({
      bannerType: banner.bannerType === "imageOnly" ? "imageOnly" : "dynamic",
      bannerLink: banner.bannerLink || "/sarees",
      eyebrow: banner.eyebrow || "",
      title: banner.title || "",
      description: banner.description || "",
      primaryButtonText: banner.primaryButtonText ?? "Shop Sarees",
      primaryButtonLink: banner.primaryButtonLink ?? "/sarees",
      secondaryButtonText: banner.secondaryButtonText ?? "Shop New Arrivals",
      secondaryButtonLink: banner.secondaryButtonLink ?? "/sarees",
      order: banner.order ?? 0,
      isActive: banner.isActive ? "true" : "false",
    });
    setShowForm(true);
  };

  const onImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError("Only JPG, PNG and WebP images are supported.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE) {
      setFormError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFormError("");
    setImageFile(file);
  };

  const onSave = async (values: BannerForm) => {
    if (!editing && !imageFile) {
      setFormError("Please select a banner image.");
      return;
    }
    const internalPath = /^\/(?!\/)[^\s\\]*$/;
    if (values.bannerType === "imageOnly") {
      if (!internalPath.test(values.bannerLink)) {
        setFormError("Banner link must be an internal path such as /sarees.");
        return;
      }
    } else {
      if (!values.title.trim()) {
        setFormError("Title is required for dynamic banners.");
        return;
      }
      if (
        (values.primaryButtonText &&
          !internalPath.test(values.primaryButtonLink)) ||
        (values.secondaryButtonText &&
          !internalPath.test(values.secondaryButtonLink))
      ) {
        setFormError("Button links must be internal paths such as /sarees.");
        return;
      }
    }
    try {
      setBusy(true);
      setFormError("");
      const body = new FormData();
      (Object.keys(values) as (keyof BannerForm)[]).forEach((key) => {
        body.append(key, String(values[key]));
      });
      if (values.bannerType === "imageOnly") {
        body.set("title", "");
        body.set("eyebrow", "");
        body.set("description", "");
        body.set("primaryButtonText", "");
        body.set("secondaryButtonText", "");
      }
      if (imageFile) body.append("image", imageFile);
      if (editing) {
        await updateHeroBanner({ id: editing._id, data: body }).unwrap();
      } else {
        await addHeroBanner(body).unwrap();
      }
      setShowForm(false);
      setEditing(null);
      setImageFile(null);
      setPreview(null);
      reset(DEFAULT_FORM);
      setNotice(
        editing
          ? "Banner updated successfully."
          : "Banner created successfully.",
      );
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const updateBanner = async (
    banner: BannerRecord,
    values: Record<string, string>,
  ) => {
    try {
      setBusyId(banner._id);
      setError("");
      const body = new FormData();
      Object.entries(values).forEach(([key, value]) => body.append(key, value));
      await updateHeroBanner({ id: banner._id, data: body }).unwrap();
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      setBusy(true);
      setDeleteError("");
      await deleteHeroBanner(deleting._id).unwrap();
      setDeleting(null);
      setNotice("Banner deleted successfully.");
    } catch (err) {
      setDeleteError(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const fetchError = isError ? getError(queryError) : error;
  const filtered = banners.filter((b) =>
    `${b.title || ""} ${b.eyebrow || ""} ${b.description || ""} ${b.bannerType || "dynamic"}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const safePage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (safePage - 1) * itemsPerPage;
  const visible = filtered.slice(startIndex, startIndex + itemsPerPage);
  const activeCount = banners.filter((b) => b.isActive).length;

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Homepage Management
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Manage Banners
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Upload, edit, activate and arrange homepage hero banners.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Add Banner
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Banners",
              count: banners.length,
              Icon: Images,
              cls: "bg-blue-50 text-blue-600",
            },
            {
              label: "Active Banners",
              count: activeCount,
              Icon: CheckCircle2,
              cls: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Inactive Banners",
              count: banners.length - activeCount,
              Icon: XCircle,
              cls: "bg-red-50 text-red-600",
            },
          ].map(({ label, count, Icon, cls }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {loading ? "…" : count}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${cls}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search banners..."
              className={`${inputClass} pl-10`}
            />
          </div>
          <p className="text-sm text-slate-500">
            Showing {filtered.length ? startIndex + 1 : 0}–
            {Math.min(startIndex + itemsPerPage, filtered.length)} of{" "}
            {filtered.length} banners
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {fetchError}
          </div>
        )}
        {notice && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
          >
            {notice}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-72 items-center justify-center rounded-2xl border bg-white">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : !visible.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Images className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 font-semibold text-slate-900">
              {search ? "No matching banners" : "No banners yet"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try a different search."
                : "Create your first homepage banner."}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px]">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    {[
                      "Banner",
                      "Description",
                      "Order",
                      "Status",
                      "Created",
                      "Actions",
                    ].map((h) => (
                      <th key={h} className="px-5 py-4">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((banner) => (
                    <tr key={banner._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={banner.image}
                            alt={banner.title || "Promotional banner"}
                            className="h-16 w-28 rounded-lg border object-cover"
                          />
                          <div className="max-w-56">
                            <p className="font-semibold text-slate-900">
                              {banner.title || "Image-only banner"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {banner.eyebrow}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-64 px-5 py-4 text-sm text-slate-500">
                        <p className="line-clamp-2">
                          {banner.description || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <span className="w-8 text-center text-sm font-semibold">
                            {banner.order}
                          </span>
                          <div className="flex flex-col">
                            <button
                              aria-label={`Increase order for ${banner.title}`}
                              disabled={busyId === banner._id}
                              onClick={() =>
                                void updateBanner(banner, {
                                  order: String(banner.order + 1),
                                })
                              }
                              className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              aria-label={`Decrease order for ${banner.title}`}
                              disabled={
                                busyId === banner._id || banner.order <= 0
                              }
                              onClick={() =>
                                void updateBanner(banner, {
                                  order: String(banner.order - 1),
                                })
                              }
                              className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                            >
                              <ArrowDown size={14} />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          disabled={busyId === banner._id}
                          onClick={() =>
                            void updateBanner(banner, {
                              isActive: String(!banner.isActive),
                            })
                          }
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${banner.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                        >
                          {banner.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {banner.createdAt
                          ? new Date(banner.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(banner)}
                            className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-100"
                          >
                            <Pencil size={15} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setDeleting(banner);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </main>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="banner-form-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="max-h-[calc(100vh-3rem)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-5">
              <div>
                <h2 id="banner-form-title" className="text-lg font-bold">
                  {editing ? "Edit Banner" : "Add Banner"}
                </h2>
                <p className="text-sm text-slate-500">
                  Homepage hero slide information
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={closeForm}
                aria-label="Close"
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSave)}>
              <div className="space-y-5 px-6 py-6">
                {formError && (
                  <div
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {formError}
                  </div>
                )}
                <div>
                  <label htmlFor="banner-image" className={labelClass}>
                    Banner Image{" "}
                    {!editing && <span className="text-red-600">*</span>}
                  </label>
                  {(preview || editing?.image) && (
                    <img
                      src={preview || editing?.image}
                      alt="Banner preview"
                      className="mb-3 aspect-[16/7] w-full rounded-lg border object-cover"
                    />
                  )}
                  <input
                    id="banner-image"
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onImageChange}
                    disabled={busy}
                    className="block w-full rounded-lg border p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-2"
                  />
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                    <Upload size={13} /> Recommended 1920 × 840 px ·
                    JPG/PNG/WebP · max 5 MB.{" "}
                    {editing ? "Leave empty to keep current image." : ""}
                  </p>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setPreview(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="mt-2 text-xs font-semibold text-red-600"
                    >
                      Remove selected image
                    </button>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Banner Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm">
                      <input
                        type="radio"
                        value="dynamic"
                        {...register("bannerType")}
                      />
                      Dynamic Banner
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm">
                      <input
                        type="radio"
                        value="imageOnly"
                        {...register("bannerType")}
                      />
                      Image-Only Banner
                    </label>
                  </div>
                </div>
                {bannerType === "imageOnly" ? (
                  <div>
                    <label className={labelClass}>Click-through Link *</label>
                    <input
                      {...register("bannerLink")}
                      className={inputClass}
                      placeholder="/sarees"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      The entire image is clickable. Include all promotional
                      text in the artwork.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Eyebrow</label>
                        <input
                          maxLength={120}
                          {...register("eyebrow")}
                          className={inputClass}
                          placeholder="Silk • Luxury • Tradition"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Title *</label>
                        <input
                          maxLength={160}
                          {...register("title", {
                            validate: (value) =>
                              bannerType !== "dynamic" ||
                              !!value.trim() ||
                              "Title is required",
                          })}
                          className={inputClass}
                          placeholder="Discover Your Perfect Saree"
                        />
                        {errors.title && (
                          <p className="mt-1 text-xs text-red-600">
                            {errors.title.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={3}
                        maxLength={600}
                        {...register("description")}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Primary Button Text
                        </label>
                        <input
                          {...register("primaryButtonText")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Primary Button Link
                        </label>
                        <input
                          {...register("primaryButtonLink")}
                          className={inputClass}
                          placeholder="/sarees"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Secondary Button Text
                        </label>
                        <input
                          {...register("secondaryButtonText")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Secondary Button Link
                        </label>
                        <input
                          {...register("secondaryButtonLink")}
                          className={inputClass}
                          placeholder="/sarees"
                        />
                      </div>
                    </div>
                  </>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Display Order</label>
                    <input
                      type="number"
                      min={0}
                      {...register("order", { valueAsNumber: true, min: 0 })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Status</label>
                    <select {...register("isActive")} className={inputClass}>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 border-t bg-slate-50 px-6 py-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={closeForm}
                  className="rounded-lg border px-4 py-2.5 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {busy ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : editing ? (
                    <Pencil size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {busy
                    ? "Saving..."
                    : editing
                      ? "Update Banner"
                      : "Create Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-banner-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={24} />
              </div>
              <h2 id="delete-banner-title" className="mt-5 text-xl font-bold">
                Delete Banner?
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Delete <strong>{deleting.title}</strong> permanently? This
                action cannot be undone.
              </p>
              {deleteError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {deleteError}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3 border-t bg-slate-50 px-6 py-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleting(null)}
                className="rounded-lg border px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void confirmDelete()}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                {busy ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
