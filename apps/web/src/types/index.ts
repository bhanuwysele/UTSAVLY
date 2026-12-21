export type UserRole =
  "customer" | "vendor" | "organizer" | "admin" | "superadmin";

export type EventType =
  | "Wedding"
  | "Engagement"
  | "Reception"
  | "Haldi & Mehndi"
  | "Sangeet"
  | "Birthday"
  | "Anniversary"
  | "Housewarming"
  | "Baby Shower"
  | "Cradle Ceremony"
  | "Naming Ceremony"
  | "Seemantham"
  | "Half Saree Function"
  | "Dhoti Ceremony"
  | "Religious Puja"
  | "Festival Celebration"
  | "Graduation / Convocation"
  | "Corporate Function"
  | "Product Launch"
  | "Private Party"
  | "Concert / Public Show"
  | "Other Celebration";

export interface EventTaxonomyBranch {
  code: string;
  title: string;
  description: string;
  subtypes: string[];
  accent: string;
}

export type ServiceGroup = "essential" | "optional" | "specialized";

export type CategorySlug =
  | "function-halls"
  | "banquet-halls"
  | "farmhouses"
  | "resorts"
  | "convention-halls"
  | "event-gardens"
  | "decorations"
  | "photography"
  | "videography"
  | "catering"
  | "tent-houses"
  | "makeup-artists"
  | "mehndi-designers"
  | "costume-designers"
  | "equipment-rentals"
  | "event-planning-coordination"
  | "themed-miniature-setup"
  | "pre-wedding-locations"
  | "digital-invitations-gifting"
  | "celebrity-appearances"
  | "miscellaneous-services"
  | "djs"
  | "live-bands"
  | "orchestra"
  | "traditional-band-baraat"
  | "dancers"
  | "magic-shows"
  | "live-painting"
  | "event-content-creators"
  | "candid-bts-creators"
  | "anchors"
  | "photo-booths"
  | "other-performers";

export interface ServiceCategory {
  slug: CategorySlug;
  name: string;
  shortName: string;
  group: ServiceGroup;
  description: string;
  iconName: string;
  startingFrom: number;
  image: string;
  vendorCount: number;
}

export type VerificationBadgeLevel =
  | "Contact Verified"
  | "Identity Verified"
  | "Business Verified"
  | "Service Verified"
  | "Premium Trust";

export interface VendorKYC {
  businessType: string;
  panMasked: string;
  gstin?: string;
  bankVerified: boolean;
  selfieLiveness: boolean;
  liveVideoStatus: "Completed" | "Scheduled" | "Not Required";
  documentTypes: string[];
}

export interface VendorPackage {
  id: string;
  name: string;
  price: number;
  unit: string;
  summary: string;
  deliverables: string[];
  popular?: boolean;
}

export interface CatererMenuItem {
  id: string;
  name: string;
  isVeg: boolean;
  isJainFriendly?: boolean;
  note?: string;
}

export interface CatererMenuSection {
  sectionName: string;
  items: CatererMenuItem[];
}

export interface VendorReview {
  id: string;
  author: string;
  eventType: string;
  rating: number;
  date: string;
  comment: string;
}

export interface VendorFAQ {
  question: string;
  answer: string;
}

export interface Vendor {
  id: string;
  name: string;
  tagline: string;
  category: CategorySlug;
  secondaryCategories?: CategorySlug[];
  locality: string;
  city: string;
  address: string;
  distanceKm?: number;
  startingPrice: number;
  priceUnit: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  featured?: boolean;
  verificationStatus: "approved" | "pending" | "rejected";
  verificationBadges?: VerificationBadgeLevel[];
  kycDetails?: VendorKYC;
  urgentAvailable?: boolean;
  urgentRateNote?: string;
  sustainable?: boolean;
  sustainabilityTags?: string[];
  subscriptionTier?: "Standard" | "Featured" | "Premium Partner";
  isDemoSample?: boolean;
  coverImage: string;
  gallery: string[];
  description: string;
  capacity?: { min: number; max: number };
  facilities?: string[];
  photographyStyle?: string[];
  cuisineTypes?: string[];
  perPlateVeg?: number;
  perPlateNonVeg?: number;
  menuCatalog?: CatererMenuSection[];
  decorThemes?: string[];
  makeupStyles?: string[];
  experienceMeta?: string;
  packages: VendorPackage[];
  additionalCharges: string[];
  availability: {
    status: "Available" | "Limited Dates" | "Booked Soon";
    blockedDates: string[];
    availableDates: string[];
  };
  reviews: VendorReview[];
  faqs: VendorFAQ[];
  phone: string;
  email: string;
  responseTime: string;
}

