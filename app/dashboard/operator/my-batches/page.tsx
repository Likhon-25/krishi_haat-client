"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/toast";

const districts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const statusClass: Record<string, string> = {
  open: "bg-green-100 text-green-700",
  dispatched: "bg-amber-100 text-amber-700",
  delivered: "bg-blue-100 text-blue-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const statusLabel: Record<string, string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const editClass =
  "rounded-full border border-navy/20 px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-pear/40";
const deleteClass =
  "rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50";
const dispatchClass =
  "rounded-full border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-50";
const deliverClass =
  "rounded-full border border-blue-300 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50";
const cancelClass =
  "rounded-full border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100";
const viewOrdersClass =
  "rounded-full bg-pear px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-pear/90";
const inputClass =
  "mt-2 w-full rounded-xl border border-navy/20 bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear disabled:cursor-not-allowed";
const errorClass = "mt-1.5 text-xs font-medium text-red-600";
const primaryButtonClass =
  "rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60";
const dangerButtonClass =
  "rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

type Batch = {
  _id: string;
  cropId: string;
  cropName: string;
  category: string;
  image?: string;
  title: string;
  description?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

type ConfirmAction = {
  type: "delete" | "status";
  batch: Batch;
  status?: "dispatched" | "delivered" | "cancelled";
};

type CropOption = {
  _id: string;
  name: string;
  category: string;
  isActive?: boolean;
};

type EditForm = {
  cropId: string;
  title: string;
  description: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrder: string;
  deliveryCharge: string;
};

type EditErrors = Partial<Record<keyof EditForm, string>>;

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [editBatch, setEditBatch] = useState<Batch | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [editErrors, setEditErrors] = useState<EditErrors>({});
  const [editError, setEditError] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [crops, setCrops] = useState<CropOption[]>([]);

  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [confirmError, setConfirmError] = useState("");
  const [confirmSubmitting, setConfirmSubmitting] = useState(false);

  useEffect(() => {
    apiFetch("/api/batches/my")
      .then((data) => setBatches(data))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Failed to load batches.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    apiFetch("/api/crops")
      .then((data) => setCrops(Array.isArray(data) ? data : []))
      .catch(() => {
        // The edit form falls back to the batch's current crop if crops fail to load.
      });
  }, []);

  const activeCrops = crops.filter((crop) => crop.isActive !== false);

  async function refreshBatches() {
    try {
      const data = await apiFetch("/api/batches/my");
      setBatches(data);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to load batches.",
      );
    }
  }

  async function openEdit(batch: Batch) {
    setSuccessMessage("");
    setActionError("");
    setEditErrors({});
    setEditError("");
    setEditBatch(null);
    setEditForm(null);

    try {
      const fresh = (await apiFetch(`/api/batches/${batch._id}`)) as Batch;
      const harvestDate = fresh.harvestDate
        ? new Date(fresh.harvestDate).toISOString().slice(0, 10)
        : "";

      setEditBatch(fresh);
      setEditForm({
        cropId: fresh.cropId ?? "",
        title: fresh.title ?? "",
        description: fresh.description ?? "",
        district: fresh.district ?? "",
        harvestDate,
        totalKg: String(fresh.totalKg),
        pricePerKg: String(fresh.pricePerKg),
        minOrder: String(fresh.minOrderKg),
        deliveryCharge: String(fresh.deliveryCharge ?? 0),
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to load batch.",
      );
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editBatch || !editForm) {
      return;
    }

    setEditError("");

    const newErrors: EditErrors = {};
    const totalKg = Number(editForm.totalKg);
    const pricePerKg = Number(editForm.pricePerKg);
    const minOrder = Number(editForm.minOrder);
    const deliveryCharge = Number(editForm.deliveryCharge);
    const soldKg = editBatch.totalKg - editBatch.availableKg;

    if (!editForm.cropId) {
      newErrors.cropId = "Please select a crop category.";
    }
    if (!editForm.title.trim()) {
      newErrors.title = "Title is required.";
    }
    if (!editForm.district) {
      newErrors.district = "District is required.";
    }
    if (!editForm.harvestDate) {
      newErrors.harvestDate = "Harvest Date is required.";
    }
    if (!(totalKg > 0)) {
      newErrors.totalKg = "Total Kg must be a positive number.";
    } else if (totalKg < soldKg) {
      newErrors.totalKg =
        "Total Kg cannot be less than the kg already sold.";
    }
    if (!(pricePerKg > 0)) {
      newErrors.pricePerKg = "Price per Kg must be a positive number.";
    }
    if (!(minOrder > 0)) {
      newErrors.minOrder = "Minimum Order must be a positive number.";
    }
    if (!(deliveryCharge > 0)) {
      newErrors.deliveryCharge = "Delivery Charge must be a positive number.";
    }
    if (totalKg > 0 && minOrder > 0 && minOrder > totalKg) {
      newErrors.minOrder = "Minimum Order cannot be more than Total Kg.";
    }

    setEditErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setEditSubmitting(true);
    try {
      await apiFetch(`/api/batches/${editBatch._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          cropId: editForm.cropId,
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          district: editForm.district,
          harvestDate: editForm.harvestDate,
          totalKg,
          pricePerKg,
          minOrderKg: minOrder,
          deliveryCharge,
        }),
      });

      setEditBatch(null);
      setSuccessMessage("Batch updated successfully.");
      toast.success("Batch updated successfully.");
      await refreshBatches();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update batch.";
      setEditError(msg);
      toast.error(msg);
    } finally {
      setEditSubmitting(false);
    }
  }

  function openDeleteConfirm(batch: Batch) {
    setSuccessMessage("");
    setActionError("");
    setConfirmError("");
    setConfirm({ type: "delete", batch });
  }

  function openStatusConfirm(
    batch: Batch,
    status: "dispatched" | "delivered" | "cancelled",
  ) {
    setSuccessMessage("");
    setActionError("");
    setConfirmError("");
    setConfirm({ type: "status", batch, status });
  }

  async function handleConfirm() {
    if (!confirm) {
      return;
    }

    setConfirmSubmitting(true);
    setConfirmError("");

    try {
      if (confirm.type === "delete") {
        await apiFetch(`/api/batches/${confirm.batch._id}`, {
          method: "DELETE",
        });
        setSuccessMessage("Batch deleted successfully.");
        toast.success("Batch deleted successfully.");
      } else {
        await apiFetch(`/api/batches/${confirm.batch._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: confirm.status }),
        });
        const msg =
          confirm.status === "dispatched"
            ? "Batch marked as dispatched."
            : confirm.status === "delivered"
              ? "Batch marked as delivered."
              : "Batch cancelled.";
        setSuccessMessage(msg);
        toast.success(msg);
      }

      setConfirm(null);
      await refreshBatches();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Action failed. Please try again.";
      setConfirmError(msg);
      toast.error(msg);
    } finally {
      setConfirmSubmitting(false);
    }
  }

  const confirmTitle = confirm
    ? confirm.type === "delete"
      ? "Delete Batch"
      : confirm.status === "dispatched"
        ? "Mark as Dispatched"
        : confirm.status === "delivered"
          ? "Mark as Delivered"
          : "Cancel Batch"
    : "";

  const confirmMessage = confirm
    ? confirm.type === "delete"
      ? "Are you sure you want to delete this batch?"
      : confirm.status === "dispatched"
        ? "Mark this batch as dispatched? Its confirmed orders will be marked as dispatched too."
        : confirm.status === "delivered"
          ? "Mark this batch as delivered? Its confirmed orders will be marked as delivered too."
          : "Cancel this batch? Its confirmed orders will be cancelled too."
    : "";

  const confirmButtonLabel =
    confirm?.type === "delete"
      ? "Delete"
      : confirm?.status === "dispatched"
        ? "Mark Dispatched"
        : confirm?.status === "delivered"
          ? "Mark Delivered"
          : "Cancel Batch";

  const confirmIsDanger =
    confirm?.type === "delete" || confirm?.status === "cancelled";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          My Batches
        </h1>
        <Link
          href="/dashboard/operator/add-batch"
          className="inline-flex items-center justify-center rounded-full bg-pear px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-pear/90"
        >
          Add New Batch
        </Link>
      </div>

      {successMessage && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
        >
          {successMessage}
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
          Loading...
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : batches.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          No batches yet
        </div>
      ) : (
        <>
          <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                  <tr>
                    <th className="px-5 py-4">Image</th>
                    <th className="px-5 py-4">Title</th>
                    <th className="px-5 py-4">Crop</th>
                    <th className="px-5 py-4">Harvest Date</th>
                    <th className="px-5 py-4">Sold / Total Kg</th>
                    <th className="px-5 py-4">Price per Kg</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10">
                  {batches.map((batch) => (
                    <tr key={batch._id}>
                      <td className="px-5 py-4">
                        {batch.image ? (
                          <img
                            src={batch.image}
                            alt={batch.title}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-xl bg-navy/10" />
                        )}
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy">
                        {batch.title}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/crops/${batch.cropId}`}
                          className="text-navy hover:text-navy/80 transition-colors"
                        >
                          {batch.cropName}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-navy/70">
                        {new Date(batch.harvestDate).toLocaleDateString(
                          "en-GB",
                          { day: "2-digit", month: "short", year: "numeric" },
                        )}
                      </td>
                      <td className="px-5 py-4 text-navy">
                        {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                      </td>
                      <td className="px-5 py-4 font-semibold text-navy">
                        BDT {batch.pricePerKg.toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[batch.status] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {statusLabel[batch.status] ?? batch.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {batch.status === "open" && (
                            <>
                              <button
                                type="button"
                                className={editClass}
                                onClick={() => openEdit(batch)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className={deleteClass}
                                onClick={() => openDeleteConfirm(batch)}
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                className={dispatchClass}
                                onClick={() =>
                                  openStatusConfirm(batch, "dispatched")
                                }
                              >
                                Mark Dispatched
                              </button>
                              <button
                                type="button"
                                className={cancelClass}
                                onClick={() =>
                                  openStatusConfirm(batch, "cancelled")
                                }
                              >
                                Cancel Batch
                              </button>
                            </>
                          )}
                          {batch.status === "dispatched" && (
                            <>
                              <button
                                type="button"
                                className={deleteClass}
                                onClick={() => openDeleteConfirm(batch)}
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                className={deliverClass}
                                onClick={() =>
                                  openStatusConfirm(batch, "delivered")
                                }
                              >
                                Mark Delivered
                              </button>
                            </>
                          )}
                          {(batch.status === "delivered" ||
                            batch.status === "cancelled") && (
                            <button
                              type="button"
                              className={deleteClass}
                              onClick={() => openDeleteConfirm(batch)}
                            >
                              Delete
                            </button>
                          )}
                          <Link
                            href={`/dashboard/operator/my-batches/${batch._id}`}
                            className={viewOrdersClass}
                          >
                            View Orders
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:hidden">
            {batches.map((batch) => (
              <div
                key={batch._id}
                className="rounded-2xl border border-navy/10 bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  {batch.image ? (
                    <img
                      src={batch.image}
                      alt={batch.title}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 shrink-0 rounded-xl bg-navy/10" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy">{batch.title}</p>
                    <p className="text-sm text-navy/65">{batch.cropName}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[batch.status] ?? "bg-slate-100 text-slate-700"}`}
                  >
                    {statusLabel[batch.status] ?? batch.status}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-4 text-sm">
                  <div>
                    <dt className="text-xs text-navy/50">Harvest Date</dt>
                    <dd className="mt-0.5 font-semibold text-navy">
                      {new Date(batch.harvestDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy/50">Sold / Total Kg</dt>
                    <dd className="mt-0.5 font-semibold text-navy">
                      {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-navy/50">Price per Kg</dt>
                    <dd className="mt-0.5 font-semibold text-navy">
                      BDT {batch.pricePerKg.toLocaleString()}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-navy/10 pt-4">
                  {batch.status === "open" && (
                    <>
                      <button
                        type="button"
                        className={editClass}
                        onClick={() => openEdit(batch)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={deleteClass}
                        onClick={() => openDeleteConfirm(batch)}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className={dispatchClass}
                        onClick={() => openStatusConfirm(batch, "dispatched")}
                      >
                        Mark Dispatched
                      </button>
                      <button
                        type="button"
                        className={cancelClass}
                        onClick={() => openStatusConfirm(batch, "cancelled")}
                      >
                        Cancel Batch
                      </button>
                    </>
                  )}
                  {batch.status === "dispatched" && (
                    <>
                      <button
                        type="button"
                        className={deleteClass}
                        onClick={() => openDeleteConfirm(batch)}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className={deliverClass}
                        onClick={() => openStatusConfirm(batch, "delivered")}
                      >
                        Mark Delivered
                      </button>
                    </>
                  )}
                  {(batch.status === "delivered" ||
                    batch.status === "cancelled") && (
                    <button
                      type="button"
                      className={deleteClass}
                      onClick={() => openDeleteConfirm(batch)}
                    >
                      Delete
                    </button>
                  )}
                  <Link
                    href={`/dashboard/operator/my-batches/${batch._id}`}
                    className={viewOrdersClass}
                  >
                    View Orders
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {editBatch && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-navy/10 bg-white p-6 shadow-xl sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-navy">
              Edit Batch
            </h2>

            {editError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {editError}
              </div>
            )}

            <form noValidate onSubmit={handleEditSubmit} className="mt-4">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-cropId"
                    className="block text-sm font-semibold text-navy"
                  >
                    Crop Category
                  </label>
                  <select
                    id="edit-cropId"
                    value={editForm.cropId}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev ? { ...prev, cropId: event.target.value } : prev,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Select a category</option>
                    {editBatch.cropId &&
                      !activeCrops.some(
                        (crop) => crop._id === editBatch.cropId,
                      ) && (
                        <option value={editBatch.cropId}>
                          {editBatch.cropName} (inactive)
                        </option>
                      )}
                    {activeCrops.map((crop) => (
                      <option key={crop._id} value={crop._id}>
                        {crop.name}
                      </option>
                    ))}
                  </select>
                  {editErrors.cropId && (
                    <p className={errorClass}>{editErrors.cropId}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-title"
                    className="block text-sm font-semibold text-navy"
                  >
                    Title (Product Name)
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    value={editForm.title}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev ? { ...prev, title: event.target.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.title && (
                    <p className={errorClass}>{editErrors.title}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-description"
                    className="block text-sm font-semibold text-navy"
                  >
                    Description
                  </label>
                  <textarea
                    id="edit-description"
                    rows={4}
                    value={editForm.description}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev
                          ? { ...prev, description: event.target.value }
                          : prev,
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-district"
                    className="block text-sm font-semibold text-navy"
                  >
                    District
                  </label>
                  <select
                    id="edit-district"
                    value={editForm.district}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev ? { ...prev, district: event.target.value } : prev,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Select district</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                  {editErrors.district && (
                    <p className={errorClass}>{editErrors.district}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-harvestDate"
                    className="block text-sm font-semibold text-navy"
                  >
                    Harvest Date
                  </label>
                  <input
                    id="edit-harvestDate"
                    type="date"
                    value={editForm.harvestDate}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev
                          ? { ...prev, harvestDate: event.target.value }
                          : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.harvestDate && (
                    <p className={errorClass}>{editErrors.harvestDate}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-totalKg"
                    className="block text-sm font-semibold text-navy"
                  >
                    Total Kg
                  </label>
                  <input
                    id="edit-totalKg"
                    type="number"
                    min="0"
                    value={editForm.totalKg}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev ? { ...prev, totalKg: event.target.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.totalKg && (
                    <p className={errorClass}>{editErrors.totalKg}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-pricePerKg"
                    className="block text-sm font-semibold text-navy"
                  >
                    Price per Kg
                  </label>
                  <input
                    id="edit-pricePerKg"
                    type="number"
                    min="0"
                    value={editForm.pricePerKg}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev
                          ? { ...prev, pricePerKg: event.target.value }
                          : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.pricePerKg && (
                    <p className={errorClass}>{editErrors.pricePerKg}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-minOrder"
                    className="block text-sm font-semibold text-navy"
                  >
                    Minimum Order (kg)
                  </label>
                  <input
                    id="edit-minOrder"
                    type="number"
                    min="1"
                    value={editForm.minOrder}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev ? { ...prev, minOrder: event.target.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.minOrder && (
                    <p className={errorClass}>{editErrors.minOrder}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-deliveryCharge"
                    className="block text-sm font-semibold text-navy"
                  >
                    Delivery Charge
                  </label>
                  <input
                    id="edit-deliveryCharge"
                    type="number"
                    min="0"
                    value={editForm.deliveryCharge}
                    onChange={(event) =>
                      setEditForm((prev) =>
                        prev
                          ? { ...prev, deliveryCharge: event.target.value }
                          : prev,
                      )
                    }
                    className={inputClass}
                  />
                  {editErrors.deliveryCharge && (
                    <p className={errorClass}>{editErrors.deliveryCharge}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  className={editClass}
                  onClick={() => setEditBatch(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className={primaryButtonClass}
                >
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold tracking-tight text-navy">
              {confirmTitle}
            </h2>
            <p className="mt-2 text-sm text-navy/70">{confirmMessage}</p>
            {confirm.status === "cancelled" && (
              <p className="mt-2 text-sm font-medium text-amber-700">
                Paid orders in this batch will become Refund Pending.
              </p>
            )}
            {confirmError && (
              <p className="mt-3 text-sm font-medium text-red-600">
                {confirmError}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className={editClass}
                onClick={() => setConfirm(null)}
              >
                Close
              </button>
              <button
                type="button"
                disabled={confirmSubmitting}
                className={
                  confirmIsDanger ? dangerButtonClass : primaryButtonClass
                }
                onClick={handleConfirm}
              >
                {confirmSubmitting ? "Please wait..." : confirmButtonLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const orderStatusClass: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700",
  confirmed: "bg-blue-100 text-blue-700",
  dispatched: "bg-amber-100 text-amber-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-600",
  failed: "bg-red-100 text-red-700",
};

const orderStatusLabel: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
};

const paymentStatusClass: Record<string, string> = {
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-slate-100 text-slate-700",
  refund_pending: "bg-amber-100 text-amber-700",
};

const paymentStatusLabel: Record<string, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  refund_pending: "Refund Pending",
};

type Order = {
  _id: string;
  batchTitle?: string;
  buyerName: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};

type BatchInfo = {
  title?: string;
  totalKg?: number;
  availableKg?: number;
};

export function BatchOrders({ id }: { id: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [batch, setBatch] = useState<BatchInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBatchOrders(showLoading: boolean) {
      if (showLoading) {
        setLoading(true);
      }

      try {
        const [ordersData, batchData] = await Promise.all([
          apiFetch(`/api/batches/${id}/orders`),
          apiFetch(`/api/batches/${id}`).catch(() => null),
        ]);

        if (!active) {
          return;
        }

        setOrders(ordersData);
        setBatch(batchData);
        setError("");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load orders.",
          );
        }
      } finally {
        if (active && showLoading) {
          setLoading(false);
        }
      }
    }

    loadBatchOrders(true);

    const refreshOnFocus = () => {
      loadBatchOrders(false);
    };
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") {
        loadBatchOrders(false);
      }
    };

    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnVisible);

    return () => {
      active = false;
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnVisible);
    };
  }, [id]);

  const title = batch?.title ?? orders[0]?.batchTitle ?? "Batch Orders";
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const totalKgSold =
    batch?.totalKg != null && batch?.availableKg != null
      ? Math.max(batch.totalKg - batch.availableKg, 0)
      : paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
  const kgLeft =
    batch?.availableKg != null
      ? Math.max(batch.availableKg, 0)
      : batch?.totalKg != null
        ? Math.max(batch.totalKg - totalKgSold, 0)
        : 0;
  const revenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  const summary = [
    { label: "Total Orders", value: orders.length.toLocaleString() },
    { label: "Total Kg Sold", value: totalKgSold.toLocaleString() },
    { label: "Kg Left", value: kgLeft.toLocaleString() },
    { label: "Revenue (BDT)", value: revenue.toLocaleString() },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Batch Orders
      </h1>
      <p className="mt-2 text-sm text-navy/65 sm:text-base">{title}</p>

      {loading ? (
        <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
          Loading...
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
          {error}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summary.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-navy/10 bg-white p-4 sm:p-5"
              >
                <p className="text-xs font-medium text-navy/60 sm:text-sm">
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-navy">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
              No orders for this batch yet.
            </div>
          ) : (
            <>
              <div className="mt-6 hidden rounded-2xl border border-navy/10 bg-white md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-sm">
                    <thead className="bg-ghost text-xs font-semibold uppercase tracking-wider text-navy/50">
                      <tr>
                        <th className="px-5 py-4">Buyer Name</th>
                        <th className="px-5 py-4">Phone</th>
                        <th className="px-5 py-4">Delivery District</th>
                        <th className="px-5 py-4">Delivery Address</th>
                        <th className="px-5 py-4">Kg</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Order Status</th>
                        <th className="px-5 py-4">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy/10">
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className="px-5 py-4 font-semibold text-navy">
                            {order.buyerName}
                          </td>
                          <td className="px-5 py-4 text-navy/70">
                            {order.buyerPhone}
                          </td>
                          <td className="px-5 py-4 text-navy/70">
                            {order.deliveryDistrict}
                          </td>
                          <td className="px-5 py-4 text-navy/70">
                            {order.deliveryAddress}
                          </td>
                          <td className="px-5 py-4 text-navy">
                            {order.quantityKg} kg
                          </td>
                          <td className="px-5 py-4 font-semibold text-navy">
                            BDT {order.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${orderStatusClass[order.status] ?? "bg-slate-100 text-slate-700"}`}
                            >
                              {orderStatusLabel[order.status] ?? order.status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[order.paymentStatus] ?? "bg-slate-100 text-slate-700"}`}
                            >
                              {paymentStatusLabel[order.paymentStatus] ??
                                order.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:hidden">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-navy/10 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-navy">
                          {order.buyerName}
                        </p>
                        <p className="mt-0.5 text-sm text-navy/65">
                          {order.buyerPhone}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap justify-end gap-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${orderStatusClass[order.status] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {orderStatusLabel[order.status] ?? order.status}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentStatusClass[order.paymentStatus] ?? "bg-slate-100 text-slate-700"}`}
                        >
                          {paymentStatusLabel[order.paymentStatus] ??
                            order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-navy/10 pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-navy/50">
                          Delivery District
                        </dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          {order.deliveryDistrict}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-navy/50">Kg</dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          {order.quantityKg} kg
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-xs text-navy/50">
                          Delivery Address
                        </dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          {order.deliveryAddress}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-navy/50">Amount</dt>
                        <dd className="mt-0.5 font-semibold text-navy">
                          BDT {order.totalAmount.toLocaleString()}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
