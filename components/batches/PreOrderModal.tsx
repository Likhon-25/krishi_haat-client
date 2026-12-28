"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Lock, Minus, Plus, Sprout, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/toast";
import {
  BANGLADESH_DISTRICTS,
  formatPricePerKg,
  type BatchListItem,
} from "@/lib/batches";

type SessionUser = {
  name?: string;
  email?: string;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  role?: string;
};

type PreOrderModalProps = {
  batch: BatchListItem;
  user: SessionUser;
  onClose: () => void;
};

type FormErrors = Partial<
  Record<"phone" | "district" | "address" | "quantityKg", string>
>;

const inputClass =
  "mt-1.5 w-full rounded-xl border border-navy/20 bg-ghost px-3.5 py-2.5 text-sm text-navy outline-none transition placeholder:text-navy/40 focus:border-navy focus:ring-2 focus:ring-pear";
const readOnlyClass =
  "mt-1.5 w-full cursor-not-allowed rounded-xl border border-navy/15 bg-navy/5 px-3.5 py-2.5 text-sm text-navy/70 outline-none";
const errorTextClass = "mt-1 text-xs font-medium text-red-600";

export default function PreOrderModal({
  batch,
  user,
  onClose,
}: PreOrderModalProps) {
  const minOrder = Math.max(1, batch.minOrderKg || 1);
  const maxOrder = Math.max(minOrder, batch.availableKg);
  const deliveryCharge = batch.deliveryCharge ?? 0;

  const [phone, setPhone] = useState(user.phone ?? "");
  const [district, setDistrict] = useState(user.district ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [quantityInput, setQuantityInput] = useState(String(minOrder));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    id: string;
    signature: string;
  } | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, submitting]);

  const parsedQty = Number(quantityInput);
  const isWholePositive =
    quantityInput.trim() !== "" &&
    Number.isInteger(parsedQty) &&
    parsedQty > 0;
  const displayQty = isWholePositive ? parsedQty : 0;
  const productSubtotal = displayQty * batch.pricePerKg;
  const grandTotal = displayQty > 0 ? productSubtotal + deliveryCharge : 0;

  function adjustQuantity(delta: number) {
    const base = isWholePositive ? parsedQty : minOrder;
    const next = Math.min(batch.availableKg, Math.max(minOrder, base + delta));
    setQuantityInput(String(next));
    setErrors((prev) => ({ ...prev, quantityKg: undefined }));
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {};

    if (!phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (phone.trim().length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!district.trim()) {
      nextErrors.district = "Please select a district.";
    }

    if (!address.trim()) {
      nextErrors.address = "Delivery address is required.";
    }

    if (!quantityInput.trim() || !Number.isInteger(parsedQty) || parsedQty <= 0) {
      nextErrors.quantityKg = "Quantity must be a whole number greater than 0.";
    } else if (parsedQty < minOrder) {
      nextErrors.quantityKg = `Minimum order is ${minOrder} kg.`;
    } else if (parsedQty > batch.availableKg) {
      nextErrors.quantityKg = `Only ${batch.availableKg} kg available.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) {
      return;
    }

    const formSignature = JSON.stringify({
      batchId: batch._id,
      phone: phone.trim(),
      district: district.trim(),
      address: address.trim(),
      quantityKg: parsedQty,
    });

    setSubmitting(true);

    try {
      let orderId =
        pendingOrder && pendingOrder.signature === formSignature
          ? pendingOrder.id
          : "";

      if (!orderId) {
        const createdOrder = (await apiFetch("/api/orders", {
          method: "POST",
          body: JSON.stringify({
            batchId: batch._id,
            quantityKg: parsedQty,
            buyerName: user.name?.trim() || "Buyer",
            buyerPhone: phone.trim(),
            deliveryDistrict: district.trim(),
            deliveryAddress: address.trim(),
          }),
        })) as { _id?: string } | null;

        if (!createdOrder?._id) {
          throw new Error("Could not create your order. Please try again.");
        }

        orderId = createdOrder._id;
        setPendingOrder({ id: orderId, signature: formSignature });
      }

      const checkout = (await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      })) as { url?: string } | null;

      if (!checkout?.url) {
        throw new Error("Could not start payment checkout. Please try again.");
      }

      window.location.href = checkout.url;
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      setSubmitError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preorder-modal-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-navy/10 bg-white shadow-2xl shadow-navy/25"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-navy/10 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2
              id="preorder-modal-title"
              className="text-lg font-bold tracking-tight text-navy sm:text-xl"
            >
              Confirm Pre-Order
            </h2>
            <p className="text-xs text-navy/60">
              Review your details and pay securely via Stripe
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6">
          <div className="flex items-center gap-4 rounded-2xl border border-navy/10 bg-ghost p-3.5">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy/10">
              {batch.image ? (
                <img
                  src={batch.image}
                  alt={batch.title}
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
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/55">
                {batch.cropName}
              </p>
              <p className="truncate text-sm font-bold text-navy">
                {batch.title}
              </p>
              <p className="mt-0.5 text-xs font-medium text-navy/70">
                {formatPricePerKg(batch.pricePerKg)} · Min {minOrder} kg ·{" "}
                {batch.availableKg.toLocaleString("en-US")} kg left
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {submitError}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-name"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                Name
              </label>
              <input
                id="order-name"
                type="text"
                value={user.name ?? ""}
                readOnly
                className={readOnlyClass}
              />
            </div>

            <div>
              <label
                htmlFor="order-email"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                Email
              </label>
              <input
                id="order-email"
                type="email"
                value={user.email ?? ""}
                readOnly
                className={readOnlyClass}
              />
            </div>

            <div>
              <label
                htmlFor="order-phone"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="order-phone"
                type="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="01XXXXXXXXX"
                disabled={submitting}
                className={inputClass}
              />
              {errors.phone && <p className={errorTextClass}>{errors.phone}</p>}
            </div>

            <div>
              <label
                htmlFor="order-district"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                District <span className="text-red-500">*</span>
              </label>
              <select
                id="order-district"
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  setErrors((prev) => ({ ...prev, district: undefined }));
                }}
                disabled={submitting}
                className={inputClass}
              >
                <option value="">Select district</option>
                {BANGLADESH_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.district && (
                <p className={errorTextClass}>{errors.district}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="order-address"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <input
                id="order-address"
                type="text"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setErrors((prev) => ({ ...prev, address: undefined }));
                }}
                placeholder="House, road, area"
                disabled={submitting}
                className={inputClass}
              />
              {errors.address && (
                <p className={errorTextClass}>{errors.address}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="order-quantity"
                className="block text-xs font-semibold uppercase tracking-wide text-navy/65"
              >
                Quantity (kg) <span className="text-red-500">*</span>
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustQuantity(-1)}
                  disabled={submitting || (isWholePositive && parsedQty <= minOrder)}
                  aria-label="Decrease quantity"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-navy/20 bg-white text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <input
                  id="order-quantity"
                  type="number"
                  min={minOrder}
                  max={maxOrder}
                  step={1}
                  value={quantityInput}
                  onChange={(event) => {
                    setQuantityInput(event.target.value);
                    setErrors((prev) => ({ ...prev, quantityKg: undefined }));
                  }}
                  disabled={submitting}
                  className="w-full rounded-xl border border-navy/20 bg-ghost px-3.5 py-2.5 text-center text-sm font-semibold text-navy outline-none transition focus:border-navy focus:ring-2 focus:ring-pear"
                />
                <button
                  type="button"
                  onClick={() => adjustQuantity(1)}
                  disabled={
                    submitting ||
                    (isWholePositive && parsedQty >= batch.availableKg)
                  }
                  aria-label="Increase quantity"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-navy/20 bg-white text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {errors.quantityKg ? (
                <p className={errorTextClass}>{errors.quantityKg}</p>
              ) : (
                <p className="mt-1 text-xs text-navy/55">
                  Order between {minOrder} kg and{" "}
                  {batch.availableKg.toLocaleString("en-US")} kg (whole kg).
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-navy/10 bg-navy/[0.03] p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/60">
              Price Summary
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2 text-navy/75">
                <dt>Quantity</dt>
                <dd className="font-semibold text-navy">
                  {displayQty > 0 ? `${displayQty} kg` : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 text-navy/75">
                <dt>
                  Product Price
                  {displayQty > 0
                    ? ` (${displayQty} kg × BDT ${batch.pricePerKg.toLocaleString("en-US")})`
                    : ""}
                </dt>
                <dd className="font-semibold text-navy">
                  BDT {productSubtotal.toLocaleString("en-US")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 text-navy/75">
                <dt>Delivery Charge</dt>
                <dd className="font-semibold text-navy">
                  {deliveryCharge > 0
                    ? `BDT ${deliveryCharge.toLocaleString("en-US")}`
                    : "Free"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-navy/10 pt-2.5 text-base font-bold text-navy">
                <dt>Total Payable</dt>
                <dd>BDT {grandTotal.toLocaleString("en-US")}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-full border border-navy/20 px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-pear px-7 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/85 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Redirecting to Payment...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Pay Now
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
