import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Types matching DB schema ─────────────────────────────────────────────────

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  category: string;
  city: string;
  region: string;
  country: string;
  description?: string;
  tag_line?: string;
  price_from?: string;
  price_unit?: string;
  min_budget: number;
  max_budget: number;
  capacity_label?: string;
  cultures: string[];
  languages: string[];
  rituals: string[];
  badges: string[];
  image_url?: string;
  website?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  rating: number;
  review_count: number;
  is_verified: boolean;
  is_featured: boolean;
  status: "draft" | "unclaimed" | "claimed" | "verified" | "suspended";
  venue_details?: VenueDetails | null;
  created_at: string;
  updated_at: string;
}

export interface VenueDetails {
  seatedCapacity: number;
  standingCapacity?: number;
  externalCateringAllowed: boolean;
  inhouseCateringRequired: boolean;
  halalPossible: boolean;
  alcoholFreeOnly: boolean;
  separatedAreasPossible: boolean;
  prayerRoomPossible: boolean;
  smokingAllowed?: boolean;
  parkingSpaces?: number;
  soundLimitDb?: number;
  curfewTime?: string;
  outdoorArea?: boolean;
  stagePossible?: boolean;
  coldFireworksAllowed?: boolean;
}

export interface Lead {
  id: string;
  vendor_id?: string;
  couple_name: string;
  email: string;
  phone?: string;
  event_date?: string;
  guest_count?: number;
  budget_eur?: number;
  category?: string;
  city?: string;
  cultures: string[];
  rituals: string[];
  languages: string[];
  message?: string;
  halal_required: boolean;
  external_catering_required: boolean;
  quality_score: number;
  spam_score: number;
  status: "new" | "sent" | "opened" | "responded" | "quoted" | "booked" | "lost" | "spam";
  consent_lead_sharing: boolean;
  consent_marketing: boolean;
  created_at: string;
}

export interface AgentLog {
  id: string;
  agent_name: string;
  trigger_event?: string;
  input_summary?: string;
  output_summary?: string;
  gemini_used: boolean;
  gemini_model?: string;
  duration_ms?: number;
  success: boolean;
  error_message?: string;
  related_vendor_id?: string;
  related_lead_id?: string;
  created_at: string;
}

export interface VendorClaim {
  id: string;
  vendor_id: string;
  claimant_name: string;
  claimant_email: string;
  claimant_phone?: string;
  claimant_role: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  reviewed_at?: string;
  created_at: string;
}
