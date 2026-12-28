"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Sprout, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CROP_CATEGORIES } from "@/lib/batches";
import { toast } from "@/lib/toast";

type CropItem = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
};

type CropFormState = {
  name: string;
  category: string;
  season: string;
  image: string;
  description: string;
  isActive: boolean;
};

const emptyForm: CropFormState = {
  name: "",
  category: CROP_CATEGORIES[0],
  season: "",
  image: "",
  description: "",
  isActive: true,
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy/20 bg-ghost px-3.5 py-2.5 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear";

export default function AdminCropsPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `crops|${reloadKey}`;

  const [state, setState] = useState<{
    key: string;
    crops: CropItem[];
    error: string;
  }>({ key: "", crops: [], error: "" });

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<CropItem | null>(null);
  const [form, setForm] = useState<CropFormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CropItem | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loading = state.key !== requestKey;
  const crops = state.crops;
  const error = loading ? "" : state.error;

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/crops", { auth: false, signal: controller.signal })
      .then((data: CropItem[]) => {
        if (!controller.signal.aborted) {
          setState({
            key: requestKey,
            crops: Array.isArray(data) ? data : [],
            error: "",
          });
        }
      })
      .catch((err: unknown) => {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setState({
          key: requestKey,
          crops: [],
          error:
            err instanceof Error ? err.message : "Failed to load crops.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  function openAddModal() {
    setEditingCrop(null);
    setForm(emptyForm);
    setFormError("");
    setNotice("");
    setActionError("");
    setModalOpen(true);
  }

  function openEditModal(crop: CropItem) {
    setEditingCrop(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      season: crop.season ?? "",
      image: crop.image ?? "",
      description: crop.description ?? "",
      isActive: Boolean(crop.isActive),
    });
    setFormError("");
    setNotice("");
    setActionError("");
    setModalOpen(true);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Crop name is required.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingCrop) {
        await apiFetch(`/api/crops/${editingCrop._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: form.name.trim(),
            category: form.category,
            season: form.season.trim(),
            image: form.image.trim(),
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        setNotice("Crop updated successfully.");
        toast.success("Crop updated successfully.");
      } else {
        await apiFetch("/api/crops", {
          method: "POST",
          body: JSON.stringify({
            name: form.name.trim(),
            category: form.category,
            season: form.season.trim(),
            image: form.image.trim(),
            description: form.description.trim(),
            isActive: form.isActive,
          }),
        });
        setNotice("Crop added successfully.");
        toast.success("Crop added successfully.");
      }

      setModalOpen(false);
      setReloadKey((key) => key + 1);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save crop.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(crop: CropItem) {
    setNotice("");
    setActionError("");

    try {
      await apiFetch(`/api/crops/${crop._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      const msg = !crop.isActive
        ? `${crop.name} activated.`
        : `${crop.name} deactivated.`;
      setNotice(msg);
      toast.success(msg);
      setReloadKey((key) => key + 1);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update crop status.";
      setActionError(msg);
      toast.error(msg);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;

    setDeleteSubmitting(true);
    setDeleteError("");
    setNotice("");
    setActionError("");

    try {
      await apiFetch(`/api/crops/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setDeleteTarget(null);
      setNotice("Crop deleted successfully.");
      toast.success("Crop deleted successfully.");
      setReloadKey((key) => key + 1);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete crop.";
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Manage Crops
          </h1>
          <p className="mt-1 text-sm text-navy/65">
            Create, edit, activate, or deactivate master crop records.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/85"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Crop
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
        >
          {notice}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading crops...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      ) : crops.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white px-6 py-12 text-center text-sm text-navy/60">
          No crops found. Click &quot;Add Crop&quot; to create the first one.
        </div>
      ) : (
        <>
          <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                  <tr>
                    <th className="px-5 py-4">Image</th>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Season</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {crops.map((crop) => (
                    <tr key={crop._id}>
                      <td className="px-5 py-4">
                        <div className="h-12 w-12 overflow-hidden rounded-xl bg-navy/10">
                          {crop.image ? (
                            <img
                              src={crop.image}
                              alt={crop.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Sprout
                                className="h-5 w-5 text-navy/45"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy">
                        {crop.name}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-navy/5 px-2.5 py-0.5 text-xs font-semibold text-navy">
                          {crop.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {crop.season || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            crop.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {crop.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(crop)}
                            className="inline-flex items-center gap-1 rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-pear/40"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(crop)}
                            className="rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-navy/5"
                          >
                            {crop.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setDeleteTarget(crop);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:hidden">
            {crops.map((crop) => (
              <div
                key={crop._id}
                className="rounded-2xl border border-navy/10 bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-navy/10">
                    {crop.image ? (
                      <img
                        src={crop.image}
                        alt={crop.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Sprout
                          className="h-6 w-6 text-navy/45"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy">{crop.name}</p>
                    <p className="text-xs text-navy/60">
                      {crop.category}
                      {crop.season ? ` · ${crop.season}` : ""}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      crop.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {crop.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-navy/10 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(crop)}
                    className="rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(crop)}
                    className="rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy"
                  >
                    {crop.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setDeleteTarget(crop);
                    }}
                    className="rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-navy/10 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="crop-modal-title"
                className="text-xl font-bold tracking-tight text-navy"
              >
                {editingCrop ? "Edit Crop" : "Add Crop"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 text-navy hover:bg-navy/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="crop-name"
                  className="block text-sm font-semibold text-navy"
                >
                  Crop Name *
                </label>
                <input
                  id="crop-name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="e.g. Himsagar Mango"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="crop-category"
                    className="block text-sm font-semibold text-navy"
                  >
                    Category *
                  </label>
                  <select
                    id="crop-category"
                    value={form.category}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        category: event.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    {CROP_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="crop-season"
                    className="block text-sm font-semibold text-navy"
                  >
                    Season
                  </label>
                  <input
                    id="crop-season"
                    type="text"
                    value={form.season}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        season: event.target.value,
                      }))
                    }
                    placeholder="e.g. May to July"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="crop-image"
                  className="block text-sm font-semibold text-navy"
                >
                  Image URL
                </label>
                <input
                  id="crop-image"
                  type="url"
                  value={form.image}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, image: event.target.value }))
                  }
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="crop-description"
                  className="block text-sm font-semibold text-navy"
                >
                  Description
                </label>
                <textarea
                  id="crop-description"
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Short description about this crop"
                  className={inputClass}
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-navy">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      isActive: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-navy/30 accent-navy"
                />
                Active (available for new harvest batches)
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-full border border-navy/20 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-pear px-6 py-2.5 text-sm font-semibold text-navy hover:bg-pear/85 disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingCrop
                      ? "Save Changes"
                      : "Create Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-navy">Delete Crop</h2>
            <p className="mt-2 text-sm text-navy/70">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-navy">
                {deleteTarget.name}
              </span>
              ? Crops used by any batch cannot be deleted.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteSubmitting}
                className="rounded-full border border-navy/20 px-5 py-2 text-sm font-semibold text-navy hover:bg-navy/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleteSubmitting}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteSubmitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
