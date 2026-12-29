"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Sparkles } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { convertImageToJpeg } from "@/lib/convert-image";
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

type SessionUser = {
  name?: string;
  email?: string;
  farmName?: string;
  isVerified?: boolean;
};

type FormState = {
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

type FormErrors = Partial<Record<keyof FormState, string>> & {
  image?: string;
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
type CropItem = {
  _id: string;
  name: string;
  category: string;
  isActive?: boolean;
};

type BatchSummary = {
  _id: string;
  title: string;
  cropName: string;
  status: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
};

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

const emptyForm: FormState = {
  cropId: "",
  title: "",
  description: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrder: "",
  deliveryCharge: "",
};

const inputClass =
  "mt-2 w-full rounded-xl border border-navy/20 bg-ghost px-4 py-3 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear disabled:cursor-not-allowed";
const readOnlyClass =
  "mt-2 w-full cursor-not-allowed rounded-xl border border-navy/20 bg-navy/5 px-4 py-3 text-sm text-navy/60 outline-none";
const errorClass = "mt-1.5 text-xs font-medium text-red-600";

export default function AddBatchPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const isVerified = Boolean(user?.isVerified);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [crops, setCrops] = useState<CropItem[]>([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState("");
  const [myBatches, setMyBatches] = useState<BatchSummary[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [batchesError, setBatchesError] = useState("");
  const [aiDescLoading, setAiDescLoading] = useState(false);
  const [aiPriceLoading, setAiPriceLoading] = useState(false);
  const [aiPriceHint, setAiPriceHint] = useState("");
  const [aiError, setAiError] = useState("");

  const activeCrops = crops.filter((crop) => crop.isActive !== false);
  const selectedCrop = activeCrops.find((crop) => crop._id === form.cropId);

  // The AI helper works best with the product name; fall back to the category.
  const productNameForAi = form.title.trim() || selectedCrop?.name || "";

  async function handleAiDescription() {
    if (!selectedCrop) {
      setAiError("Select a crop category first to generate a description.");
      return;
    }
    setAiError("");
    setAiDescLoading(true);
    try {
      const data = (await apiFetch("/api/ai/operator-helper", {
        method: "POST",
        body: JSON.stringify({
          mode: "description",
          cropName: productNameForAi,
          district: form.district || undefined,
          harvestDate: form.harvestDate || undefined,
          pricePerKg: Number(form.pricePerKg) || undefined,
          farmName: user?.farmName || undefined,
        }),
      })) as { text?: string };
      if (data?.text) {
        setForm((prev) => ({ ...prev, description: data.text ?? "" }));
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI description failed.",
      );
    } finally {
      setAiDescLoading(false);
    }
  }

  async function handleAiPriceSuggestion() {
    if (!selectedCrop) {
      setAiError("Select a crop category first to get a price suggestion.");
      return;
    }
    setAiError("");
    setAiPriceLoading(true);
    try {
      const data = (await apiFetch("/api/ai/operator-helper", {
        method: "POST",
        body: JSON.stringify({
          mode: "price",
          cropName: productNameForAi,
          district: form.district || undefined,
        }),
      })) as { text?: string };
      setAiPriceHint(data?.text ?? "");
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI price suggestion failed.",
      );
    } finally {
      setAiPriceLoading(false);
    }
  }

  async function loadCrops(showLoading = false) {
    if (showLoading) {
      setCropsLoading(true);
    }

    try {
      const data = (await apiFetch("/api/crops")) as CropItem[];
      setCrops(Array.isArray(data) ? data : []);
      setCropsError("");
    } catch (error) {
      setCropsError(
        error instanceof Error ? error.message : "Failed to load crops.",
      );
    } finally {
      if (showLoading) {
        setCropsLoading(false);
      }
    }
  }

  async function loadMyBatches(showLoading = false) {
    if (showLoading) {
      setBatchesLoading(true);
    }

    try {
      const data = (await apiFetch("/api/batches/my")) as BatchSummary[];
      setMyBatches(Array.isArray(data) ? data : []);
      setBatchesError("");
    } catch (error) {
      setBatchesError(
        error instanceof Error ? error.message : "Failed to load batches.",
      );
    } finally {
      if (showLoading) {
        setBatchesLoading(false);
      }
    }
  }

  useEffect(() => {
    loadCrops(true);
  }, []);

  useEffect(() => {
    if (isVerified) {
      loadMyBatches(true);
    }
  }, [isVerified]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    setServerError("");

    const newErrors: FormErrors = {};
    const totalKg = Number(form.totalKg);
    const pricePerKg = Number(form.pricePerKg);
    const minOrder = Number(form.minOrder);
    const deliveryCharge = Number(form.deliveryCharge);

    if (!form.cropId || !selectedCrop) {
      newErrors.cropId = "Please select an active crop category.";
    }
    if (!form.title.trim()) {
      newErrors.title = "Product name is required.";
    }
    if (!form.district) {
      newErrors.district = "District is required.";
    }
    if (!form.harvestDate) {
      newErrors.harvestDate = "Harvest Date is required.";
    } else {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (form.harvestDate <= today) {
        newErrors.harvestDate = "Harvest Date must be a future date.";
      }
    }
    if (!(totalKg > 0)) {
      newErrors.totalKg = "Total Kg must be a positive number.";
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

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = "";

      if (imageFile) {
        const uploaded = (await apiFetch("/api/batches/upload", {
          method: "POST",
          headers: { "Content-Type": imageFile.type },
          body: imageFile,
        })) as { image?: string } | null;

        if (!uploaded?.image) {
          throw new Error("Image upload failed.");
        }

        imageUrl = uploaded.image;
      }

      await apiFetch("/api/batches", {
        method: "POST",
        body: JSON.stringify({
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: imageUrl || undefined,
          district: form.district,
          harvestDate: form.harvestDate,
          totalKg,
          pricePerKg,
          minOrderKg: minOrder,
          deliveryCharge,
        }),
      });

      setSuccess(true);
      toast.success("Batch created successfully.");
      setForm(emptyForm);
      setImageFile(null);
      setResetKey((key) => key + 1);
      await Promise.all([loadCrops(), loadMyBatches()]);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to save batch.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Add a Harvest Batch
      </h1>

      {!isVerified && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800"
        >
          Your account is waiting for admin verification. You can create
          batches after you are verified.
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
        >
          Batch created successfully.
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {serverError}
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8"
      >
        <fieldset
          disabled={!isVerified}
          className="space-y-6 disabled:opacity-60"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="crop"
                className="block text-sm font-semibold text-navy"
              >
                Crop Category
              </label>
              <select
                id="crop"
                value={form.cropId}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, cropId: event.target.value }))
                }
                className={inputClass}
                disabled={cropsLoading}
              >
                <option value="">
                  {cropsLoading ? "Loading categories..." : "Select a category"}
                </option>
                {activeCrops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name}
                  </option>
                ))}
              </select>
              {errors.cropId && <p className={errorClass}>{errors.cropId}</p>}
              {cropsError ? (
                <p className={errorClass}>
                  Could not load crop categories. Refresh the page and try again.
                </p>
              ) : !cropsLoading && activeCrops.length === 0 ? (
                <p className="mt-1.5 text-xs font-medium text-amber-700">
                  No active crop categories are available. Please ask an admin to
                  activate a category.
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-navy/60">
                  Choose only the category. Write the product name in the Title
                  (e.g. Alu, Am, Kathal).
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-semibold text-navy"
              >
                Title (Product Name)
              </label>
              <input
                id="title"
                type="text"
                placeholder="e.g. Alu (Potato), Am (Mango), Kathal (Jackfruit)"
                value={form.title}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
                className={inputClass}
              />
              {errors.title && <p className={errorClass}>{errors.title}</p>}
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-semibold text-navy"
                >
                  Description
                </label>
                <button
                  type="button"
                  onClick={() => void handleAiDescription()}
                  disabled={!isVerified || aiDescLoading}
                  className="inline-flex items-center gap-1.5 rounded-full bg-pear px-3.5 py-1 text-xs font-semibold text-navy transition-colors hover:bg-pear/85 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {aiDescLoading ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {aiDescLoading ? "Writing..." : "Write with AI"}
                </button>
              </div>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe your harvest, quality and picking details"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                className={inputClass}
              />
              {aiError && <p className={errorClass}>{aiError}</p>}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="image"
                className="block text-sm font-semibold text-navy"
              >
                Image
              </label>
              <input
                key={resetKey}
                id="image"
                type="file"
                accept="image/*"
                onChange={async (event) => {
                  const file = event.target.files?.[0] ?? null;

                  if (!file) {
                    setImageFile(null);
                    setErrors((prev) => ({ ...prev, image: undefined }));
                    return;
                  }

                  if (file.size > MAX_IMAGE_BYTES) {
                    setImageFile(null);
                    setErrors((prev) => ({
                      ...prev,
                      image: "Image must be 8 MB or smaller.",
                    }));
                    return;
                  }

                  try {
                    const convertedFile = await convertImageToJpeg(file);
                    setImageFile(convertedFile);
                    setErrors((prev) => ({ ...prev, image: undefined }));
                  } catch (conversionError) {
                    setImageFile(null);
                    setErrors((prev) => ({
                      ...prev,
                      image:
                        conversionError instanceof Error
                          ? conversionError.message
                          : "Image conversion failed.",
                    }));
                  }
                }}
                className="mt-2 block w-full cursor-pointer rounded-xl border border-navy/20 bg-ghost text-sm text-navy/70 file:mr-4 file:border-0 file:bg-pear file:px-4 file:py-3 file:text-sm file:font-semibold file:text-navy focus:outline-none focus:ring-2 focus:ring-pear disabled:cursor-not-allowed"
              />
              {errors.image && <p className={errorClass}>{errors.image}</p>}
              <p className="mt-1.5 text-xs text-navy/50">
                Optional. Any image up to 8 MB. It will be converted to JPEG before upload.
              </p>
            </div>

            <div>
              <label
                htmlFor="district"
                className="block text-sm font-semibold text-navy"
              >
                District
              </label>
              <select
                id="district"
                value={form.district}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, district: event.target.value }))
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
              {errors.district && (
                <p className={errorClass}>{errors.district}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="harvestDate"
                className="block text-sm font-semibold text-navy"
              >
                Harvest Date
              </label>
              <input
                id="harvestDate"
                type="date"
                value={form.harvestDate}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    harvestDate: event.target.value,
                  }))
                }
                className={inputClass}
              />
              {errors.harvestDate && (
                <p className={errorClass}>{errors.harvestDate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="totalKg"
                className="block text-sm font-semibold text-navy"
              >
                Total Kg
              </label>
              <input
                id="totalKg"
                type="number"
                min="0"
                placeholder="e.g. 300"
                value={form.totalKg}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, totalKg: event.target.value }))
                }
                className={inputClass}
              />
              {errors.totalKg && (
                <p className={errorClass}>{errors.totalKg}</p>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="pricePerKg"
                  className="block text-sm font-semibold text-navy"
                >
                  Price per Kg
                </label>
                <button
                  type="button"
                  onClick={() => void handleAiPriceSuggestion()}
                  disabled={!isVerified || aiPriceLoading}
                  className="inline-flex items-center gap-1 rounded-full border border-navy/20 bg-ghost px-3 py-1 text-xs font-semibold text-navy transition-colors hover:bg-pear/40 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {aiPriceLoading ? (
                    <Loader2
                      className="h-3 w-3 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                  )}
                  {aiPriceLoading ? "Checking..." : "AI Price Tip"}
                </button>
              </div>
              <input
                id="pricePerKg"
                type="number"
                min="0"
                placeholder="e.g. 110"
                value={form.pricePerKg}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    pricePerKg: event.target.value,
                  }))
                }
                className={inputClass}
              />
              {errors.pricePerKg && (
                <p className={errorClass}>{errors.pricePerKg}</p>
              )}
              {aiPriceHint && (
                <p className="mt-2 rounded-xl border border-pear bg-pear/20 px-3 py-2 text-xs text-navy">
                  {aiPriceHint}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="minOrder"
                className="block text-sm font-semibold text-navy"
              >
                Minimum Order (kg)
              </label>
              <input
                id="minOrder"
                type="number"
                min="1"
                placeholder="e.g. 5"
                value={form.minOrder}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, minOrder: event.target.value }))
                }
                className={inputClass}
              />
              {errors.minOrder && (
                <p className={errorClass}>{errors.minOrder}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="deliveryCharge"
                className="block text-sm font-semibold text-navy"
              >
                Delivery Charge
              </label>
              <input
                id="deliveryCharge"
                type="number"
                min="0"
                placeholder="e.g. 60"
                value={form.deliveryCharge}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    deliveryCharge: event.target.value,
                  }))
                }
                className={inputClass}
              />
              {errors.deliveryCharge && (
                <p className={errorClass}>{errors.deliveryCharge}</p>
              )}
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-navy/50 sm:col-span-2">
              Operator Details
            </p>

            <div>
              <label
                htmlFor="operatorName"
                className="block text-sm font-semibold text-navy"
              >
                Operator Name
              </label>
              <input
                id="operatorName"
                type="text"
                value={user?.name ?? ""}
                readOnly
                className={readOnlyClass}
              />
            </div>

            <div>
              <label
                htmlFor="operatorEmail"
                className="block text-sm font-semibold text-navy"
              >
                Operator Email
              </label>
              <input
                id="operatorEmail"
                type="email"
                value={user?.email ?? ""}
                readOnly
                className={readOnlyClass}
              />
            </div>

            <div>
              <label
                htmlFor="farmName"
                className="block text-sm font-semibold text-navy"
              >
                Farm Name
              </label>
              <input
                id="farmName"
                type="text"
                value={user?.farmName ?? ""}
                readOnly
                className={readOnlyClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!isVerified || submitting}
            className="w-full rounded-full bg-navy px-6 py-3 text-sm font-semibold text-ghost transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            Save Batch
          </button>
        </fieldset>
      </form>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-navy">
                Crop Categories
              </h2>
              <p className="mt-1 text-sm text-navy/60">
                Active categories available for harvest batches.
              </p>
            </div>
            <span className="rounded-full bg-pear/40 px-3 py-1 text-xs font-semibold text-navy">
              {activeCrops.length}
            </span>
          </div>

          {cropsLoading ? (
            <p className="mt-4 text-sm text-navy/60">Loading...</p>
          ) : cropsError ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {cropsError}
            </p>
          ) : activeCrops.length === 0 ? (
            <p className="mt-4 text-sm text-navy/60">
              No active categories yet
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-navy/10">
              {activeCrops.map((crop) => (
                <li
                  key={crop._id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <span className="font-semibold text-navy">{crop.name}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-navy">
                My Batches
              </h2>
              <p className="mt-1 text-sm text-navy/60">
                Your harvest batches saved in the database.
              </p>
            </div>
            <span className="rounded-full bg-pear/40 px-3 py-1 text-xs font-semibold text-navy">
              {myBatches.length}
            </span>
          </div>

          {!isVerified ? (
            <p className="mt-4 text-sm text-navy/60">
              Your batches will appear here after verification.
            </p>
          ) : batchesLoading ? (
            <p className="mt-4 text-sm text-navy/60">Loading...</p>
          ) : batchesError ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {batchesError}
            </p>
          ) : myBatches.length === 0 ? (
            <p className="mt-4 text-sm text-navy/60">No batches yet</p>
          ) : (
            <ul className="mt-4 divide-y divide-navy/10">
              {myBatches.map((batch) => (
                <li
                  key={batch._id}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">{batch.title}</p>
                    <p className="mt-0.5 text-xs text-navy/60">
                      {batch.cropName}
                    </p>
                    <p className="mt-1 text-xs text-navy/70">
                      {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                      &middot; BDT {batch.pricePerKg.toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[batch.status] ?? "bg-slate-100 text-slate-700"}`}
                  >
                    {statusLabel[batch.status] ?? batch.status}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/dashboard/operator/my-batches"
            className="mt-4 inline-flex text-sm font-semibold text-navy underline decoration-pear decoration-2 underline-offset-4 transition-colors hover:text-navy/80"
          >
            View My Batches
          </Link>
        </section>
      </div>
    </div>
  );
}