export interface SearchQuery {
  eventType: EventType | string;
  location: string;
  date: string;
  guests: number;
  budget: number;
  category?: CategorySlug | "all";
}

export interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  dueLabel: string;
  functionId?: string;
}

export interface TimelineSlot {
  id: string;
  time: string;
  title: string;
  owner: string;
  category?: string;
  status: "Scheduled" | "Confirmed" | "Completed";
}

export interface EventFunctionVendor {
  vendorId: string;
  vendorName: string;
  category: CategorySlug;
  allocatedAmount: number;
  paidAmount: number;
  sharedNote?: string;
  sharedSubEventIds?: string[];
  status: "Shortlisted" | "Quote Requested" | "Confirmed" | "Paid";
}

export type LivestreamMode = "none" | "own" | "provider" | "photo-addon";

export interface SubEventLivestreamConfig {
  mode: LivestreamMode;
  providerId?: string;
  providerName?: string;
  accessType:
    "Private Invite-Only" | "Password Protected" | "OTP Verified Guests";
  passcode: string;
  streamUrlSlug: string;
  startTime: string;
  endTime: string;
  recordingEnabled: boolean;
  backupNote: string;
  allowedGuestGroups: string[];
}

export interface EventFunction {
  id: string;
  name: string;
  description?: string;
  date: string;
  timeSlot: string;
  venueName: string;
  location?: string;
  guestCount?: number;
  allocatedBudget: number;
  recommendedCategories?: CategorySlug[];
  vendors: EventFunctionVendor[];
  checklist: ChecklistItem[];
  timeline?: TimelineSlot[];
  livestream?: SubEventLivestreamConfig;
  notes?: string;
  documents?: string[];
}

export interface PlannedEvent {
  id: string;
  name: string;
  type: EventType;
  isSingleEventMode?: boolean;
  date: string;
  location: string;
  guestCount: number;
  totalBudget: number;
  description: string;
  livestreamEnabled?: boolean;
  livestreamPasscode?: string;
  functions: EventFunction[];
  createdAt: string;
}

export type InspirationCategory =
  | "Decoration"
  | "Photography"
  | "Makeup"
  | "Mehndi"
  | "Catering"
  | "Wedding Concepts"
  | "Entertainment"
  | "Event Content Creation";

export interface CommunityComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorLocality: string;
  relatedServiceSlug?: CategorySlug;
  category: InspirationCategory;
  collection: string;
  title: string;
  caption: string;
  image: string;
  likes: number;
  saves: number;
  comments: CommunityComment[];
  tags: string[];
  reported?: boolean;
  reportReason?: string;
  createdAt: string;
}

export interface ChatMessageItem {
  id: string;
  senderRole: "customer" | "vendor";
  senderName: string;
  text: string;
  timestamp: string;
}

export interface CustomRequirementPayload {
  category: CategorySlug;
  parentEventId?: string;
  parentEventName?: string;
  subEventId?: string;
  subEventName?: string;
  selectedOptions: Record<string, string | number | boolean | string[]>;
  summaryLines: string[];
  unavailableCustomRequests?: string[];
  referenceImageUrl?: string;
  specialInstructions: string;
}

export interface Enquiry {
  id: string;
  vendorId: string;
  vendorName: string;
  customerName: string;
  parentEventId?: string;
  parentEventName?: string;
  subEventId?: string;
  subEventName?: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  budget: number;
  message: string;
  customRequirement?: CustomRequirementPayload;
  isUrgent?: boolean;
  rfqBatchId?: string;
  messages?: ChatMessageItem[];
  status: "Pending" | "Quoted" | "Accepted" | "Declined";
  createdAt: string;
}

