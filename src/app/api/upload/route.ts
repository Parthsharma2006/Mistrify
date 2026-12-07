import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_BYTES = 1_500_000; // ~1.5 MB base64/binary limit after client compression

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in required to upload images." }, { status: 401 });
    }

    const body = await req.json();
    const { dataUrl, folder = "general" } = body as {
      dataUrl?: string;
      folder?: "avatars" | "issues" | "general";
    };

    if (!dataUrl || !dataUrl.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image payload." }, { status: 400 });
    }

    if (dataUrl.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Please choose a smaller photo." },
        { status: 413 }
      );
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "mistrify-uploads";

    // If Supabase Storage is configured in production, upload to CDN and return public URL
    if (supabaseUrl && supabaseKey) {
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (!match) {
        return NextResponse.json({ error: "Malformed image data." }, { status: 400 });
      }
      const mimeType = match[1];
      const ext = mimeType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const buffer = Buffer.from(match[2], "base64");
      const filePath = `${folder}/${session.user.id}-${Date.now()}.${ext}`;

      const uploadRes = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${bucket}/${filePath}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${supabaseKey}`,
            apikey: supabaseKey,
            "Content-Type": mimeType,
            "x-upsert": "true",
          },
          body: buffer,
        }
      );

      if (uploadRes.ok) {
        const publicUrl = `${supabaseUrl.replace(
          /\/$/,
          ""
        )}/storage/v1/object/public/${bucket}/${filePath}`;
        return NextResponse.json({ url: publicUrl, storage: "supabase" });
      }
    }

    // Fallback: persisted directly in DB as validated compressed data URL
    return NextResponse.json({ url: dataUrl, storage: "inline" });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ error: "Failed to process image upload." }, { status: 500 });
  }
}
