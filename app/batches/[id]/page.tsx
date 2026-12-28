"use client";

import { Suspense } from "react";
import Link from "next/link";

import { useState, useEffect } from "react";
import { useSearchParams, useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

import { FolderOpen, MapPin, Package, Calendar, Store } from "lucide-react";

type BatchItem = {
  _id: string;
  title: string;
  cropName: string;
  district: string;
  harvestDate: string;
  pricePerKg: number;
  minimumOrder: number;
  deliveryCharge: number;
  availableKg: number;
  totalKg: number;
  description?: string;
  operatorName?: string;
  operatorEmail?: string;
  image?: string;
};

export default function BatchDetailsPage() {
  const { id } = useParams();

  const [batch, setBatch] = useState<BatchItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!id) {
        setError("Batch ID is required.");
        setLoading(false);
        return;
      }

      try {
        const batchData = await apiFetch("/api/batches/" + id) as BatchItem;
        if (active) setBatch(batchData);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load batch.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="mt-8 rounded-2xl border border-navy/10 bg-white p-4">Loading...</div>;
  }

  if (error) {
    return (
      <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  if (!batch?._id) {
    return null;
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <div className="bg-white rounded-2xl border border-navy/10 p-8 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            {batch.image ? (
              <img
                src={batch.image}
                alt={batch.title}
                className="w-full h-64 object-cover rounded-xl mb-6"
              />
            ) : (
              <div
                className="aspect-[4/3] w-full bg-navy/10 rounded-xl flex items-center justify-center mb-6"
              >
                <span className="text-4xl font-bold text-navy/45">
                  📦
                </span>
                <p className="text-navy/50 text-center">No image available</p>
              </div>
            )}

            <h1 className="text-3xl font-bold tracking-tight text-navy mb-4">
              {batch.title}
            </h1>

            <p className="text-navy/60 mb-2">
              Crop: {batch.cropName}
            </p>
            <p className="text-navy/60 mb-2">
              District: {batch.district}
            </p>
            <p className="text-navy/60 mb-2">
              Harvest Date: {batch.harvestDate}
            </p>
          </div>

          <div>
            <p className="text-navy/60 mb-2">
              Price per Kg: {batch.pricePerKg}
            </p>
            <p className="text-navy/60 mb-2">
              Minimum Order: {batch.minimumOrder}
            </p>
            <p className="text-navy/60 mb-2">
              Delivery Charge: {batch.deliveryCharge}
            </p>
            <p className="text-navy/60 mb-2">
              Available: {batch.availableKg} kg / Total: {batch.totalKg} kg
            </p>

            <p className="text-navy/60 mb-4 line-clamp-3">
              {batch.description ?? "No description available."}
            </p>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-navy mb-3">
                Operator Summary
              </h2>
              <p className="text-navy/60">
                {batch.operatorName} - {batch.operatorEmail}
              </p>
            </div>

            <Link
              href="/dashboard/user/orders/new"
              className="mt-4 inline-block rounded-full bg-pear px-8 py-3 text-sm font-semibold text-navy transition-colors hover:bg-pear/90"
            >
              Pre-order
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}