export interface QuotationLineItem {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  id: string;
  enquiryId?: string;
  vendorId: string;
  vendorName: string;
  customerName: string;
  parentEventId?: string;
  subEventId?: string;
  subEventName?: string;
  eventType: string;
  eventDate: string;
  items: QuotationLineItem[];
  labourCharges?: number;
  travelCharges?: number;
  equipmentCharges?: number;
  taxes?: number;
  optionalAddOns?: QuotationLineItem[];
  additionalCharges: number;
  discount: number;
  totalAmount: number;
  depositPercent?: number;
  advanceAmount?: number;
  remainingAmount?: number;
  inclusions?: string[];
  exclusions?: string[];
  cancellationPolicy?: string;
  isVendorConfirmed?: boolean;
  revisionNumber?: number;
  validUntil: string;
  notes: string;
  status: "Sent" | "Accepted" | "Revision Requested" | "Declined" | "Expired";
  createdAt: string;
}

export interface Booking {
  id: string;
  vendorId: string;
  vendorName: string;
  category: CategorySlug;
  customerName: string;
  parentEventId?: string;
  subEventId?: string;
  subEventName?: string;
  eventName: string;
  eventDate: string;
  totalAmount: number;
  paidAmount: number;
  platformCommission?: number;
  status: "Confirmed" | "Deposit Paid" | "Completed" | "Cancelled";
  refundAmount?: number;
}

export interface PaymentTransaction {
  id: string;
  referenceId: string;
  title: string;
  method: "UPI" | "Card" | "NetBanking" | "Wallet";
  amount: number;
  convenienceFee: number;
  commissionHeld: number;
  vendorPayout: number;
  type:
    | "Booking Deposit"
    | "Ticket Purchase"
    | "Rental Deposit"
    | "Celebrity Escrow"
    | "Refund";
  status: "Success" | "Refunded";
  date: string;
}

// CELEBRITY & SPECIAL APPEARANCE BOOKING
export type CelebrityTalentType =
  | "Film Actor / Actress"
  | "Television Personality"
  | "Playback Singer / Musician"
  | "Influencer & Content Creator"
  | "Sports Personality"
  | "Celebrity Anchor & Host"
  | "Chief Guest & Public Personality";

export type CelebrityAppearanceFormat =
  | "Chief Guest"
  | "Live Performance"
  | "Keynote / Speech"
  | "Meet & Greet"
  | "Ribbon Cutting / Inauguration"
  | "Virtual Appearance";

export interface AuthorizedRepresentative {
  agencyName: string;
  representativeName: string;
  verifiedAgency: boolean;
  verificationBadge: string;
  responseSla: string;
}

export interface CelebrityProfile {
  id: string;
  name: string;
  profession: string;
  talentType: CelebrityTalentType;
  bio: string;
  baseCity: string;
  travelPolicy: string;
  photo: string;
  mediaGallery: string[];
  acceptedEventTypes: string[];
  availableFormats: CelebrityAppearanceFormat[];
  indicativeBudgetBand: string;
  availabilityNote: string;
  representative: AuthorizedRepresentative;
}

export interface CelebrityBookingEnquiry {
  id: string;
  celebrityId: string;
  celebrityName: string;
  agencyName: string;
  parentEventId?: string;
  parentEventName?: string;
  subEventId?: string;
  subEventName?: string;
  eventType: string;
  eventDate: string;
  location: string;
  expectedAudience: number;
  purpose: string;
  durationLabel: string;
  mode: "In-Person" | "Virtual";
  format: CelebrityAppearanceFormat;
  mediaInteraction: string;
  travelAndStay: string;
  securityAndTech: string;
  budgetRange: string;
  instructions: string;
  status:
    | "Pending Authorized Representative Review"
    | "Representative Quoted & Terms Shared"
    | "Contract Accepted — Deposit Due"
    | "Confirmed by Agency";
  representativeTerms?: string;
  quotedFee?: number;
  createdAt: string;
}

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  available: number;
  total: number;
  perks: string;
}

