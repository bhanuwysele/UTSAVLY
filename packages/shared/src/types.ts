export type UserRole =
  "customer" | "vendor" | "organizer" | "admin" | "superadmin";

export type ServiceGroup = "essential" | "optional" | "specialized";

export type VerificationBadgeLevel =
  | "Contact Verified"
  | "Identity Verified"
  | "Business Verified"
  | "Service Verified"
  | "Premium Trust";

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

export interface ApiHealthResponse {
  status: string;
  service: string;
  environment?: string;
}
