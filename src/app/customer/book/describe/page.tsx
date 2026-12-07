"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { compressImageFile, getBookingDraft, saveBookingDraft } from "@/lib/booking-draft";
import { PageHeader } from "@/components/shared/PageHeader";
import { TextArea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";

export default function DescribeProblemPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState<"plumbing" | "electrical">("plumbing");
  const [problemTitle, setProblemTitle] = useState("Leaking tap");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const draft = getBookingDraft();
    if (!draft) {
      router.replace("/customer");
      return;
    }
    setCategory(draft.category || "plumbing");
    setProblemTitle(draft.problemTitle || "General repair");
    setDescription(draft.problemDescription || "");
    setImageUrl(draft.imageUrl || null);
  }, [router]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingImage(true);
    try {
      const compressed = await compressImageFile(file);
      const uploaded = await apiClient
        .uploadImage(compressed, "issues")
        .catch(() => compressed);
      setImageUrl(uploaded);
    } catch {
      setError("Could not process this image. Please try another photo.");
    } finally {
      setUploadingImage(false);
    }
  }

  function handleNext() {
    if (description.trim().length < 8) {
      setError("Please describe the problem in a bit more detail so the Master comes prepared.");
      return;
    }
    saveBookingDraft({
      category,
      problemTitle,
      problemDescription: description.trim(),
      imageUrl,
    });
    router.push("/customer/book/schedule");
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <PageHeader
        title="Problem Details"
        subtitle="Step 2 of 4 · Describe issue"
        backHref={`/customer/service/${category}`}
        step={2}
        totalSteps={4}
      />

      <main className="px-5 py-5 space-y-5 flex-1">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="purple" className="capitalize">
              {category}
            </Badge>
            <Badge variant="neutral">{problemTitle}</Badge>
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#17152B]">
            Tell us what&apos;s wrong.
          </h2>
          <p className="text-xs text-[#77738B] leading-relaxed">
            Clear details help your local professional bring the right tools and spare parts on the first visit.
          </p>
        </div>

        <TextArea
          label="Describe the issue"
          rows={5}
          placeholder='Example: "My kitchen tap is continuously leaking from the base even when closed tight."'
          helperText="Include where the problem is located (kitchen, master bath, bedroom) and any helpful context."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (error) setError("");
          }}
        />

        {/* Optional Photo Upload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#17152B]">
              Add a photo (optional)
            </label>
            <span className="text-[11px] text-[#77738B]">Helps Master diagnose faster</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {imageUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-[#ECE9F6] bg-white shadow-card">
              <img
                src={imageUrl}
                alt="Uploaded issue preview"
                className="w-full h-48 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageUrl(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove uploaded photo"
                className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#17152B]/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-sm hover:bg-[#DC4545] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="w-full rounded-2xl border-2 border-dashed border-[#D7D1EE] bg-white hover:border-[#5925DC]/50 hover:bg-[#FAF8FE] py-7 px-4 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#5925DC] flex items-center justify-center mb-2">
                {uploadingImage ? (
                  <Camera className="w-5 h-5 animate-pulse" />
                ) : (
                  <ImagePlus className="w-5 h-5" />
                )}
              </div>
              <p className="text-xs font-bold text-[#17152B]">
                {uploadingImage ? "Preparing image..." : "Upload or capture a photo"}
              </p>
              <p className="text-[11px] text-[#77738B] mt-0.5">
                JPG, PNG or WebP · Optional
              </p>
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
            {error}
          </div>
        )}

        <div className="pt-2">
          <Button variant="primary" size="lg" fullWidth onClick={handleNext}>
            Choose Time
          </Button>
        </div>
      </main>

      <CustomerBottomNav />
    </div>
  );
}
