import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  adminAddGalleryImage,
  adminUpdateApartmentType,
  getLocalProfileByIdSync,
} from "@/lib/db/repository";
import {
  getSupabaseAdminClient,
  isSupabaseServerConfigured,
} from "@/lib/db/supabase-server";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg", ".glb", ".gltf"]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB for 3D GLB/images

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "gallery");
    const title = String(formData.get("title") || "Uploaded Asset");
    const category = String(formData.get("category") || "interior") as
      | "exterior"
      | "interior"
      | "amenity"
      | "lifestyle"
      | "floorplan";
    const apartmentTypeId = formData.get("apartmentTypeId")
      ? String(formData.get("apartmentTypeId"))
      : null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Uploaded file exceeds 25 MB limit." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file format (${ext}). Upload JPG, PNG, WEBP, SVG, GLB, or GLTF.` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeFilename = `${kind}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    let publicUrl = "";

    if (isSupabaseServerConfigured()) {
      const supabase = getSupabaseAdminClient();
      const { error } = await supabase.storage
        .from("residence-assets")
        .upload(safeFilename, buffer, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });
      if (error) throw new Error(error.message);
      const { data: urlData } = supabase.storage
        .from("residence-assets")
        .getPublicUrl(safeFilename);
      publicUrl = urlData.publicUrl;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, safeFilename), buffer);
      publicUrl = `/uploads/${safeFilename}`;
    }

    if (kind === "floorplan" && apartmentTypeId) {
      await adminUpdateApartmentType(user.id, apartmentTypeId, {
        floorPlanUrl: publicUrl,
      });
    } else if (kind === "model3d" && apartmentTypeId) {
      await adminUpdateApartmentType(user.id, apartmentTypeId, {
        modelUrl: publicUrl,
        modelFormat: ext === ".gltf" ? "gltf" : "glb",
      });
    } else {
      adminAddGalleryImage(user.id, {
        category,
        title,
        imageUrl: publicUrl,
        apartmentTypeId,
      });
    }

    return NextResponse.json({ url: publicUrl, kind }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Asset upload failed." },
      { status: 400 }
    );
  }
}