export interface PublicEvent {
  id: string;
  title: string;
  category:
    | "Concert"
    | "Comedy Show"
    | "Exhibition"
    | "Festival"
    | "Theater"
    | "Charity";
  organizerName: string;
  locality: string;
  venue: string;
  date: string;
  time: string;
  coverImage: string;
  description: string;
  seatMapEnabled: boolean;
  waitlistEnabled: boolean;
  livestream?: {
    enabled: boolean;
    accessMode: "password" | "invite-only";
    passcode: string;
  };
  tiers: TicketTier[];
}

export interface PurchasedTicket {
  id: string;
  eventId: string;
  eventTitle: string;
  tierName: string;
  quantity: number;
  seatLabels: string[];
  totalPaid: number;
  qrCode: string;
  holderName: string;
  checkedIn: boolean;
  checkedInAt?: string;
  purchasedAt: string;
}

export interface RentalItem {
  id: string;
  kind: "equipment" | "outfit";
  name: string;
  vendorId: string;
  vendorName: string;
  locality: string;
  categoryLabel: string;
  image: string;
  pricePerDay: number;
  damageDeposit: number;
  deliveryFee: number;
  availableQty: number;
  setupIncluded?: boolean;
  sizes?: string[];
  color?: string;
  occasion?: string;
  designer?: string;
}

export interface RentalOrder {
  id: string;
  itemId: string;
  itemName: string;
  vendorName: string;
  quantity: number;
  days: number;
  selectedSize?: string;
  deliveryLocation: string;
  startDate: string;
  totalRentalFee: number;
  depositHeld: number;
  status: "Confirmed" | "Dispatched";
}

export interface GiftContribution {
  id: string;
  contributorName: string;
  amount: number;
  message: string;
  upiRef: string;
  thanked: boolean;
  date: string;
}

export interface SharedAlbumPhoto {
  id: string;
  uploadedBy: string;
  caption: string;
  image: string;
  uploadedAt: string;
}

export interface InvitationSubEvent {
  id: string;
  subEventId?: string;
  functionName: string;
  date: string;
  time: string;
  venue: string;
  mapLink?: string;
  description?: string;
  dressCode: string;
  rsvpYes: number;
  rsvpDeclined?: number;
  rsvpPending: number;
  livestreamEnabled?: boolean;
  livestreamPasscode?: string;
}

export interface InvitationGuestGroup {
  id: string;
  name: string;
  guestCount: number;
  assignedSubEventIds: string[];
  deliveredStatus: "Sent" | "Delivered" | "Opened";
  rsvpSummary: string;
}

export interface DigitalInvitationRecord {
  id: string;
  mode: "combined" | "single";
  parentEventId?: string;
  title: string;
  occasionTemplate: string;
  hosts: string;
  customMessage: string;
  language: "English" | "Telugu + English" | "Hindi + English";
  templateStyle: "Midnight Velvet" | "Royal Magenta" | "Burgundy Heritage";
  selectedSubEventIds: string[];
  assignedGroupIds: string[];
  includeGiftQr: boolean;
  createdAt: string;
}

export interface DigitalInvitationHub {
  id: string;
  eventTitle: string;
  hosts: string;
  templateStyle: "Midnight Velvet" | "Royal Magenta" | "Burgundy Heritage";
  upiId: string;
  giftPrivacy: "invited-only" | "public";
  albumQrCode: string;
  subEvents: InvitationSubEvent[];
  guestGroups: InvitationGuestGroup[];
  createdInvitations: DigitalInvitationRecord[];
  contributions: GiftContribution[];
  sharedAlbum: SharedAlbumPhoto[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  reason: string;
  timestamp: string;
}

export interface ComplaintTicket {
  id: string;
  reporter: string;
  subject: string;
  targetVendor: string;
  severity: "Low" | "Medium" | "High";
  status: "Open" | "Investigating" | "Resolved";
  createdAt: string;
}

export interface PlatformConfig {
  defaultCommissionPercent: number;
  premiumCommissionPercent: number;
  convenienceFeeFlat: number;
  urgentSurchargePercent: number;
  fullRefundDaysBefore: number;
  partialRefundDaysBefore: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  role: UserRole | "all";
  link?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning";
}
