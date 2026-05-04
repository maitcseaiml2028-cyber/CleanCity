export type ComplaintStatus =
  | "pending"
  | "assigned"
  | "in_progress"
  | "waiting_approval"
  | "resolved"
  | "rejected"
  | "reopened";

export interface Complaint {
  id: string;
  description: string;
  phone: string;
  status: ComplaintStatus;
  priority: string;
  reopen_count: number;
  image_url: string;
  after_image_url: string | null;
  reject_reason: string | null;
  created_at: string;
  updated_at: string;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

// ----------------------------------------------------
// Step 3: Centralized Rule System
// ----------------------------------------------------
export const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
  pending: ["assigned"],
  assigned: ["in_progress"],
  in_progress: ["waiting_approval"],
  waiting_approval: ["resolved", "reopened"],
  reopened: ["assigned"],
  resolved: [],
  rejected: []
};

export function canTransition(from: ComplaintStatus, to: ComplaintStatus): boolean {
  return allowedTransitions[from]?.includes(to) ?? false;
}

// ----------------------------------------------------
// Step 4: Centralized UI Logic
// ----------------------------------------------------
export type ActionType = "Assign" | "In Progress" | "Complete";

export function getAvailableActions(status: ComplaintStatus): ActionType[] {
  switch (status) {
    case "pending": return ["Assign"];
    case "assigned": return ["In Progress"];
    case "in_progress": return ["Complete"];
    case "reopened": return ["Assign"];
    default: return [];
  }
}

export function getTargetStatusFromAction(action: ActionType): ComplaintStatus {
  switch (action) {
    case "Assign": return "assigned";
    case "In Progress": return "in_progress";
    case "Complete": return "waiting_approval";
  }
}

// ----------------------------------------------------
// Dummy Initial Data Generator
// ----------------------------------------------------
const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: "c-1",
    description: "Overflowing trash bins near Central Park entrance. Plastic bags scattered.",
    phone: "1234567890",
    status: "pending",
    priority: "normal",
    reopen_count: 0,
    image_url: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=640&auto=format&fit=crop",
    after_image_url: null,
    reject_reason: null,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "c-2",
    description: "Heavy construction debris dumped on the roadside. Needs truck dispatch.",
    phone: "8765432109",
    status: "assigned",
    priority: "normal",
    reopen_count: 0,
    image_url: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=640&auto=format&fit=crop",
    after_image_url: null,
    reject_reason: null,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "c-3",
    description: "Garbage scattered around the community garden area. Needs clearing.",
    phone: "7654321098",
    status: "reopened",
    priority: "normal",
    reopen_count: 1,
    image_url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?q=80&w=640&auto=format&fit=crop",
    after_image_url: null,
    reject_reason: "Debris wasn't fully picked up",
    created_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "c-4",
    description: "Bulk items discarded near the market stalls. Blocking the alley.",
    phone: "6543210987",
    status: "pending",
    priority: "normal",
    reopen_count: 0,
    image_url: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=640&auto=format&fit=crop",
    after_image_url: null,
    reject_reason: null,
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "c-5",
    description: "Trash bins overflowing outside the local primary school.",
    phone: "5432109876",
    status: "pending",
    priority: "normal",
    reopen_count: 0,
    image_url: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?q=80&w=640&auto=format&fit=crop",
    after_image_url: null,
    reject_reason: null,
    created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  }
];

function getStore(): Complaint[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("clean_city_complaints");
  if (!stored) {
    localStorage.setItem("clean_city_complaints", JSON.stringify(MOCK_COMPLAINTS));
    return MOCK_COMPLAINTS;
  }
  
  try {
    let list: Complaint[] = JSON.parse(stored);
    let mutated = false;

    // Remove 9876543210
    const originalLen = list.length;
    list = list.filter((c) => c.phone !== "9876543210" && c.phone !== "+919876543210");
    if (list.length !== originalLen) {
      mutated = true;
    }

    MOCK_COMPLAINTS.forEach((mc) => {
      if (!list.some((c) => c.id === mc.id) && mc.phone !== "9876543210") {
        list.push(mc);
        mutated = true;
      }
    });

    list.forEach((c) => {
      // Step 7: Auto-resolution tracking (if waiting for approval > 5 mins)
      if (c.status === "waiting_approval") {
        const waitingSince = new Date(c.updated_at).getTime();
        const diffMs = Date.now() - waitingSince;
        if (diffMs > 5 * 60 * 1000) {
          if (canTransition(c.status, "resolved")) {
            console.log(`[Auto-Resolution] Transitioning complaint id=${c.id} from waiting_approval to resolved`);
            c.status = "resolved";
            c.updated_at = new Date().toISOString();
            mutated = true;
          }
        }
      }
    });

    if (mutated) {
      localStorage.setItem("clean_city_complaints", JSON.stringify(list));
    }
    return list;
  } catch {
    return MOCK_COMPLAINTS;
  }
}

