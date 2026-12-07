"use client";

import React, { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Briefcase, Camera, LogOut, Phone, User } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { compressImageFile } from "@/lib/booking-draft";
import { LocalitySelect } from "@/components/shared/LocalitySelect";
import { MasterAvatar } from "@/components/shared/MasterAvatar";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CustomerProfilePage() {
  const { status } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("Koramangala");
  const [address, setAddress] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (status === "authenticated") {
      apiClient
        .getCustomerMe()
        .then(({ user }) => {
          setName(user.name || "");
          setEmail(user.email || "");
          setPhone(user.phone || "");
          setLocality(user.locality || "Koramangala");
          setAddress(user.address || "");
          setAvatarUrl(user.avatarUrl || "");
        })
        .catch(() => {});
    }
  }, [status]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setSavedMsg("");
    try {
      const compressed = await compressImageFile(file, 500, 0.8);
      const url = await apiClient
        .uploadImage(compressed, "avatars")
        .catch(() => compressed);
      setAvatarUrl(url);
      await apiClient.updateCustomerMe({ avatarUrl: url });
      setSavedMsg("Profile photo updated.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await apiClient.updateCustomerMe({
        name,
        phone,
        locality,
        address,
        avatarUrl: avatarUrl || null,
      });
      window.localStorage.setItem("mistrify_locality", locality);
      setSavedMsg("Profile updated successfully.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col safe-bottom-pad animate-screen-in">
      <header className="px-5 pt-5 pb-4 bg-white border-b border-[#ECE9F6]">
        <h1 className="font-heading text-xl font-extrabold text-[#17152B]">
          My Profile
        </h1>
        <p className="text-xs text-[#77738B] mt-0.5">
          Manage your saved address and account preferences
        </p>
      </header>

      <main className="px-5 py-5 space-y-5 flex-1">
        {status !== "authenticated" ? (
          <EmptyState
            icon={<User className="w-6 h-6" />}
            title="You're browsing as a guest"
            description="Sign in or create an account to save your address and manage bookings."
            action={
              <div className="space-y-2">
                <LinkButton href="/auth/login" variant="primary" fullWidth>
                  Log In
                </LinkButton>
                <LinkButton href="/auth/register" variant="outline" fullWidth>
                  Create Account
                </LinkButton>
              </div>
            }
          />
        ) : (
          <>
            <Card className="flex items-center gap-3.5">
              <MasterAvatar
                name={name || "User"}
                src={avatarUrl || null}
                sizeClass="w-14 h-14"
                textClass="text-xl"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-base font-bold text-[#111022] truncate">
                  {name}
                </h2>
                <p className="text-xs text-[#64617A] truncate">{email}</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileRef.current?.click()}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#5925DC] cursor-pointer"
                >
                  <Camera className="w-3 h-3" />
                  {uploadingPhoto
                    ? "Uploading..."
                    : avatarUrl
                    ? "Change photo"
                    : "Add photo"}
                </button>
              </div>
            </Card>

            <form onSubmit={handleSave} className="space-y-3.5">
              <Input
                label="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                label="Mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="w-4 h-4" />}
              />

              <LocalitySelect
                label="Default locality"
                value={locality}
                onChange={setLocality}
              />

              <Input
                label="Saved service address"
                placeholder="Flat / House number, Street, Landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              {savedMsg && (
                <p className="text-xs font-semibold text-[#16A56A]">{savedMsg}</p>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth loading={saving}>
                Save Changes
              </Button>
            </form>

            <div className="pt-2 space-y-2.5 border-t border-[#ECE9F6]">
              <LinkButton href="/auth/login" variant="secondary" fullWidth>
                <Briefcase className="w-4 h-4" />
                Switch Account / Open Master Mode
              </LinkButton>
              <Button
                variant="outline"
                fullWidth
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </>
        )}
      </main>

      <CustomerBottomNav />
    </div>
  );
}
