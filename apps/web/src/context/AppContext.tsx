import { useQuery } from "@tanstack/react-query";
import { getDirectory } from "@utsavly/shared";
import { comparisonIssue, restoreSelection } from "@utsavly/shared";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AppNotification,
  AuditLogEntry,
  Booking,
  CelebrityBookingEnquiry,
  CelebrityProfile,
  CommunityPost,
  ComplaintTicket,
  CustomRequirementPayload,
  DigitalInvitationHub,
  DigitalInvitationRecord,
  Enquiry,
  GiftContribution,
  InvitationGuestGroup,
  PaymentTransaction,
  PlannedEvent,
  PlatformConfig,
  PublicEvent,
  PurchasedTicket,
  Quotation,
  RentalItem,
  RentalOrder,
  SearchQuery,
  ServiceCategory,
  SharedAlbumPhoto,
  SubEventLivestreamConfig,
  ToastMessage,
  UserRole,
  Vendor,
  VerificationBadgeLevel,
} from "../types";
import { INITIAL_VENDORS } from "../data/vendors";
import { SERVICE_CATEGORIES } from "../data/categories";
import {
  AdminPermissions,
  GeneralAdminAccount,
  ManagedUserRecord,
} from "../types/admin";
import { createDefaultAdminPermissions } from "../utils/adminPermissions";
import { INITIAL_CELEBRITIES } from "../data/celebrities";
import { INITIAL_COMMUNITY_POSTS } from "../data/community";
import {
  INITIAL_BOOKINGS,
  INITIAL_CELEBRITY_ENQUIRIES,
  INITIAL_ENQUIRIES,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTATIONS,
} from "../data/seedState";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COMPLAINTS,
  INITIAL_INVITATION_HUB,
  INITIAL_PLATFORM_CONFIG,
  INITIAL_PUBLIC_EVENTS,
  INITIAL_PURCHASED_TICKETS,
  INITIAL_RENTAL_ITEMS,
  INITIAL_RENTAL_ORDERS,
  INITIAL_TRANSACTIONS,
} from "../data/brdModules";

interface PersistedState {
  role: UserRole;
  vendors: Vendor[];
  communityPosts: CommunityPost[];
  events: PlannedEvent[];
  activeEventId: string;
  searchQuery: SearchQuery;
  savedVendorIds: string[];
  compareVendorIds: string[];
  likedPostIds: string[];
  savedPostIds: string[];
  followedVendorIds: string[];
  enquiries: Enquiry[];
  quotations: Quotation[];
  bookings: Booking[];
  transactions: PaymentTransaction[];
  publicEvents: PublicEvent[];
  purchasedTickets: PurchasedTicket[];
  waitlistedEventIds: string[];
  rentalItems: RentalItem[];
  rentalOrders: RentalOrder[];
  invitationHub: DigitalInvitationHub;
  celebrities: CelebrityProfile[];
  celebrityEnquiries: CelebrityBookingEnquiry[];
  auditLogs: AuditLogEntry[];
  complaints: ComplaintTicket[];
  platformConfig: PlatformConfig;
  notifications: AppNotification[];
  activeVendorId: string;
  generalAdmins: GeneralAdminAccount[];
  managedUsers: ManagedUserRecord[];
  serviceCategories: ServiceCategory[];
  inactiveCategorySlugs: string[];
  hiddenEventIds: string[];
}

const STORAGE_KEY = "utsavly_prototype_state_v3";

const DEFAULT_SEARCH_QUERY: SearchQuery = {
  eventType: "Wedding",
  location: "Uppal, Hyderabad",
  date: "2027-02-07",
  guests: 300,
  budget: 500000,
  category: "all",
};

const INITIAL_GENERAL_ADMINS: GeneralAdminAccount[] = [
  {
    id: "adm-default",
    name: "Utsavly Moderator",
    email: "admin@utsavly.in",
    status: "active",
    permissions: createDefaultAdminPermissions(),
    createdAt: "2026-01-10",
    lastActive: "Today",
  },
];

const INITIAL_MANAGED_USERS: ManagedUserRecord[] = [
  {
    id: "usr-cust-1",
    name: "Ananya Rao",
    email: "customer@utsavly.in",
    role: "customer",
    status: "active",
    city: "Hyderabad",
    phone: "+91 98480 11223",
    joinedAt: "2026-01-15",
  },
  {
    id: "usr-org-1",
    name: "Hyderabad Live Collective",
    email: "organizer@utsavly.in",
    role: "organizer",
    status: "active",
    city: "Hyderabad",
    phone: "+91 98480 44556",
    joinedAt: "2026-02-01",
  },
];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const catalog = parsed.vendors?.length ? parsed.vendors : INITIAL_VENDORS;
      return {
        role: parsed.role ?? "customer",
        vendors: parsed.vendors?.length ? parsed.vendors : INITIAL_VENDORS,
        communityPosts: parsed.communityPosts?.length
          ? parsed.communityPosts
          : INITIAL_COMMUNITY_POSTS,
        events: parsed.events?.length ? parsed.events : INITIAL_EVENTS,
        activeEventId: parsed.activeEventId ?? INITIAL_EVENTS[0].id,
        searchQuery: parsed.searchQuery ?? DEFAULT_SEARCH_QUERY,
        savedVendorIds: restoreSelection(catalog, parsed.savedVendorIds, false),
        compareVendorIds: restoreSelection(
          catalog,
          parsed.compareVendorIds,
          true,
        ),
        likedPostIds: parsed.likedPostIds ?? ["post-1"],
        savedPostIds: parsed.savedPostIds ?? ["post-1", "post-2"],
        followedVendorIds: parsed.followedVendorIds ?? [
          "v-mogra-atelier-decor",
        ],
        enquiries: parsed.enquiries ?? INITIAL_ENQUIRIES,
        quotations: parsed.quotations ?? INITIAL_QUOTATIONS,
        bookings: parsed.bookings ?? INITIAL_BOOKINGS,
        transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
        publicEvents: parsed.publicEvents?.length
          ? parsed.publicEvents
          : INITIAL_PUBLIC_EVENTS,
        purchasedTickets: parsed.purchasedTickets ?? INITIAL_PURCHASED_TICKETS,
        waitlistedEventIds: parsed.waitlistedEventIds ?? [],
        rentalItems: parsed.rentalItems?.length
          ? parsed.rentalItems
          : INITIAL_RENTAL_ITEMS,
        rentalOrders: parsed.rentalOrders ?? INITIAL_RENTAL_ORDERS,
        invitationHub: parsed.invitationHub ?? INITIAL_INVITATION_HUB,
        celebrities: parsed.celebrities?.length
          ? parsed.celebrities
          : INITIAL_CELEBRITIES,
        celebrityEnquiries:
          parsed.celebrityEnquiries ?? INITIAL_CELEBRITY_ENQUIRIES,
        auditLogs: parsed.auditLogs ?? INITIAL_AUDIT_LOGS,
        complaints: parsed.complaints ?? INITIAL_COMPLAINTS,
        platformConfig: parsed.platformConfig ?? INITIAL_PLATFORM_CONFIG,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        activeVendorId: parsed.activeVendorId ?? "v-uppal-srisai",
        generalAdmins: parsed.generalAdmins?.length
          ? parsed.generalAdmins
          : INITIAL_GENERAL_ADMINS,
        managedUsers: parsed.managedUsers?.length
          ? parsed.managedUsers
          : INITIAL_MANAGED_USERS,
        serviceCategories: parsed.serviceCategories?.length
          ? parsed.serviceCategories
          : SERVICE_CATEGORIES,
        inactiveCategorySlugs: parsed.inactiveCategorySlugs ?? [],
        hiddenEventIds: parsed.hiddenEventIds ?? [],
      };
    }
  } catch {
    // Fallback
  }

  return {
    role: "customer",
    vendors: INITIAL_VENDORS,
    communityPosts: INITIAL_COMMUNITY_POSTS,
    events: INITIAL_EVENTS,
    activeEventId: INITIAL_EVENTS[0].id,
    searchQuery: DEFAULT_SEARCH_QUERY,
    savedVendorIds: [],
    compareVendorIds: [],
    likedPostIds: ["post-1"],
    savedPostIds: ["post-1", "post-2"],
    followedVendorIds: ["v-mogra-atelier-decor"],
    enquiries: INITIAL_ENQUIRIES,
    quotations: INITIAL_QUOTATIONS,
    bookings: INITIAL_BOOKINGS,
    transactions: INITIAL_TRANSACTIONS,
    publicEvents: INITIAL_PUBLIC_EVENTS,
    purchasedTickets: INITIAL_PURCHASED_TICKETS,
    waitlistedEventIds: [],
    rentalItems: INITIAL_RENTAL_ITEMS,
    rentalOrders: INITIAL_RENTAL_ORDERS,
    invitationHub: INITIAL_INVITATION_HUB,
    celebrities: INITIAL_CELEBRITIES,
    celebrityEnquiries: INITIAL_CELEBRITY_ENQUIRIES,
    auditLogs: INITIAL_AUDIT_LOGS,
    complaints: INITIAL_COMPLAINTS,
    platformConfig: INITIAL_PLATFORM_CONFIG,
    notifications: INITIAL_NOTIFICATIONS,
    activeVendorId: "v-uppal-srisai",
    generalAdmins: INITIAL_GENERAL_ADMINS,
    managedUsers: INITIAL_MANAGED_USERS,
    serviceCategories: SERVICE_CATEGORIES,
    inactiveCategorySlugs: [],
    hiddenEventIds: [],
  };
}

