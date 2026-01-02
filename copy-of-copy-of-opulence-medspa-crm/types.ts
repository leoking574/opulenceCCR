

export enum ClientStatus {
  ACTIVE = 'Active',
  LEAD = 'Lead', // New Inquiry
  LAPSED = 'Lapsed', // Needs Reactivation
  ARCHIVED = 'Archived'
}

export enum ClientRole {
  PATIENT = 'Patient',
  MEMBER = 'Member', // Monthly Membership
  VIP = 'VIP', // High Spender
  LEAD = 'Prospect' // Not yet converted
}

export enum InteractionType {
  APPOINTMENT = 'Treatment',
  CONSULTATION = 'Consultation',
  PURCHASE = 'Product Purchase',
  EMAIL = 'Marketing Email',
  NOTE = 'Clinical Note',
  CALL = 'Phone Call',
  SMS = 'SMS Reminder'
}

export interface Interaction {
  id: string;
  type: InteractionType;
  date: string;
  title: string;
  details: string;
  amount?: number;
  staffMember?: string;
  outcome?: string; // e.g., "Booked", "Left Message"
}

export interface ClinicalNote {
    id: string;
    date: string;
    provider: string;
    service: string;
    subjective: string; // Patient complaints/comments
    objective: string; // Observations
    assessment: string; // Diagnosis/Progress
    plan: string; // Next steps
    laserSettings?: {
        device: string;
        joules: string;
        pulseWidth: string;
        spotSize: string;
        passes: number;
    };
}

export interface InventoryItem {
    id: string;
    name: string;
    category: 'Retail' | 'Backbar' | 'Consumable';
    sku: string;
    stockLevel: number;
    minLevel: number;
    price: number;
    lastRestock: string;
}

export interface ClientPhoto {
    id: string;
    date: string;
    url: string;
    type: 'Before' | 'After' | 'Progress';
    notes: string;
    area: string;
}

export interface ReferralStats {
    code: string;
    totalReferred: number;
    totalEarned: number;
    pendingCredits: number;
    history: {
        date: string;
        referredName: string;
        status: 'Pending' | 'Converted' | 'Paid';
        amount: number;
    }[];
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: ClientStatus;
  role: ClientRole;
  avatar: string;
  totalSpent: number;
  walletBalance?: number; // For memberships/packages
  membershipTier?: 'None' | 'Silver' | 'Gold' | 'Platinum';
  lastVisit: string;
  nextAppt?: string;
  interactions: Interaction[];
  photos?: ClientPhoto[];
  clinicalNotes?: ClinicalNote[];
  tags: string[];
  
  // Extended Demographics (Vagaro Compatibility)
  dob?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  points?: number;
  
  // Referral Data
  referralStats?: ReferralStats;
  referredBy?: string; // Name of person who referred them
}

export type AppointmentSource = 'Phone' | 'Website' | 'Walk-In' | 'Vagaro';

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  service: string;
  date: string;
  time: string;
  duration: number; // minutes
  staff: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled' | 'No Show' | 'Checked In';
  source: AppointmentSource;
  room?: string;
  notes?: string;
}

export interface MarketingSegment {
  id: string;
  name: string;
  description: string;
  count: number;
  criteria: string;
}

// --- Pricing & Treatment Planner Types ---

export type BodyAreaSize = 'XS' | 'S' | 'M' | 'L' | 'Single';

export interface ServiceProtocol {
    duration: string; // e.g., "60-Minute"
    focus: string; // e.g., "Resurfacing & Anti-Aging"
    keyProducts: string[]; // e.g. ["Intensive Resurfacing Masque", "Cooling Masque"]
    steps: {
        step: number;
        name: string;
        duration: string;
        instruction: string;
        warning?: string; // e.g. "Do Not Steam"
    }[];
}

export interface BodyArea {
  id: string;
  name: string;
  category: 'Face' | 'Body' | 'Upper Body' | 'Lower Body' | 'Facial';
  size: BodyAreaSize;
  singlePrice: number; // Pay as you go
  bundlePrice: number; // 6-pack or 10-pack price
  frequency?: string;
  clinicalNotes?: string[]; // Legacy simple notes
  protocol?: ServiceProtocol; // Detailed structured protocol
}

export interface PricingTier {
  name: 'Good' | 'Better' | 'Best' | 'Single' | 'Series' | 'Transformation';
  description: string;
  includes: string[];
  totalValue: number;
  monthlyPrice: number; // Cherry financing
  months: number;
  savings?: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  color: string;
  tagline: string;
  benefits: string[];
  perks: string[];
}

export interface BankDetails {
    bankName: string;
    last4: string;
    routingNumber?: string;
    status: 'Verified' | 'Pending' | 'None';
}

export interface StaffMember {
    id: string;
    name: string;
    role: 'Provider' | 'Admin' | 'Support' | 'Owner';
    email: string;
    phone: string;
    commissionRateService: number; // Percentage (e.g. 0.10)
    commissionRateRetail: number; // Percentage (e.g. 0.10)
    avatar: string;
    bankDetails?: BankDetails;
    tipsEarnedPOS: number;
    tipsEarnedQR: number;
}