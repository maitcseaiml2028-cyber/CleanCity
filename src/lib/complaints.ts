import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Complaint = Database["public"]["Tables"]["complaints"]["Row"];
export type ComplaintStatus = Database["public"]["Enums"]["complaint_status"];

async function uploadImage(file: File, prefix: string): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${prefix}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("complaints").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("complaints").getPublicUrl(path);
  return data.publicUrl;
}

export async function createComplaint(input: {
  description: string;
  phone: string;
  image: File;
}) {
  const image_url = await uploadImage(input.image, "before");
  const { data, error } = await supabase
    .from("complaints")
    .insert({ description: input.description, phone: input.phone, image_url })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function listComplaints() {
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getByPhone(phone: string) {
  const { data, error } = await supabase
    .from("complaints")
    .select("*")
    .eq("phone", phone.trim())
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getById(id: string) {
  const { data, error } = await supabase.from("complaints").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateStatus(id: string, status: ComplaintStatus) {
  const { error } = await supabase.from("complaints").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function uploadAfterImage(id: string, file: File) {
  const url = await uploadImage(file, "after");
  const { error } = await supabase
    .from("complaints")
    .update({ after_image_url: url, status: "waiting_approval" })
    .eq("id", id);
  if (error) throw error;
}

export async function respond(id: string, action: "approve" | "reject", reason?: string) {
  const update =
    action === "approve"
      ? { status: "resolved" as ComplaintStatus, reject_reason: null }
      : { status: "reopened" as ComplaintStatus, reject_reason: reason ?? "Not satisfactory" };
  const { error } = await supabase.from("complaints").update(update).eq("id", id);
  if (error) throw error;
}
