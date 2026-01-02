
import { Client, ClientStatus, ClientRole, InteractionType, Appointment, MarketingSegment, BodyArea, MembershipPlan, InventoryItem, StaffMember } from './types';

// --- DATA PERSISTENCE HELPER ---
const loadData = <T,>(key: string, defaultData: T): T => {
    try {
        const saved = localStorage.getItem(`opulence_v2_data_${key}`);
        return saved ? JSON.parse(saved) : defaultData;
    } catch (e) {
        console.error('Error loading data', e);
        return defaultData;
    }
};

export const saveSystemState = () => {
    try {
        localStorage.setItem('opulence_v2_data_clients', JSON.stringify(MOCK_CLIENTS));
        localStorage.setItem('opulence_v2_data_appointments', JSON.stringify(MOCK_APPOINTMENTS));
        localStorage.setItem('opulence_v2_data_inventory', JSON.stringify(MOCK_INVENTORY));
        localStorage.setItem('opulence_v2_data_staff', JSON.stringify(MOCK_STAFF));
        localStorage.setItem('opulence_v2_data_services', JSON.stringify(BODY_AREAS));
    } catch (e) {
        console.error('Error saving system state', e);
    }
};

export const resetSystemState = () => {
    localStorage.clear();
    window.location.reload();
};

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'silver',
    name: 'The Glow Club',
    price: 89,
    color: 'bg-gray-100 border-gray-200',
    tagline: 'Maintenance made easy.',
    benefits: ['1 Express Facial (30min) OR', '1 XS Aerolase Treatment'],
    perks: ['5% OFF All Retail Products', 'Exclusive Member Events']
  },
  {
    id: 'gold',
    name: 'Radiance Member',
    price: 149,
    color: 'bg-opulence-50 border-opulence-200',
    tagline: 'Serious about skin health.',
    benefits: ['1 Signature HydraFacial OR', '1 Small Aerolase Area'],
    perks: ['10% OFF All Retail Products', 'Free Aesthetic Consultation']
  },
  {
    id: 'platinum',
    name: 'Opulence VIP',
    price: 249,
    color: 'bg-gray-900 text-white border-gray-800',
    tagline: 'Total transformation.',
    benefits: ['1 VI Peel OR', '1 Medium Aerolase Area'],
    perks: ['15% OFF Everything', 'Free Birthday Peel']
  }
];

// Added missing REFERRAL_PROGRAM constant to fix compilation error in Referrals.tsx
export const REFERRAL_PROGRAM = {
    friendDiscount: 50,
    rewardAmount: 50
};

const INITIAL_BODY_AREAS: BodyArea[] = [
  { id: 'cp1', name: 'VI Peel Precision Plus', category: 'Facial', size: 'Single', singlePrice: 350, bundlePrice: 900, frequency: 'Every 4-6 weeks' },
  { id: 'cp2', name: 'BioRePeel Blue', category: 'Facial', size: 'Single', singlePrice: 250, bundlePrice: 1200, frequency: 'Every 7-12 days' },
  { id: 'f1', name: 'Fire & Ice Facial', category: 'Facial', size: 'Single', singlePrice: 150, bundlePrice: 750, frequency: 'Every 4 weeks' },
  { id: 'xs1', name: 'Lip/Chin (Aerolase)', category: 'Face', size: 'XS', singlePrice: 150, bundlePrice: 1000 },
  { id: 's1', name: 'Underarms (Aerolase)', category: 'Upper Body', size: 'S', singlePrice: 250, bundlePrice: 1500 }
];

export const SEGMENTS: MarketingSegment[] = [
  { id: 's1', name: 'Chemical Peel Prospects', description: 'Facial clients who have not yet had a clinical peel.', count: 18, criteria: 'Service = Facial AND Service != VI Peel' },
  { id: 's2', name: 'Facial Enthusiasts', description: 'Monthly facial clients for membership upsell.', count: 32, criteria: 'Frequency = Monthly AND Category = Facial' },
  { id: 's3', name: 'Aerolase Retention', description: 'Laser Botox clients overdue for maintenance.', count: 24, criteria: 'Service = Laser Botox AND Last Visit > 90 days' }
];

const INITIAL_CLIENTS: Client[] = [
  {
    id: '1', firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah.j@example.com', phone: '(555) 123-4567',
    status: ClientStatus.ACTIVE, role: ClientRole.MEMBER, membershipTier: 'Gold', avatar: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=random',
    totalSpent: 5200, lastVisit: '2024-05-15', nextAppt: '2024-08-15', tags: ['Laser Botox', 'Facial Enthusiast'],
    interactions: [{ id: 'i1', type: InteractionType.APPOINTMENT, date: '2024-05-15', title: 'Fire & Ice Facial', details: 'Client loved the cooling effect.', amount: 150, staffMember: 'Jessica', outcome: 'Completed' }]
  },
  {
    id: '2', firstName: 'Michael', lastName: 'Ross', email: 'm.ross@example.com', phone: '(555) 987-6543',
    status: ClientStatus.ACTIVE, role: ClientRole.PATIENT, avatar: 'https://ui-avatars.com/api/?name=Michael+Ross&background=random',
    totalSpent: 3500, lastVisit: '2024-05-10', tags: ['Men\'s Services'], interactions: []
  }
];

const INITIAL_STAFF: StaffMember[] = [
  { id: '1', name: 'Dr. Smith', role: 'Owner', email: 'dr.smith@opulence.com', phone: '555-0101', commissionRateService: 0.30, commissionRateRetail: 0.10, avatar: 'https://ui-avatars.com/api/?name=Dr+Smith&background=3b0764&color=fff', tipsEarnedPOS: 1250, tipsEarnedQR: 450 },
  { id: '2', name: 'Jessica', role: 'Provider', email: 'jessica@opulence.com', phone: '555-0102', commissionRateService: 0.20, commissionRateRetail: 0.10, avatar: 'https://ui-avatars.com/api/?name=Jessica&background=random', tipsEarnedPOS: 800, tipsEarnedQR: 200 }
];

const INITIAL_INVENTORY: InventoryItem[] = [
    { id: '1', name: 'ZO Daily Power Defense', category: 'Retail', sku: 'ZO-DPD', stockLevel: 8, minLevel: 4, price: 175, lastRestock: '2024-05-01' },
    { id: '2', name: 'VI Peel Kit', category: 'Backbar', sku: 'VI-PP', stockLevel: 12, minLevel: 5, price: 150, lastRestock: '2024-04-15' }
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: 'a1', clientId: '1', clientName: 'Sarah Jenkins', service: 'Fire & Ice Facial', date: '2024-05-28', time: '10:00', duration: 60, staff: 'Jessica', status: 'Confirmed', source: 'Website' }
];

export const MOCK_CLIENTS: Client[] = loadData('clients', INITIAL_CLIENTS);
export const MOCK_APPOINTMENTS: Appointment[] = loadData('appointments', INITIAL_APPOINTMENTS);
export const MOCK_INVENTORY: InventoryItem[] = loadData('inventory', INITIAL_INVENTORY);
export const MOCK_STAFF: StaffMember[] = loadData('staff', INITIAL_STAFF);
export const BODY_AREAS: BodyArea[] = loadData('services', INITIAL_BODY_AREAS);
