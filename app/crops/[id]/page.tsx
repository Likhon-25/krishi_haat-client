"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import Image from "next/image";

import { FolderOpen, Layers, Scale } from "lucide-react";

import BatchCard from "@/components/batches/BatchCard";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function CropDetailsPage() {
  const { id } = useParams();
  const [crop, setCrop] = useState<any>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!id) {
        setError("Crop ID is required.");
        setLoading(false);
        return;
      }

      try {
        // Fetch crop (public endpoint)
        const cropData = await apiFetch("/api/crops/" + id) as any;
        if (active) {
          setCrop(cropData);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load crop.",
          );
          setLoading(false);
        }
      }

      try {
        // Fetch open batches for this crop (public endpoint)
        const batchesData = await apiFetch(
          "/api/crops/" + id + "/batches",
        ) as any[];
        if (active) {
          setBatches(batchesData);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load batches.",
          );
          setLoading(false);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  if (!crop && !error) {
    return (
      <div className="mt-6 rounded-2xl border border-navy/10 bg-white p-6 text-sm text-navy/60">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
        {error}
      </div>
    );
  }

  // Show Not Found if crop not found
  if (!crop._id) {
    return null;
  }

  const openBatches = batches?.length > 0 ? batches : [];

  return (
    <main className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex flex-1 flex-col lg:flex-row gap-6 p-6 lg:p-8">
        <div className="lg:w-1/2">
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5">
            {crop.image ? (
              <Image
                src={crop.image}
                alt={crop.name}
                width={640}
                className="w-full h-64 object-cover rounded-xl mb-6"
              />
            ) : (
              <div
                className="relative h-64 bg-navy/10 overflow-hidden rounded-xl mb-6 flex items-center justify-center"
              >
                <span className="text-4xl font-bold text-navy/45">
                  {crop.name[0] ?? ""}
                </span>
                <p className="mt-2 text-navy/50 text-center">{crop.name ?? "Unknown Crop"}</p>
                <p className="text-xs text-navy/40 text-center">No image available</p>
              </div>
            )}

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                {crop.name}
              </h1>
              <p className="mt-1 text-navy/60">
                {crop.category}
              </p>
              {crop.season && (
                <p className="mt-1 text-navy/60">
                  Season: {crop.season}
                </p>
              )}
              <p className="mt-4 text-navy/60 line-clamp-3">
                {crop.description ?? "No description available."}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:w-1/2">
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-xl shadow-navy/5">
            <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
              Open Harvests of this crop
            </h2>

            {openBatches.length === 0 ? (
              <p className="mt-4 text-navy/60 text-center">
                No open harvests of this crop right now.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {openBatches.map((batch) => (
                  <BatchCard
                    key={batch._id}
                    batch={batch as any}
                  />
                ))}
              </div>
            )}

            <div className="mt-6">
              {openBatches.length > 0 && (
                <p className="text-xs text-navy/60">
                  <Link
                    href="/dashboard/operator/add-batch"
                    className="underline underline-navy decoration-navy decoration-2 hover:text-navy/80"
                  >
                    Add a new harvest batch for this crop
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}