function saveStore(list: Complaint[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("clean_city_complaints", JSON.stringify(list));
  }
}

// ----------------------------------------------------
// File to Base64 Helpers
// ----------------------------------------------------
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

// ----------------------------------------------------
// Public APIs
// ----------------------------------------------------
export async function createComplaint(input: {
  description: string;
  phone: string;
  image: File;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}) {
  const image_url = await fileToBase64(input.image);
  const now = new Date().toISOString();
  const newComplaint: Complaint = {
    id: `comp-${crypto.randomUUID().slice(0, 8)}`,
    description: input.description,
    phone: input.phone,
    status: "pending",
    priority: "normal",
    reopen_count: 0,
    image_url,
    after_image_url: null,
    reject_reason: null,
    created_at: now,
    updated_at: now,
    latitude: input.latitude || null,
    longitude: input.longitude || null,
    address: input.address || null,
  };

  const list = getStore();
  list.unshift(newComplaint);
  saveStore(list);
  return newComplaint;
}

export async function listComplaints(): Promise<Complaint[]> {
  return getStore();
}

export async function getByPhone(phone: string): Promise<Complaint[]> {
  const all = getStore();
  return all.filter((c) => c.phone.trim().replace(/\D/g, "") === phone.trim().replace(/\D/g, ""));
}

export async function getById(id: string): Promise<Complaint | undefined> {
  const all = getStore();
  return all.find((c) => c.id === id);
}

// Step 3 & 7: Transition rule checks & Debug logs
export async function updateStatus(id: string, status: ComplaintStatus) {
  const all = getStore();
  const item = all.find((c) => c.id === id);
  if (item) {
    console.log(`[Status Transition] id=${id}, current=${item.status}, next=${status}`);
    if (!canTransition(item.status, status)) {
      const errMsg = `[State Machine Exception] Invalid transition attempted from ${item.status} to ${status}`;
      console.error(errMsg);
      throw new Error(errMsg);
    }
    item.status = status;
    item.updated_at = new Date().toISOString();
    saveStore(all);
  }
}

export async function uploadAfterImage(id: string, file: File) {
  const url = await fileToBase64(file);
  const all = getStore();
  const item = all.find((c) => c.id === id);
  if (item) {
    console.log(`[Upload After Image] id=${id}, current=${item.status}, next=waiting_approval`);
    if (!canTransition(item.status, "waiting_approval")) {
      const errMsg = `[State Machine Exception] Worker attempted cleanup proof when complaint is not in_progress or reopened (Current: ${item.status})`;
      console.error(errMsg);
      throw new Error(errMsg);
    }
    item.after_image_url = url;
    item.status = "waiting_approval";
    item.updated_at = new Date().toISOString();
    saveStore(all);
  }
}

export async function respond(id: string, action: "approve" | "reject", reason?: string, reopen_image_url?: string) {
  const all = getStore();
  const item = all.find((c) => c.id === id);
  if (item) {
    const nextStatus: ComplaintStatus = action === "approve" ? "resolved" : "reopened";
    console.log(`[Citizen Response] id=${id}, current=${item.status}, next=${nextStatus}`);
    if (!canTransition(item.status, nextStatus)) {
      const errMsg = `[State Machine Exception] Citizen cannot approve/reject complaint in state: ${item.status}`;
      console.error(errMsg);
      throw new Error(errMsg);
    }

    if (action === "approve") {
      item.status = "resolved";
      item.reject_reason = null;
    } else {
      item.status = "reopened";
      item.reject_reason = reason ?? "Not satisfactory";
      item.reopen_count = (item.reopen_count || 0) + 1;
      if (reopen_image_url) {
        item.after_image_url = reopen_image_url;
      }
    }
    item.updated_at = new Date().toISOString();
    saveStore(all);
  }
}

// ----------------------------------------------------
// Authentication Handlers
// ----------------------------------------------------
export interface UserSession {
  email: string;
  role: "admin" | "worker";
}

export function getCurrentUser(): UserSession | null {
  if (typeof window === "undefined") return null;
  const session = localStorage.getItem("clean_city_auth");
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("clean_city_auth");
  }
}
