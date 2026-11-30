export type ApartmentCode =
  | "1BHK"
  | "2BHK"
  | "3BHK"
  | "4BHK"
  | "3BHK_DUPLEX"
  | "4BHK_DUPLEX";

export type BuildingModelStyle =
  | "tower-24"
  | "villa-3bhk-2f"
  | "mansion-4bhk-2f";

export type RoomCategory =
  | "living"
  | "kitchen"
  | "master_bedroom"
  | "bedroom"
  | "bathroom"
  | "balcony"
  | "dining";

export type BookingStatus =
  | "draft"
  | "pending_payment"
  | "payment_verification_pending"
  | "confirmed"
  | "failed"
  | "cancelled"
  | "refund_requested"
  | "refunded";

export type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "verified"
  | "failed"
  | "refunded";

export type UserRole = "customer" | "admin" | "sales_manager";

export interface ConnectivityItem {
  label: string;
  detail: string;
}

export interface ConstructionSpec {
  category: string;
  value: string;
}

export interface ProjectConfig {
  id: string;
  slug: string;
  builderName: string;
  projectName: string;
  tagline: string;
  logoUrl: string | null;
  locationLabel: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  connectivity: ConnectivityItem[];
  reraNumber: string | null;
  possessionDate: string | null;
  constructionSpecs: ConstructionSpec[];
  bookingTerms: string;
  contactPhone: string;
  contactWhatsapp: string;
  contactEmail: string;
  isLivePaymentEnabled: boolean;
  showDemoInventory: boolean;
  isPublished: boolean;
  updatedAt: string;
}

export interface RoomConfig {
  id: string;
  apartmentTypeId: string;
  roomKey: string;
  name: string;
  category: RoomCategory;
  dimensionsLabel: string | null;
  areaLabel: string | null;
  description: string;
  highlights: string[];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  interiorImageUrl: string;
  sortOrder: number;
}

export interface ApartmentModelConfig {
  id: string;
  apartmentTypeId: string;
  modelName: string;
  format: "procedural" | "glb" | "gltf";
  modelUrl: string | null;
  cameraPreset: {
    perspectivePos: [number, number, number];
    topDownPos: [number, number, number];
    target: [number, number, number];
  };
  version: number;
  isActive: boolean;
}

export interface ApartmentType {
  id: string;
  projectId: string;
  code: ApartmentCode;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  startingPriceInr: number;
  bookingAmountInr: number | null;
  carpetAreaLabel: string | null;
  builtupAreaLabel: string | null;
  dimensionsLabel: string | null;
  floorRangeLabel: string | null;
  bathroomsCount: number;
  balconiesCount: number;
  specs: Record<string, string>;
  floorPlanUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  rooms?: RoomConfig[];
  model?: ApartmentModelConfig | null;
}

export interface ApartmentUnit {
  id: string;
  projectId: string;
  apartmentTypeId: string;
  unitCode: string;
  towerLabel: string | null;
  floorNumberLabel: string | null;
  facing: string | null;
  listedPriceInr: number | null;
  bookingAmountInr: number | null;
  status: "available" | "locked" | "booked" | "sold" | "hold" | "archived";
  isDemoUnit: boolean;
  lockedByUserId: string | null;
  lockedUntil: string | null;
  notes: string | null;
}

export interface AmenityItem {
  id: string;
  projectId: string;
  category: "pool" | "clubhouse" | "fitness" | "gardens" | "sports" | "concierge" | "custom";
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string | null;
  isBuilderSupplied: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

export interface GalleryImage {
  id: string;
  projectId: string;
  apartmentTypeId: string | null;
  category: "exterior" | "interior" | "amenity" | "lifestyle" | "floorplan";
  title: string;
  caption: string;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  address: string | null;
  panMasked: string | null;
  emailVerified: boolean;
  roles: UserRole[];
  createdAt: string;
}

export interface BookingRecord {
  id: string;
  bookingReference: string;
  userId: string;
  projectId: string;
  apartmentTypeId: string;
  apartmentUnitId: string | null;
  apartmentTypeName?: string;
  apartmentCode?: ApartmentCode;
  unitCode?: string | null;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  coApplicantName: string | null;
  address: string | null;
  notes: string | null;
  termsAccepted: boolean;
  termsAcceptedAt?: string | null;
  bookingAmountInr: number;
  indicativeUnitPriceInr: number;
  status: BookingStatus;
  isDemoBooking: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingReference?: string;
  userId: string;
  provider: "razorpay" | "razorpay_demo";
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  razorpaySignature: string | null;
  amountInr: number;
  currency: string;
  method: string | null;
  status: PaymentStatus;
  isDemo: boolean;
  receiptNumber: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface RefundRecord {
  id: string;
  paymentId: string;
  bookingId: string;
  bookingReference?: string;
  userId: string;
  razorpayRefundId: string | null;
  amountInr: number;
  reason: string;
  status: "requested" | "processing" | "processed" | "rejected";
  processedAt: string | null;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  projectId: string;
  userId: string | null;
  apartmentTypeId: string | null;
  fullName: string;
  email: string;
  phone: string;
  preferredChannel: "whatsapp" | "phone" | "email";
  message: string | null;
  sourcePage: string | null;
  status: "new" | "contacted" | "qualified" | "closed";
  createdAt: string;
}

export interface SiteVisitRecord {
  id: string;
  projectId: string;
  userId: string | null;
  apartmentTypeId: string | null;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredSlot: string;
  visitorsCount: number;
  notes: string | null;
  status: "requested" | "confirmed" | "rescheduled" | "completed" | "cancelled";
  createdAt: string;
}

export interface SavedApartmentRecord {
  id: string;
  userId: string;
  apartmentTypeId: string;
  apartmentUnitId: string | null;
  notes: string | null;
  createdAt: string;
  apartmentType?: ApartmentType;
}

export interface NotificationRecord {
  id: string;
  userId: string | null;
  audience: "customer" | "admin";
  channel: "in_app" | "email";
  eventType: string;
  title: string;
  body: string;
  emailTo: string | null;
  emailStatus: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorUserId: string | null;
  actorEmail?: string | null;
  action: string;
  entityTable: string;
  entityId: string | null;
  beforeJson: unknown;
  afterJson: unknown;
  createdAt: string;
}