interface AppContextValue extends PersistedState {
  storageError: boolean;
  retryStorage: () => void;
  toasts: ToastMessage[];
  showToast: (
    title: string,
    description?: string,
    variant?: "success" | "info" | "warning",
  ) => void;
  dismissToast: (id: string) => void;
  setRole: (role: UserRole) => void;
  setSearchQuery: (
    updater: SearchQuery | ((prev: SearchQuery) => SearchQuery),
  ) => void;
  toggleSaveVendor: (vendorId: string) => void;
  toggleCompareVendor: (vendorId: string) => void;
  removeCompareVendor: (vendorId: string) => void;
  clearCompare: () => void;
  createEnquiry: (
    enquiry: Omit<Enquiry, "id" | "status" | "createdAt">,
  ) => void;
  sendMultiVendorRfq: (payload: {
    vendorIds: string[];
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
  }) => void;
  addEnquiryMessage: (
    enquiryId: string,
    senderRole: "customer" | "vendor",
    senderName: string,
    text: string,
  ) => void;
  createQuotation: (
    quote: Omit<Quotation, "id" | "createdAt" | "status">,
  ) => void;
  reviseQuotation: (quoteId: string, newTotal: number, notes: string) => void;
  updateQuotationStatus: (
    quoteId: string,
    status: Quotation["status"],
    paymentMethod?: PaymentTransaction["method"],
  ) => void;
  cancelBookingWithRefund: (bookingId: string) => void;
  createEvent: (event: PlannedEvent) => void;
  updateEvent: (event: PlannedEvent) => void;
  setActiveEventId: (id: string) => void;
  addVendorToEventFunction: (
    eventId: string,
    functionId: string,
    vendor: Vendor,
    allocatedAmount?: number,
  ) => void;
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  toggleFollowVendor: (vendorId: string) => void;
  addCommentToPost: (postId: string, text: string) => void;
  reportPost: (postId: string, reason: string) => void;
  resolveReportedPost: (postId: string, action: "dismiss" | "remove") => void;
  publishCommunityPost: (
    post: Omit<
      CommunityPost,
      "id" | "likes" | "saves" | "comments" | "createdAt"
    >,
  ) => void;
  registerVendor: (vendor: Vendor) => void;
  verifyVendor: (
    vendorId: string,
    status: "approved" | "rejected",
    reason?: string,
    badges?: VerificationBadgeLevel[],
  ) => void;
  updateVendorProfile: (vendorId: string, patch: Partial<Vendor>) => void;
  setActiveVendorId: (vendorId: string) => void;
  createPublicEvent: (event: PublicEvent) => void;
  purchaseTicket: (payload: {
    eventId: string;
    tierId: string;
    quantity: number;
    seatLabels: string[];
    holderName: string;
    method: PaymentTransaction["method"];
  }) => PurchasedTicket | null;
  scanTicketQr: (qrCode: string) => {
    valid: boolean;
    message: string;
    ticket?: PurchasedTicket;
  };
  toggleEventWaitlist: (eventId: string) => void;
  createRentalOrder: (
    order: Omit<RentalOrder, "id" | "status">,
    method: PaymentTransaction["method"],
  ) => void;
  updateInvitationHub: (patch: Partial<DigitalInvitationHub>) => void;
  createInvitationRecord: (
    record: Omit<DigitalInvitationRecord, "id" | "createdAt">,
  ) => void;
  createGuestGroup: (group: Omit<InvitationGuestGroup, "id">) => void;
  updateSubEventLivestream: (
    eventId: string,
    subEventId: string,
    livestream: SubEventLivestreamConfig,
  ) => void;
  createCelebrityEnquiry: (
    payload: Omit<CelebrityBookingEnquiry, "id" | "status" | "createdAt">,
  ) => void;
  updateCelebrityEnquiryStatus: (
    id: string,
    status: CelebrityBookingEnquiry["status"],
    terms?: string,
    quotedFee?: number,
    method?: PaymentTransaction["method"],
  ) => void;
  addGiftContribution: (
    gift: Omit<GiftContribution, "id" | "thanked" | "date">,
  ) => void;
  toggleThankGift: (giftId: string) => void;
  addSharedAlbumPhoto: (
    photo: Omit<SharedAlbumPhoto, "id" | "uploadedAt">,
  ) => void;
  resolveComplaint: (id: string, status: ComplaintTicket["status"]) => void;
  escalateComplaint: (id: string, note?: string) => void;
  updatePlatformConfig: (patch: Partial<PlatformConfig>) => void;
  createGeneralAdmin: (
    admin: Omit<GeneralAdminAccount, "id" | "createdAt">,
  ) => void;
  updateGeneralAdmin: (id: string, patch: Partial<GeneralAdminAccount>) => void;
  toggleGeneralAdminStatus: (id: string) => void;
  updateGeneralAdminPermissions: (
    id: string,
    permissions: AdminPermissions,
  ) => void;
  updateManagedUser: (id: string, patch: Partial<ManagedUserRecord>) => void;
  toggleManagedUserStatus: (id: string) => void;
  deleteManagedUser: (id: string) => void;
  deleteVendor: (vendorId: string) => void;
  toggleEventVisibility: (eventId: string) => void;
  deleteEvent: (eventId: string) => void;
  addServiceCategory: (cat: ServiceCategory) => void;
  updateServiceCategory: (
    slug: string,
    patch: Partial<ServiceCategory>,
  ) => void;
  toggleServiceCategoryStatus: (slug: string) => void;
  deleteServiceCategory: (slug: string) => void;
  updateBookingStatus: (bookingId: string, status: Booking["status"]) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const base =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
  const directory = useQuery({
    queryKey: ["directory", base],
    queryFn: ({ signal }) => getDirectory(base, signal),
    retry: false,
    enabled: import.meta.env.DEV,
  });
  const vendors = React.useMemo(() => {
    if (!directory.data) return state.vendors;
    const templates = new Map(state.vendors.map((v) => [v.id, v]));
    const approved = directory.data.listings.map((profile) => {
      const original = templates.get(profile.id);
      return {
        city: "Hyderabad",
        address: "",
        reviewCount: 0,
        reviews: [],
        faqs: [],
        phone: "",
        email: "",
        ...original,
        ...profile,
      } as Vendor;
    });
    return [
      ...approved,
      ...state.vendors.filter(
        (v) =>
          v.verificationStatus !== "approved" &&
          !approved.some((a) => a.id === v.id),
      ),
    ];
  }, [state.vendors, directory.data]);
  const [storageError, report] = useState(false);
  const [attempt, retry] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      report(false);
    } catch {
      report(true);
    }
  }, [state, attempt]);

  const showToast = (
    title: string,
    description?: string,
    variant: "success" | "info" | "warning" = "success",
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setRole = React.useCallback((role: UserRole) => {
    setState((prev) => (prev.role === role ? prev : { ...prev, role }));
  }, []);

  const setSearchQuery = (
    updater: SearchQuery | ((prev: SearchQuery) => SearchQuery),
  ) => {
    setState((prev) => ({
      ...prev,
      searchQuery:
        typeof updater === "function" ? updater(prev.searchQuery) : updater,
    }));
  };

  const toggleSaveVendor = (vendorId: string) => {
    const vendor = vendors.find((v) => v.id === vendorId);
    const exists = state.savedVendorIds.includes(vendorId);
    setState((prev) => ({
      ...prev,
      savedVendorIds: exists
        ? prev.savedVendorIds.filter((id) => id !== vendorId)
        : [...prev.savedVendorIds, vendorId],
    }));
    showToast(
      exists ? "Removed from Shortlist" : "Saved to Shortlist",
      vendor?.name,
      exists ? "info" : "success",
    );
  };

  const toggleCompareVendor = (vendorId: string) => {
    const target = vendors.find((v) => v.id === vendorId);
    if (!target) return;

    const already = state.compareVendorIds.includes(vendorId);
    if (already) {
      setState((prev) => ({
        ...prev,
        compareVendorIds: prev.compareVendorIds.filter((id) => id !== vendorId),
      }));
      showToast("Removed from Compare", target.name, "info");
      return;
    }

    const existingVendors = state.compareVendorIds
      .map((id) => vendors.find((v) => v.id === id))
      .filter((v): v is Vendor => Boolean(v));

    const issue = comparisonIssue(existingVendors, target);
    if (issue) {
      showToast("Comparison unchanged", issue, "warning");
      return;
    }
    setState((prev) => ({
      ...prev,
      compareVendorIds: [...prev.compareVendorIds, vendorId],
    }));
    showToast(
      "Added to Comparison",
      `${target.name} (${state.compareVendorIds.length + 1}/3)`,
      "success",
    );
  };

  const removeCompareVendor = (vendorId: string) => {
    setState((prev) => ({
      ...prev,
      compareVendorIds: prev.compareVendorIds.filter((id) => id !== vendorId),
    }));
  };

  const clearCompare = () => {
    setState((prev) => ({ ...prev, compareVendorIds: [] }));
  };

  const createEnquiry = (
    enquiry: Omit<Enquiry, "id" | "status" | "createdAt">,
  ) => {
    const newEnquiry: Enquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: "customer",
          senderName: enquiry.customerName,
          text: enquiry.message,
          timestamp: "Just now",
        },
      ],
      status: "Pending",
      createdAt: "Just now",
    };
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: enquiry.isUrgent
        ? "Urgent Service Enquiry"
        : "New Enquiry Submitted",
      message: `${enquiry.customerName} requested a quote from ${enquiry.vendorName}.`,
      time: "Just now",
      read: false,
      role: "all",
      link: "/dashboard/vendor",
    };
    setState((prev) => ({
      ...prev,
      enquiries: [newEnquiry, ...prev.enquiries],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(
      "Sample enquiry saved",
      `${enquiry.vendorName} typically replies promptly.`,
      "success",
    );
  };

  const sendMultiVendorRfq: AppContextValue["sendMultiVendorRfq"] = (
    payload,
  ) => {
    const batchId = `rfq-${Date.now()}`;
    const created: Enquiry[] = Array.from(new Set(payload.vendorIds))
      .map((vid, idx): Enquiry | null => {
        const v = vendors.find((ven) => ven.id === vid);
        if (!v || v.verificationStatus !== "approved") return null;
        return {
          id: `enq-${Date.now()}-${idx}`,
          vendorId: v.id,
          vendorName: v.name,
          customerName: payload.customerName,
          parentEventId: payload.parentEventId,
          parentEventName: payload.parentEventName,
          subEventId: payload.subEventId,
          subEventName: payload.subEventName,
          eventType: payload.eventType,
          eventDate: payload.eventDate,
          location: payload.location,
          guestCount: payload.guestCount,
          budget: payload.budget,
          message: payload.message,
          customRequirement: payload.customRequirement,
          isUrgent: payload.isUrgent,
          rfqBatchId: batchId,
          messages: [
            {
              id: `msg-${Date.now()}-${idx}`,
              senderRole: "customer",
              senderName: payload.customerName,
              text: payload.message,
              timestamp: "Just now",
            },
          ],
          status: "Pending" as const,
          createdAt: "Just now",
        };
      })
      .filter((item): item is Enquiry => Boolean(item));

    if (created.length === 0) return;

    setState((prev) => ({
      ...prev,
      enquiries: [...created, ...prev.enquiries],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Sample request saved",
          message: `Broadcasted RFQ to ${created.length} shortlisted vendors simultaneously.`,
          time: "Just now",
          read: false,
          role: "all",
          link: "/dashboard/vendor",
        },
        ...prev.notifications,
      ],
    }));
    showToast(
      "Local requests saved",
      `Created sample requests for ${created.length} providers simultaneously.`,
      "success",
    );
  };

  const addEnquiryMessage: AppContextValue["addEnquiryMessage"] = (
    enquiryId,
    senderRole,
    senderName,
    text,
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiryId
          ? {
              ...e,
              messages: [
                ...(e.messages || []),
                {
                  id: `msg-${Date.now()}`,
                  senderRole,
                  senderName,
                  text: trimmed,
                  timestamp: "Just now",
                },
              ],
            }
          : e,
      ),
    }));
  };

  const createQuotation = (
    quote: Omit<Quotation, "id" | "createdAt" | "status">,
  ) => {
    const newQuote: Quotation = {
      ...quote,
      id: `qt-${Date.now()}`,
      revisionNumber: quote.revisionNumber ?? 1,
      depositPercent: quote.depositPercent ?? 25,
      status: "Sent",
      createdAt: "Just now",
    };
    setState((prev) => ({
      ...prev,
      quotations: [newQuote, ...prev.quotations],
      enquiries: prev.enquiries.map((e) =>
        e.id === quote.enquiryId ? { ...e, status: "Quoted" } : e,
      ),
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Quotation Received",
          message: `${quote.vendorName} sent an itemized ₹${quote.totalAmount.toLocaleString("en-IN")} quote.`,
          time: "Just now",
          read: false,
          role: "customer",
          link: "/dashboard/customer?tab=quotations",
        },
        ...prev.notifications,
      ],
    }));
    showToast("Quotation saved", `Sent to ${quote.customerName}`, "success");
  };

  const reviseQuotation = (
    quoteId: string,
    newTotal: number,
    notes: string,
  ) => {
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              totalAmount: newTotal,
              notes,
              revisionNumber: (q.revisionNumber ?? 1) + 1,
              status: "Sent",
            }
          : q,
      ),
    }));
    showToast(
      "Revised Quotation saved",
      `Updated total ₹${newTotal.toLocaleString("en-IN")}`,
      "info",
    );
  };

  const updateQuotationStatus = (
    quoteId: string,
    status: Quotation["status"],
    paymentMethod: PaymentTransaction["method"] = "UPI",
  ) => {
    const quote = state.quotations.find((q) => q.id === quoteId);
    setState((prev) => {
      const updatedQuotes = prev.quotations.map((q) => {
        if (q.id === quoteId) return { ...q, status };
        // BRD Rule: after a vendor is booked for a date, void competing quotes for same category/date
        if (
          status === "Accepted" &&
          quote &&
          ((!!quote.enquiryId && q.enquiryId === quote.enquiryId) ||
            (!!state.enquiries.find((x) => x.id === quote.enquiryId)
              ?.rfqBatchId &&
              state.enquiries.find((x) => x.id === q.enquiryId)?.rfqBatchId ===
                state.enquiries.find((x) => x.id === quote.enquiryId)
                  ?.rfqBatchId)) &&
          q.eventDate === quote.eventDate &&
          q.id !== quoteId
        ) {
          const vTarget = prev.vendors.find((v) => v.id === quote.vendorId);
          const vOther = prev.vendors.find((v) => v.id === q.vendorId);
          if (vTarget && vOther && vTarget.category === vOther.category) {
            return { ...q, status: "Expired" as const };
          }
        }
        return q;
      });

      let updatedBookings = prev.bookings;
      let updatedTxns = prev.transactions;

      if (status === "Accepted" && quote) {
        const vendor = prev.vendors.find((v) => v.id === quote.vendorId);
        const alreadyBooked = prev.bookings.some(
          (b) =>
            b.vendorId === quote.vendorId && b.eventDate === quote.eventDate,
        );
        if (!alreadyBooked) {
          const depositAmt = Math.round(
            (quote.totalAmount * (quote.depositPercent ?? 25)) / 100,
          );
          const commRate =
            vendor?.subscriptionTier === "Premium Partner"
              ? prev.platformConfig.premiumCommissionPercent
              : prev.platformConfig.defaultCommissionPercent;
          const commissionAmt = Math.round((depositAmt * commRate) / 100);
          const bookingId = `bk-${Date.now()}`;

          updatedBookings = [
            {
              id: bookingId,
              vendorId: quote.vendorId,
              vendorName: quote.vendorName,
              category: vendor?.category ?? "function-halls",
              customerName: quote.customerName,
              parentEventId: quote.parentEventId,
              subEventId: quote.subEventId,
              subEventName: quote.subEventName,
              eventName: `${quote.customerName} ${quote.eventType}${quote.subEventName ? ` — ${quote.subEventName}` : ""}`,
              eventDate: quote.eventDate,
              totalAmount: quote.totalAmount,
              paidAmount: depositAmt,
              platformCommission: commissionAmt,
              status: "Deposit Paid",
            },
            ...prev.bookings,
          ];

          updatedTxns = [
            {
              id: `txn-${Date.now()}`,
              referenceId: bookingId,
              title: `${quote.vendorName} — ${quote.depositPercent ?? 25}% Booking Deposit`,
              method: paymentMethod,
              amount: depositAmt,
              convenienceFee: prev.platformConfig.convenienceFeeFlat,
              commissionHeld: commissionAmt,
              vendorPayout: depositAmt - commissionAmt,
              type: "Booking Deposit",
              status: "Success",
              date: new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
            },
            ...prev.transactions,
          ];
        }
      }
      return {
        ...prev,
        quotations: updatedQuotes,
        bookings: updatedBookings,
        transactions: updatedTxns,
        events:
          status === "Accepted" &&
          quote &&
          quote.parentEventId &&
          quote.subEventId
            ? prev.events.map((ev) => {
                if (ev.id !== quote.parentEventId) return ev;
                const depositAmt = Math.round(
                  (quote.totalAmount * (quote.depositPercent ?? 25)) / 100,
                );
                const vendorObj = prev.vendors.find(
                  (v) => v.id === quote.vendorId,
                );
                return {
                  ...ev,
                  functions: ev.functions.map((fn) => {
                    if (fn.id !== quote.subEventId) return fn;
                    const exists = fn.vendors.some(
                      (v) => v.vendorId === quote.vendorId,
                    );
                    if (exists) {
                      return {
                        ...fn,
                        vendors: fn.vendors.map((v) =>
                          v.vendorId === quote.vendorId
                            ? {
                                ...v,
                                allocatedAmount: quote.totalAmount,
                                paidAmount: depositAmt,
                                status: "Confirmed" as const,
                              }
                            : v,
                        ),
                      };
                    }
                    return {
                      ...fn,
                      vendors: [
                        ...fn.vendors,
                        {
                          vendorId: quote.vendorId,
                          vendorName: quote.vendorName,
                          category: vendorObj?.category ?? "function-halls",
                          allocatedAmount: quote.totalAmount,
                          paidAmount: depositAmt,
                          status: "Confirmed" as const,
                        },
                      ],
                    };
                  }),
                };
              })
            : prev.events,
      };
    });
    showToast(
      `Quotation ${status}`,
      quote?.vendorName,
      status === "Accepted" ? "success" : "info",
    );
  };

  const cancelBookingWithRefund = (bookingId: string) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status === "Cancelled") return;
    const daysOut = Math.max(
      0,
      Math.round(
        (new Date(booking.eventDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24),
      ),
    );
    const refundRatio =
      daysOut >= state.platformConfig.fullRefundDaysBefore
        ? 1
        : daysOut >= state.platformConfig.partialRefundDaysBefore
          ? 0.5
          : 0.15;
    const refundAmt = Math.round(booking.paidAmount * refundRatio);

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: "Cancelled", refundAmount: refundAmt }
          : b,
      ),
      transactions: [
        {
          id: `txn-ref-${Date.now()}`,
          referenceId: bookingId,
          title: `Refund: ${booking.vendorName} (${Math.round(refundRatio * 100)}% policy)`,
          method: "Wallet",
          amount: refundAmt,
          convenienceFee: 0,
          commissionHeld: 0,
          vendorPayout: 0,
          type: "Refund",
          status: "Refunded",
          date: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        },
        ...prev.transactions,
      ],
    }));
    showToast(
      "Booking Cancelled & Refund Initiated",
      `₹${refundAmt.toLocaleString("en-IN")} credited per ${Math.round(refundRatio * 100)}% refund policy.`,
      "info",
    );
  };

  const createEvent = (event: PlannedEvent) => {
    setState((prev) => ({
      ...prev,
      events: [event, ...prev.events],
      activeEventId: event.id,
    }));
    showToast("Event Workspace Created", event.name, "success");
  };

  const updateEvent = (event: PlannedEvent) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === event.id ? event : e)),
    }));
  };

  const setActiveEventId = (id: string) => {
    setState((prev) => ({ ...prev, activeEventId: id }));
  };

  const addVendorToEventFunction = (
    eventId: string,
    functionId: string,
    vendor: Vendor,
    allocatedAmount?: number,
  ) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          functions: evt.functions.map((fn) => {
            if (fn.id !== functionId) return fn;
            if (fn.vendors.some((v) => v.vendorId === vendor.id)) return fn;
            const estAmount =
              allocatedAmount ??
              (vendor.priceUnit === "per plate"
                ? vendor.startingPrice * (fn.guestCount ?? evt.guestCount)
                : vendor.startingPrice);
            return {
              ...fn,
              vendors: [
                ...fn.vendors,
                {
                  vendorId: vendor.id,
                  vendorName: vendor.name,
                  category: vendor.category,
                  allocatedAmount: estAmount,
                  paidAmount: 0,
                  status: "Shortlisted",
                },
              ],
            };
          }),
        };
      }),
    }));
    showToast(
      "Added to Event Plan",
      `${vendor.name} added to your workspace.`,
      "success",
    );
  };

  const toggleLikePost = (postId: string) => {
    const liked = state.likedPostIds.includes(postId);
    setState((prev) => ({
      ...prev,
      likedPostIds: liked
        ? prev.likedPostIds.filter((id) => id !== postId)
        : [...prev.likedPostIds, postId],
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? { ...p, likes: Math.max(0, p.likes + (liked ? -1 : 1)) }
          : p,
      ),
    }));
  };

  const toggleSavePost = (postId: string) => {
    const saved = state.savedPostIds.includes(postId);
    setState((prev) => ({
      ...prev,
      savedPostIds: saved
        ? prev.savedPostIds.filter((id) => id !== postId)
        : [...prev.savedPostIds, postId],
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? { ...p, saves: Math.max(0, p.saves + (saved ? -1 : 1)) }
          : p,
      ),
    }));
    showToast(
      saved ? "Removed from Inspiration Saves" : "Saved to Inspiration Board",
      undefined,
      saved ? "info" : "success",
    );
  };

  const toggleFollowVendor = (vendorId: string) => {
    const following = state.followedVendorIds.includes(vendorId);
    const vendor = vendors.find((v) => v.id === vendorId);
    setState((prev) => ({
      ...prev,
      followedVendorIds: following
        ? prev.followedVendorIds.filter((id) => id !== vendorId)
        : [...prev.followedVendorIds, vendorId],
    }));
    showToast(
      following
        ? `Unfollowed ${vendor?.name ?? "vendor"}`
        : `Following ${vendor?.name ?? "vendor"}`,
      undefined,
      "info",
    );
  };

  const addCommentToPost = (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author:
                    prev.role === "vendor" ? "Studio Partner" : "Ananya (You)",
                  text: trimmed,
                  createdAt: "Just now",
                },
              ],
            }
          : p,
      ),
    }));
    showToast("Comment posted", undefined, "success");
  };

  const reportPost = (postId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId ? { ...p, reported: true, reportReason: reason } : p,
      ),
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Community Post Flagged",
          message: `A post was reported for moderation (${reason}).`,
          time: "Just now",
          read: false,
          role: "admin",
          link: "/dashboard/admin",
        },
        ...prev.notifications,
      ],
    }));
    showToast(
      "Post reported for moderation",
      "Admin team will review shortly.",
      "warning",
    );
  };

  const resolveReportedPost = (
    postId: string,
    action: "dismiss" | "remove",
  ) => {
    setState((prev) => ({
      ...prev,
      communityPosts:
        action === "remove"
          ? prev.communityPosts.filter((p) => p.id !== postId)
          : prev.communityPosts.map((p) =>
              p.id === postId
                ? { ...p, reported: false, reportReason: undefined }
                : p,
            ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: prev.role === "superadmin" ? "Super Admin" : "Admin Moderator",
          action:
            action === "remove"
              ? "Removed Flagged Post"
              : "Dismissed Post Report",
          target: postId,
          reason:
            action === "remove"
              ? "Violated community image policy"
              : "Verified authentic vendor post",
          timestamp: new Date().toLocaleString("en-IN"),
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      action === "remove" ? "Post removed from feed" : "Report dismissed",
      undefined,
      "info",
    );
  };

  const publishCommunityPost = (
    post: Omit<
      CommunityPost,
      "id" | "likes" | "saves" | "comments" | "createdAt"
    >,
  ) => {
    const newPost: CommunityPost = {
      ...post,
      id: `post-${Date.now()}`,
      likes: 1,
      saves: 0,
      comments: [],
      createdAt: "Just now",
    };
    setState((prev) => ({
      ...prev,
      communityPosts: [newPost, ...prev.communityPosts],
    }));
    showToast(
      "Portfolio Post Published",
      "Now visible in Inspire & Create.",
      "success",
    );
  };

  const registerVendor = (vendor: Vendor) => {
    setState((prev) => ({
      ...prev,
      vendors: [vendor, ...prev.vendors],
      activeVendorId: vendor.id,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "New Vendor KYC Submitted",
          message: `${vendor.name} (${vendor.locality}) submitted verification docs for review.`,
          time: "Just now",
          read: false,
          role: "admin",
          link: "/dashboard/admin",
        },
        ...prev.notifications,
      ],
    }));
    showToast(
      "Vendor Application Submitted",
      "Entered TIBV Verification Queue.",
      "success",
    );
  };

  const verifyVendor = (
    vendorId: string,
    status: "approved" | "rejected",
    reason = "Automated KYC + manual portfolio review completed.",
    badges?: VerificationBadgeLevel[],
  ) => {
    const vendor = vendors.find((v) => v.id === vendorId);
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) =>
        v.id === vendorId
          ? {
              ...v,
              verificationStatus: status,
              verified: status === "approved",
              verificationBadges:
                status === "approved"
                  ? (badges ?? [
                      "Contact Verified",
                      "Identity Verified",
                      "Business Verified",
                      "Service Verified",
                    ])
                  : [],
            }
          : v,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor:
            prev.role === "superadmin" ? "Super Admin" : "Admin (Operations)",
          action:
            status === "approved"
              ? "Approved Vendor KYC & Listing"
              : "Rejected Vendor Application",
          target: vendor?.name ?? vendorId,
          reason,
          timestamp: new Date().toLocaleString("en-IN"),
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      status === "approved"
        ? "Vendor Verified & Published"
        : "Vendor Application Rejected",
      vendor?.name,
      status === "approved" ? "success" : "warning",
    );
  };

  const updateVendorProfile = (vendorId: string, patch: Partial<Vendor>) => {
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) =>
        v.id === vendorId ? { ...v, ...patch } : v,
      ),
    }));
    showToast("Vendor Profile Updated", undefined, "success");
  };

  const setActiveVendorId = (vendorId: string) => {
    setState((prev) => ({ ...prev, activeVendorId: vendorId }));
  };

  const createPublicEvent = (event: PublicEvent) => {
    setState((prev) => ({
      ...prev,
      publicEvents: [event, ...prev.publicEvents],
    }));
    showToast("Public Event Published", event.title, "success");
  };

  const purchaseTicket: AppContextValue["purchaseTicket"] = ({
    eventId,
    tierId,
    quantity,
    seatLabels,
    holderName,
    method,
  }) => {
    const ev = state.publicEvents.find((e) => e.id === eventId);
    const tier = ev?.tiers.find((t) => t.id === tierId);
    if (!ev || !tier || tier.available < quantity) {
      showToast(
        "Tickets unavailable",
        "Not enough seats remaining in this tier.",
        "warning",
      );
      return null;
    }

    const subtotal = tier.price * quantity;
    const fee = Math.round(subtotal * 0.04);
    const total = subtotal + fee;
    const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const ticket: PurchasedTicket = {
      id: `tkt-${Date.now()}`,
      eventId: ev.id,
      eventTitle: ev.title,
      tierName: tier.name,
      quantity,
      seatLabels: seatLabels.length
        ? seatLabels
        : [`${tier.name.slice(0, 3).toUpperCase()}-${codeSuffix}`],
      totalPaid: total,
      qrCode: `UTSV-TKT-${Date.now().toString().slice(-4)}-${codeSuffix}`,
      holderName,
      checkedIn: false,
      purchasedAt: "Just now",
    };

    setState((prev) => ({
      ...prev,
      publicEvents: prev.publicEvents.map((pe) =>
        pe.id === eventId
          ? {
              ...pe,
              tiers: pe.tiers.map((t) =>
                t.id === tierId
                  ? { ...t, available: Math.max(0, t.available - quantity) }
                  : t,
              ),
            }
          : pe,
      ),
      purchasedTickets: [ticket, ...prev.purchasedTickets],
      transactions: [
        {
          id: `txn-tkt-${Date.now()}`,
          referenceId: ticket.id,
          title: `${ev.title} — ${quantity}× ${tier.name}`,
          method,
          amount: total,
          convenienceFee: fee,
          commissionHeld: Math.round(subtotal * 0.08),
          vendorPayout: subtotal - Math.round(subtotal * 0.08),
          type: "Ticket Purchase",
          status: "Success",
          date: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        },
        ...prev.transactions,
      ],
    }));

    showToast("QR Digital Ticket Issued", `${ticket.qrCode}`, "success");
    return ticket;
  };

  const scanTicketQr: AppContextValue["scanTicketQr"] = (qrCode) => {
    const clean = qrCode.trim().toUpperCase();
    const match = state.purchasedTickets.find(
      (t) => t.qrCode.toUpperCase() === clean,
    );
    if (!match) {
      return {
        valid: false,
        message: "Invalid or unrecognized QR ticket code.",
      };
    }
    if (match.checkedIn) {
      return {
        valid: false,
        message: `Duplicate entry blocked — already checked in at ${match.checkedInAt}.`,
        ticket: match,
      };
    }
    const nowTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setState((prev) => ({
      ...prev,
      purchasedTickets: prev.purchasedTickets.map((t) =>
        t.id === match.id ? { ...t, checkedIn: true, checkedInAt: nowTime } : t,
      ),
    }));
    showToast(
      "Ticket Validated",
      `${match.holderName} checked in (${match.tierName})`,
      "success",
    );
    return {
      valid: true,
      message: `Entry Granted for ${match.holderName} (${match.quantity} guest${match.quantity > 1 ? "s" : ""})`,
      ticket: { ...match, checkedIn: true, checkedInAt: nowTime },
    };
  };

  const toggleEventWaitlist = (eventId: string) => {
    const exists = state.waitlistedEventIds.includes(eventId);
    setState((prev) => ({
      ...prev,
      waitlistedEventIds: exists
        ? prev.waitlistedEventIds.filter((id) => id !== eventId)
        : [...prev.waitlistedEventIds, eventId],
    }));
    showToast(
      exists ? "Removed from Waitlist" : "Joined Priority Waitlist",
      undefined,
      "info",
    );
  };

  const createRentalOrder: AppContextValue["createRentalOrder"] = (
    order,
    method,
  ) => {
    const newOrder: RentalOrder = {
      ...order,
      id: `ro-${Date.now()}`,
      status: "Confirmed",
    };
    const totalPay = order.totalRentalFee + order.depositHeld;
    setState((prev) => ({
      ...prev,
      rentalOrders: [newOrder, ...prev.rentalOrders],
      transactions: [
        {
          id: `txn-rent-${Date.now()}`,
          referenceId: newOrder.id,
          title: `Rental: ${order.itemName} (incl. refundable deposit)`,
          method,
          amount: totalPay,
          convenienceFee: prev.platformConfig.convenienceFeeFlat,
          commissionHeld: Math.round(order.totalRentalFee * 0.08),
          vendorPayout:
            order.totalRentalFee - Math.round(order.totalRentalFee * 0.08),
          type: "Rental Deposit",
          status: "Success",
          date: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        },
        ...prev.transactions,
      ],
    }));
    showToast(
      "Rental Order Confirmed",
      `${order.itemName} scheduled for ${order.startDate}`,
      "success",
    );
  };

  const updateInvitationHub = (patch: Partial<DigitalInvitationHub>) => {
    setState((prev) => ({
      ...prev,
      invitationHub: { ...prev.invitationHub, ...patch },
    }));
    showToast("Invitation Suite Updated", undefined, "success");
  };

  const addGiftContribution = (
    gift: Omit<GiftContribution, "id" | "thanked" | "date">,
  ) => {
    const entry: GiftContribution = {
      ...gift,
      id: `g-${Date.now()}`,
      thanked: false,
      date: "Just now",
    };
    setState((prev) => ({
      ...prev,
      invitationHub: {
        ...prev.invitationHub,
        contributions: [entry, ...prev.invitationHub.contributions],
      },
    }));
    showToast(
      "UPI Gift Contribution Logged",
      `₹${gift.amount.toLocaleString("en-IN")} from ${gift.contributorName}`,
      "success",
    );
  };

  const toggleThankGift = (giftId: string) => {
    setState((prev) => ({
      ...prev,
      invitationHub: {
        ...prev.invitationHub,
        contributions: prev.invitationHub.contributions.map((c) =>
          c.id === giftId ? { ...c, thanked: !c.thanked } : c,
        ),
      },
    }));
  };

  const addSharedAlbumPhoto = (
    photo: Omit<SharedAlbumPhoto, "id" | "uploadedAt">,
  ) => {
    setState((prev) => ({
      ...prev,
      invitationHub: {
        ...prev.invitationHub,
        sharedAlbum: [
          { ...photo, id: `alb-${Date.now()}`, uploadedAt: "Just now" },
          ...prev.invitationHub.sharedAlbum,
        ],
      },
    }));
    showToast(
      "Photo Added to Shared Album",
      `Uploaded by ${photo.uploadedBy}`,
      "success",
    );
  };

  const escalateComplaint = (id: string, note?: string) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status: "Investigating", severity: "High" } : c,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: prev.role === "superadmin" ? "Super Admin" : "General Admin",
          action: "Escalated Complaint",
          target: id,
          timestamp: "Just now",
          reason: note || "Escalated to High severity for senior review",
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      "Complaint Escalated",
      `Ticket ${id} escalated to High priority`,
      "warning",
    );
  };

  const createGeneralAdmin = (
    admin: Omit<GeneralAdminAccount, "id" | "createdAt">,
  ) => {
    const newAdmin: GeneralAdminAccount = {
      ...admin,
      id: `adm-${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
      lastActive: "Never",
    };
    setState((prev) => ({
      ...prev,
      generalAdmins: [newAdmin, ...prev.generalAdmins],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: "Super Admin",
          action: "Created General Admin",
          target: newAdmin.email,
          timestamp: "Just now",
          reason: `Created admin account for ${newAdmin.name}`,
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      "Admin Created",
      `${newAdmin.name} added as General Admin`,
      "success",
    );
  };

  const updateGeneralAdmin = (
    id: string,
    patch: Partial<GeneralAdminAccount>,
  ) => {
    setState((prev) => ({
      ...prev,
      generalAdmins: prev.generalAdmins.map((a) =>
        a.id === id ? { ...a, ...patch } : a,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: "Super Admin",
          action: "Updated General Admin",
          target: id,
          timestamp: "Just now",
          reason: "Updated admin profile details",
        },
        ...prev.auditLogs,
      ],
    }));
    showToast("Admin Updated", "General Admin details saved", "success");
  };

  const toggleGeneralAdminStatus = (id: string) => {
    setState((prev) => {
      const target = prev.generalAdmins.find((a) => a.id === id);
      const nextStatus = target?.status === "active" ? "inactive" : "active";
      return {
        ...prev,
        generalAdmins: prev.generalAdmins.map((a) =>
          a.id === id ? { ...a, status: nextStatus } : a,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: "Super Admin",
            action: `${nextStatus === "active" ? "Activated" : "Deactivated"} General Admin`,
            target: target?.email ?? id,
            timestamp: "Just now",
            reason: `Account status changed to ${nextStatus}`,
          },
          ...prev.auditLogs,
        ],
      };
    });
    showToast("Admin Status Updated", "Account status changed", "info");
  };

  const updateGeneralAdminPermissions = (
    id: string,
    permissions: AdminPermissions,
  ) => {
    setState((prev) => {
      const target = prev.generalAdmins.find((a) => a.id === id);
      return {
        ...prev,
        generalAdmins: prev.generalAdmins.map((a) =>
          a.id === id ? { ...a, permissions } : a,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            actor: "Super Admin",
            action: "Modified Admin Permissions",
            target: target?.email ?? id,
            timestamp: "Just now",
            reason: "Updated module-level permissions",
          },
          ...prev.auditLogs,
        ],
      };
    });
    showToast(
      "Permissions Updated",
      "Changes take effect immediately for this General Admin",
      "success",
    );
  };

  const updateManagedUser = (id: string, patch: Partial<ManagedUserRecord>) => {
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.map((u) =>
        u.id === id ? { ...u, ...patch } : u,
      ),
    }));
    showToast("User Updated", "User details saved", "success");
  };

  const toggleManagedUserStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "inactive" : "active" }
          : u,
      ),
    }));
    showToast("User Status Updated", "Account status toggled", "info");
  };

  const deleteManagedUser = (id: string) => {
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.filter((u) => u.id !== id),
    }));
    showToast("User Deleted", "User account removed from directory", "warning");
  };

  const deleteVendor = (vendorId: string) => {
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.filter((v) => v.id !== vendorId),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: prev.role === "superadmin" ? "Super Admin" : "General Admin",
          action: "Deleted Vendor",
          target: vendorId,
          timestamp: "Just now",
          reason: "Removed vendor account",
        },
        ...prev.auditLogs,
      ],
    }));
    showToast("Vendor Removed", "Vendor account deleted", "warning");
  };

  const toggleEventVisibility = (eventId: string) => {
    setState((prev) => {
      const isHidden = prev.hiddenEventIds.includes(eventId);
      return {
        ...prev,
        hiddenEventIds: isHidden
          ? prev.hiddenEventIds.filter((id) => id !== eventId)
          : [...prev.hiddenEventIds, eventId],
      };
    });
    showToast(
      "Event Visibility Updated",
      "Event listing visibility toggled",
      "info",
    );
  };

  const deleteEvent = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
      publicEvents: prev.publicEvents.filter((e) => e.id !== eventId),
    }));
    showToast("Event Removed", "Event deleted from platform", "warning");
  };

  const addServiceCategory = (cat: ServiceCategory) => {
    setState((prev) => ({
      ...prev,
      serviceCategories: [cat, ...prev.serviceCategories],
    }));
    showToast(
      "Service Added",
      `${cat.name} added to service catalog`,
      "success",
    );
  };

  const updateServiceCategory = (
    slug: string,
    patch: Partial<ServiceCategory>,
  ) => {
    setState((prev) => ({
      ...prev,
      serviceCategories: prev.serviceCategories.map((c) =>
        c.slug === slug ? { ...c, ...patch } : c,
      ),
    }));
    showToast("Service Updated", "Service category details saved", "success");
  };

  const toggleServiceCategoryStatus = (slug: string) => {
    setState((prev) => {
      const isInactive = prev.inactiveCategorySlugs.includes(slug);
      return {
        ...prev,
        inactiveCategorySlugs: isInactive
          ? prev.inactiveCategorySlugs.filter((s) => s !== slug)
          : [...prev.inactiveCategorySlugs, slug],
      };
    });
    showToast(
      "Service Status Updated",
      "Service category status toggled",
      "info",
    );
  };

  const deleteServiceCategory = (slug: string) => {
    setState((prev) => ({
      ...prev,
      serviceCategories: prev.serviceCategories.filter((c) => c.slug !== slug),
    }));
    showToast("Service Deleted", "Service category removed", "warning");
  };

  const updateBookingStatus = (
    bookingId: string,
    status: Booking["status"],
  ) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status } : b,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: prev.role === "superadmin" ? "Super Admin" : "General Admin",
          action: `Updated Booking Status to ${status}`,
          target: bookingId,
          timestamp: "Just now",
          reason: `Booking ${bookingId} marked as ${status}`,
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      "Booking Updated",
      `Booking ${bookingId} is now ${status}`,
      "success",
    );
  };

  const resolveComplaint = (id: string, status: ComplaintTicket["status"]) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === id ? { ...c, status } : c,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: prev.role === "superadmin" ? "Super Admin" : "Admin Support",
          action: `Marked Complaint ${status}`,
          target: id,
          reason: "Updated ticket lifecycle in operations console.",
          timestamp: new Date().toLocaleString("en-IN"),
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(`Complaint marked ${status}`, undefined, "info");
  };

  const updatePlatformConfig = (patch: Partial<PlatformConfig>) => {
    setState((prev) => ({
      ...prev,
      platformConfig: { ...prev.platformConfig, ...patch },
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          actor: "Super Admin",
          action: "Updated Platform Fee & Refund Rules",
          target: "Global Configuration",
          reason: "Saved commercial & cancellation policy parameters.",
          timestamp: new Date().toLocaleString("en-IN"),
        },
        ...prev.auditLogs,
      ],
    }));
    showToast(
      "Platform Configuration Saved",
      "Commission & refund policies updated.",
      "success",
    );
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const createInvitationRecord: AppContextValue["createInvitationRecord"] = (
    record,
  ) => {
    const newInv: DigitalInvitationRecord = {
      ...record,
      id: `dinv-${Date.now()}`,
      createdAt: "Just now",
    };
    setState((prev) => ({
      ...prev,
      invitationHub: {
        ...prev.invitationHub,
        createdInvitations: [newInv, ...prev.invitationHub.createdInvitations],
      },
    }));
    showToast("Digital Invitation Created", newInv.title, "success");
  };

  const createGuestGroup: AppContextValue["createGuestGroup"] = (group) => {
    const newGroup: InvitationGuestGroup = {
      ...group,
      id: `grp-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      invitationHub: {
        ...prev.invitationHub,
        guestGroups: [...prev.invitationHub.guestGroups, newGroup],
      },
    }));
    showToast(
      "Guest Group Added",
      `${group.name} (${group.guestCount} guests)`,
      "success",
    );
  };

  const updateSubEventLivestream: AppContextValue["updateSubEventLivestream"] =
    (eventId, subEventId, livestream) => {
      setState((prev) => {
        const updatedEvents = prev.events.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                functions: ev.functions.map((fn) =>
                  fn.id === subEventId ? { ...fn, livestream } : fn,
                ),
              }
            : ev,
        );
        const isActive = livestream.mode !== "none";
        const updatedSubInvites = prev.invitationHub.subEvents.map((si) =>
          si.subEventId === subEventId
            ? {
                ...si,
                livestreamEnabled: isActive,
                livestreamPasscode: livestream.passcode,
              }
            : si,
        );
        return {
          ...prev,
          events: updatedEvents,
          invitationHub: {
            ...prev.invitationHub,
            subEvents: updatedSubInvites,
          },
        };
      });
      showToast(
        livestream.mode === "none"
          ? "Livestream Disabled for Sub-Event"
          : "Livestream Configured",
        livestream.mode === "none"
          ? undefined
          : `Linked to sub-event & invitation (${livestream.accessType}).`,
        "info",
      );
    };

  const createCelebrityEnquiry: AppContextValue["createCelebrityEnquiry"] = (
    payload,
  ) => {
    const item: CelebrityBookingEnquiry = {
      ...payload,
      id: `cel-enq-${Date.now()}`,
      status: "Pending Authorized Representative Review",
      createdAt: "Just now",
    };
    setState((prev) => ({
      ...prev,
      celebrityEnquiries: [item, ...prev.celebrityEnquiries],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: "Celebrity Availability Request Sent",
          message: `Routed to ${payload.agencyName} for ${payload.celebrityName}.`,
          time: "Just now",
          read: false,
          role: "customer",
          link: "/celebrities",
        },
        ...prev.notifications,
      ],
    }));
    showToast(
      "Request Routed to Authorized Agency",
      `${payload.agencyName} will confirm availability & terms.`,
      "success",
    );
  };

  const updateCelebrityEnquiryStatus: AppContextValue["updateCelebrityEnquiryStatus"] =
    (id, status, terms, quotedFee, method = "NetBanking") => {
      const target = state.celebrityEnquiries.find((c) => c.id === id);
      setState((prev) => ({
        ...prev,
        celebrityEnquiries: prev.celebrityEnquiries.map((c) =>
          c.id === id
            ? {
                ...c,
                status,
                representativeTerms: terms ?? c.representativeTerms,
                quotedFee: quotedFee ?? c.quotedFee,
              }
            : c,
        ),
        transactions:
          status === "Confirmed by Agency" && target?.quotedFee
            ? [
                {
                  id: `txn-cel-${Date.now()}`,
                  referenceId: id,
                  title: `Talent Escrow Deposit: ${target.celebrityName}`,
                  method,
                  amount: Math.round(target.quotedFee * 0.4),
                  convenienceFee: prev.platformConfig.convenienceFeeFlat,
                  commissionHeld: Math.round(target.quotedFee * 0.08),
                  vendorPayout:
                    Math.round(target.quotedFee * 0.4) -
                    Math.round(target.quotedFee * 0.08),
                  type: "Celebrity Escrow",
                  status: "Success",
                  date: new Date().toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }),
                },
                ...prev.transactions,
              ]
            : prev.transactions,
      }));
      showToast("Celebrity Booking Status Updated", status, "info");
    };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(loadInitialState());
    showToast(
      "Demo Workspace Reset",
      "Restored fresh Hyderabad sample data.",
      "info",
    );
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        vendors,
        storageError,
        retryStorage: () => retry((n) => n + 1),
        toasts,
        showToast,
        dismissToast,
        setRole,
        setSearchQuery,
        toggleSaveVendor,
        toggleCompareVendor,
        removeCompareVendor,
        clearCompare,
        createEnquiry,
        sendMultiVendorRfq,
        addEnquiryMessage,
        createQuotation,
        reviseQuotation,
        updateQuotationStatus,
        cancelBookingWithRefund,
        createEvent,
        updateEvent,
        setActiveEventId,
        addVendorToEventFunction,
        toggleLikePost,
        toggleSavePost,
        toggleFollowVendor,
        addCommentToPost,
        reportPost,
        resolveReportedPost,
        publishCommunityPost,
        registerVendor,
        verifyVendor,
        updateVendorProfile,
        setActiveVendorId,
        createPublicEvent,
        purchaseTicket,
        scanTicketQr,
        toggleEventWaitlist,
        createRentalOrder,
        updateInvitationHub,
        createInvitationRecord,
        createGuestGroup,
        updateSubEventLivestream,
        createCelebrityEnquiry,
        updateCelebrityEnquiryStatus,
        addGiftContribution,
        toggleThankGift,
        addSharedAlbumPhoto,
        resolveComplaint,
        escalateComplaint,
        createGeneralAdmin,
        updateGeneralAdmin,
        toggleGeneralAdminStatus,
        updateGeneralAdminPermissions,
        updateManagedUser,
        toggleManagedUserStatus,
        deleteManagedUser,
        deleteVendor,
        toggleEventVisibility,
        deleteEvent,
        addServiceCategory,
        updateServiceCategory,
        toggleServiceCategoryStatus,
        deleteServiceCategory,
        updateBookingStatus,
        updatePlatformConfig,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
