"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Camera,
  Check,
  Clock,
  Droplets,
  Phone,
  User,
  Zap,
} from "lucide-react";
import { apiClient } from "@/lib/api-client";
import {
  ELECTRICAL_SKILLS,
  PLUMBING_SKILLS,
  TIME_SLOTS,
  WORKING_DAYS_LIST,
} from "@/lib/constants";
import { compressImageFile } from "@/lib/booking-draft";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { LocalitySelect } from "@/components/shared/LocalitySelect";
import { Card } from "@/components/ui/Card";
import { Input, TextArea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ProviderOnboardingPage() {
  const { update } = useSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [category, setCategory] = useState<"plumbing" | "electrical">("plumbing");
  const [specialization, setSpecialization] = useState("");
  const [experienceYears, setExperienceYears] = useState("3");
  const [skills, setSkills] = useState<string[]>([]);
  const [workingArea, setWorkingArea] = useState("Koramangala");
  const [serviceAddress, setServiceAddress] = useState("");
  const [workingDays, setWorkingDays] = useState<string[]>([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
  ]);
  const [workingHoursStart, setWorkingHoursStart] = useState("09:00");
  const [workingHoursEnd, setWorkingHoursEnd] = useState("19:00");
  const [availableSlots, setAvailableSlots] = useState<string[]>([
    "09-11",
    "11-13",
    "13-15",
    "15-17",
    "17-19",
  ]);
  const [about, setAbout] = useState("");

  useEffect(() => {
    apiClient
      .getProviderMe()
      .then((res) => {
        setName(res.user.name || "");
        setPhone(res.user.phone || "");
        if (res.user.avatarUrl) setAvatarUrl(res.user.avatarUrl);
        if (res.user.locality) setWorkingArea(res.user.locality);
        if (res.provider) {
          const p = res.provider;
          setCategory((p.category as "plumbing" | "electrical") || "plumbing");
          setSpecialization(p.specialization || "");
          setExperienceYears(String(p.experienceYears ?? 0));
          setSkills(p.skills || []);
          setWorkingArea(p.workingArea || "Koramangala");
          setServiceAddress(p.serviceAddress || "");
          setWorkingDays(p.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
          setWorkingHoursStart(p.workingHoursStart || "09:00");
          setWorkingHoursEnd(p.workingHoursEnd || "19:00");
          setAvailableSlots(p.availableSlots || ["09-11", "11-13", "15-17"]);
          setAbout(p.about || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const skillOptions =
    category === "plumbing" ? PLUMBING_SKILLS : ELECTRICAL_SKILLS;

  function toggleItem(list: string[], item: string, setter: (v: string[]) => void) {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 500, 0.8);
      const uploadedUrl = await apiClient
        .uploadImage(compressed, "avatars")
        .catch(() => compressed);
      setAvatarUrl(uploadedUrl);
    } catch {
      setError("Could not process photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !serviceAddress.trim()) {
      setError("Please fill in your full name, mobile number, and service locality address.");
      return;
    }
    if (availableSlots.length === 0 || workingDays.length === 0) {
      setError("Please select at least one working day and one time slot.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await apiClient.updateProviderMe({
        name: name.trim(),
        phone: phone.trim(),
        avatarUrl,
        category,
        specialization:
          specialization.trim() ||
          (category === "plumbing"
            ? "Residential Plumber & Repair"
            : "Residential Electrician"),
        experienceYears: Number(experienceYears) || 0,
        skills: skills.length > 0 ? skills : [skillOptions[0]],
        about: about.trim(),
        workingArea,
        serviceAddress: serviceAddress.trim(),
        workingDays,
        workingHoursStart,
        workingHoursEnd,
        availableSlots,
        isOnline: true,
      });
      await update({ name: name.trim(), locality: workingArea });
      router.push("/provider");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-sm text-[#77738B]">Loading your profile setup...</div>
    );
  }

  return (
    <div className="flex-1 flex flex-col px-5 pt-5 pb-10 animate-screen-in">
      <div className="flex items-center justify-between mb-5">
        <MistrifyLogo size="sm" />
        <span className="text-xs font-bold text-[#5925DC] bg-[#EDE9FE] px-3 py-1 rounded-full">
          Master Setup
        </span>
      </div>

      <div className="space-y-1 mb-5">
        <h1 className="font-heading text-2xl font-extrabold text-[#17152B]">
          Set up your Master Profile
        </h1>
        <p className="text-xs text-[#77738B] leading-relaxed">
          Customers in your neighbourhood will see these details before booking you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Photo */}
        <Card className="flex items-center gap-4">
          <MasterAvatar
            name={name || "Master"}
            src={avatarUrl || null}
            sizeClass="w-16 h-16"
            textClass="text-xl"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#111022]">Profile photograph</p>
            <p className="text-xs text-[#64617A] mt-0.5">
              Automatically visible to customers when they view &amp; book you.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5925DC] cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-3.5 h-3.5" />
                {uploadingPhoto
                  ? "Uploading..."
                  : avatarUrl
                  ? "Change photo"
                  : "Upload photo"}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl("");
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  className="text-xs font-semibold text-[#DC3E3E] cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </Card>

        {/* Identity */}
        <div className="space-y-3.5">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
            required
          />
          <Input
            label="Mobile number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="w-4 h-4" />}
            required
          />
        </div>

        {/* Service Category */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#17152B]">
            Service category
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: "plumbing", label: "Plumbing", icon: Droplets },
              { id: "electrical", label: "Electrical", icon: Zap },
            ].map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id as "plumbing" | "electrical");
                    setSkills([]);
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center gap-2.5 font-bold text-sm transition-all cursor-pointer ${
                    active
                      ? "bg-[#5925DC] border-[#5925DC] text-white shadow-primary-btn"
                      : "bg-white border-[#ECE9F6] text-[#17152B]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Input
              label="Specialization"
              placeholder={
                category === "plumbing"
                  ? "Leak & Tap Specialist"
                  : "Wiring & MCB Expert"
              }
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
            />
          </div>
          <Input
            label="Years exp."
            type="number"
            min={0}
            max={50}
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
          />
        </div>

        {/* Skills */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#17152B]">
            Your key skills
          </label>
          <div className="flex flex-wrap gap-2">
            {skillOptions.map((skill) => {
              const active = skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleItem(skills, skill, setSkills)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? "bg-[#EDE9FE] border-[#5925DC] text-[#4216A8]"
                      : "bg-white border-[#E3DFF1] text-[#5E5973]"
                  }`}
                >
                  {active && <Check className="w-3 h-3" />}
                  {skill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Working Area & Address */}
        <div className="space-y-3.5">
          <LocalitySelect
            label="Primary working area"
            value={workingArea}
            onChange={setWorkingArea}
          />

          <Input
            label="Address or service locality details"
            placeholder="e.g. Koramangala 4th & 5th Block, Ejipura"
            value={serviceAddress}
            onChange={(e) => setServiceAddress(e.target.value)}
            required
          />
        </div>

        {/* Working Days & Hours */}
        <Card className="space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#17152B]">
            <Clock className="w-4 h-4 text-[#5925DC]" />
            <span>Working days &amp; hours</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WORKING_DAYS_LIST.map((day) => {
              const active = workingDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleItem(workingDays, day, setWorkingDays)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    active
                      ? "bg-[#5925DC] border-[#5925DC] text-white"
                      : "bg-[#F8F7FC] border-[#E3DFF1] text-[#77738B]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start time"
              type="time"
              value={workingHoursStart}
              onChange={(e) => setWorkingHoursStart(e.target.value)}
            />
            <Input
              label="End time"
              type="time"
              value={workingHoursEnd}
              onChange={(e) => setWorkingHoursEnd(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#17152B]">
              Bookable time slots
            </p>
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = availableSlots.includes(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      toggleItem(availableSlots, slot.id, setAvailableSlots)
                    }
                    className={`p-2.5 rounded-xl text-xs font-semibold border text-left cursor-pointer ${
                      active
                        ? "bg-[#EDE9FE] border-[#5925DC]/40 text-[#4216A8]"
                        : "bg-white border-[#E3DFF1] text-[#77738B]"
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <TextArea
          label="Short intro for customers"
          rows={3}
          placeholder="Tell customers about your experience and tools..."
          value={about}
          onChange={(e) => setAbout(e.target.value)}
        />

        {error && (
          <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={saving}>
          Complete Setup &amp; Open Dashboard
        </Button>
      </form>
    </div>
  );
}
