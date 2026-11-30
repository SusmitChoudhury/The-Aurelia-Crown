import { safeJsonParse } from "@/lib/utils";
import type {
  AmenityItem,
  ApartmentCode,
  ApartmentModelConfig,
  ApartmentType,
  ApartmentUnit,
  AuditLogRecord,
  BookingRecord,
  BookingStatus,
  ConnectivityItem,
  ConstructionSpec,
  EnquiryRecord,
  GalleryImage,
  NotificationRecord,
  PaymentRecord,
  PaymentStatus,
  ProjectConfig,
  RefundRecord,
  RoomCategory,
  RoomConfig,
  SiteVisitRecord,
  UserProfile,
  UserRole,
} from "@/types/domain";

type Row = Record<string, unknown>;

export function mapProjectRow(row: Row): ProjectConfig {
  return {
    id: String(row.id),
    slug: String(row.slug),
    builderName: String(row.builder_name),
    projectName: String(row.project_name),
    tagline: String(row.tagline ?? ""),
    logoUrl: row.logo_url ? String(row.logo_url) : null,
    locationLabel: String(row.location_label),
    address: row.address ? String(row.address) : null,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
    connectivity: Array.isArray(row.connectivity_json)
      ? (row.connectivity_json as ConnectivityItem[])
      : safeJsonParse<ConnectivityItem[]>(String(row.connectivity_json ?? "[]"), []),
    reraNumber: row.rera_number ? String(row.rera_number) : null,
    possessionDate: row.possession_date ? String(row.possession_date) : null,
    constructionSpecs: Array.isArray(row.construction_specs_json)
      ? (row.construction_specs_json as ConstructionSpec[])
      : safeJsonParse<ConstructionSpec[]>(
          String(row.construction_specs_json ?? "[]"),
          []
        ),
    bookingTerms: String(row.booking_terms ?? ""),
    contactPhone: String(row.contact_phone ?? ""),
    contactWhatsapp: String(row.contact_whatsapp ?? ""),
    contactEmail: String(row.contact_email ?? ""),
    isLivePaymentEnabled: Boolean(row.is_live_payment_enabled),
    showDemoInventory: Boolean(row.show_demo_inventory),
    isPublished: Boolean(row.is_published),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapRoomRow(row: Row): RoomConfig {
  const camPos = Array.isArray(row.camera_position_json)
    ? (row.camera_position_json as number[])
    : safeJsonParse<number[]>(String(row.camera_position_json ?? "[]"), [4, 4, 4]);
  const camTarget = Array.isArray(row.camera_target_json)
    ? (row.camera_target_json as number[])
    : safeJsonParse<number[]>(String(row.camera_target_json ?? "[]"), [0, 0, 0]);

  return {
    id: String(row.id),
    apartmentTypeId: String(row.apartment_type_id),
    roomKey: String(row.room_key),
    name: String(row.name),
    category: String(row.category) as RoomCategory,
    dimensionsLabel: row.dimensions_label ? String(row.dimensions_label) : null,
    areaLabel: row.area_label ? String(row.area_label) : null,
    description: String(row.description ?? ""),
    highlights: Array.isArray(row.highlights_json)
      ? (row.highlights_json as string[])
      : safeJsonParse<string[]>(String(row.highlights_json ?? "[]"), []),
    cameraPosition: [camPos[0] ?? 4, camPos[1] ?? 4, camPos[2] ?? 4],
    cameraTarget: [camTarget[0] ?? 0, camTarget[1] ?? 0, camTarget[2] ?? 0],
    interiorImageUrl: String(row.interior_image_url ?? "/images/living-penthouse.jpg"),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapModelRow(row: Row): ApartmentModelConfig {
  const preset =
    typeof row.camera_preset_json === "object" && row.camera_preset_json !== null
      ? (row.camera_preset_json as ApartmentModelConfig["cameraPreset"])
      : safeJsonParse<ApartmentModelConfig["cameraPreset"]>(
          String(row.camera_preset_json ?? "{}"),
          {
            perspectivePos: [10, 9, 10],
            topDownPos: [0, 16, 0.01],
            target: [0, 0.4, 0],
          }
        );

  return {
    id: String(row.id),
    apartmentTypeId: String(row.apartment_type_id),
    modelName: String(row.model_name),
    format: String(row.format) as ApartmentModelConfig["format"],
    modelUrl: row.model_url ? String(row.model_url) : null,
    cameraPreset: preset,
    version: Number(row.version ?? 1),
    isActive: Boolean(row.is_active),
  };
}

export function mapApartmentTypeRow(
  row: Row,
  rooms: RoomConfig[] = [],
  model: ApartmentModelConfig | null = null
): ApartmentType {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    code: String(row.code) as ApartmentCode,
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline ?? ""),
    description: String(row.description ?? ""),
    startingPriceInr: Number(row.starting_price_inr),
    bookingAmountInr:
      row.booking_amount_inr != null ? Number(row.booking_amount_inr) : null,
    carpetAreaLabel: row.carpet_area_label ? String(row.carpet_area_label) : null,
    builtupAreaLabel: row.builtup_area_label ? String(row.builtup_area_label) : null,
    dimensionsLabel: row.dimensions_label ? String(row.dimensions_label) : null,
    floorRangeLabel: row.floor_range_label ? String(row.floor_range_label) : null,
    bathroomsCount: Number(row.bathrooms_count ?? 1),
    balconiesCount: Number(row.balconies_count ?? 1),
    specs:
      typeof row.specs_json === "object" && row.specs_json !== null
        ? (row.specs_json as Record<string, string>)
        : safeJsonParse<Record<string, string>>(String(row.specs_json ?? "{}"), {}),
    floorPlanUrl: row.floor_plan_url ? String(row.floor_plan_url) : null,
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active),
    rooms,
    model,
  };
}

export function mapUnitRow(row: Row): ApartmentUnit {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    apartmentTypeId: String(row.apartment_type_id),
    unitCode: String(row.unit_code),
    towerLabel: row.tower_label ? String(row.tower_label) : null,
    floorNumberLabel: row.floor_number_label ? String(row.floor_number_label) : null,
    facing: row.facing ? String(row.facing) : null,
    listedPriceInr: row.listed_price_inr != null ? Number(row.listed_price_inr) : null,
    bookingAmountInr:
      row.booking_amount_inr != null ? Number(row.booking_amount_inr) : null,
    status: String(row.status) as ApartmentUnit["status"],
    isDemoUnit: Boolean(row.is_demo_unit),
    lockedByUserId: row.locked_by_user_id ? String(row.locked_by_user_id) : null,
    lockedUntil: row.locked_until ? String(row.locked_until) : null,
    notes: row.notes ? String(row.notes) : null,
  };
}

export function mapAmenityRow(row: Row): AmenityItem {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    category: String(row.category) as AmenityItem["category"],
    title: String(row.title),
    subtitle: String(row.subtitle ?? ""),
    description: String(row.description ?? ""),
    imageUrl: row.image_url ? String(row.image_url) : null,
    isBuilderSupplied: Boolean(row.is_builder_supplied),
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapGalleryRow(row: Row): GalleryImage {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    apartmentTypeId: row.apartment_type_id ? String(row.apartment_type_id) : null,
    category: String(row.category) as GalleryImage["category"],
    title: String(row.title),
    caption: String(row.caption ?? ""),
    imageUrl: String(row.image_url),
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapBookingRow(row: Row): BookingRecord {
  return {
    id: String(row.id),
    bookingReference: String(row.booking_reference),
    userId: String(row.user_id),
    projectId: String(row.project_id),
    apartmentTypeId: String(row.apartment_type_id),
    apartmentUnitId: row.apartment_unit_id ? String(row.apartment_unit_id) : null,
    apartmentTypeName: row.apartment_type_name
      ? String(row.apartment_type_name)
      : undefined,
    apartmentCode: row.apartment_code
      ? (String(row.apartment_code) as ApartmentCode)
      : undefined,
    unitCode: row.unit_code ? String(row.unit_code) : null,
    applicantName: String(row.applicant_name),
    applicantEmail: String(row.applicant_email),
    applicantPhone: String(row.applicant_phone),
    coApplicantName: row.co_applicant_name ? String(row.co_applicant_name) : null,
    address: row.address ? String(row.address) : null,
    notes: row.notes ? String(row.notes) : null,
    termsAccepted: Boolean(row.terms_accepted),
    termsAcceptedAt: row.terms_accepted_at ? String(row.terms_accepted_at) : null,
    bookingAmountInr: Number(row.booking_amount_inr),
    indicativeUnitPriceInr: Number(row.indicative_unit_price_inr),
    status: String(row.status) as BookingStatus,
    isDemoBooking: Boolean(row.is_demo_booking),
    expiresAt: row.expires_at ? String(row.expires_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapPaymentRow(row: Row): PaymentRecord {
  return {
    id: String(row.id),
    bookingId: String(row.booking_id),
    bookingReference: row.booking_reference
      ? String(row.booking_reference)
      : undefined,
    userId: String(row.user_id),
    provider: String(row.provider) as PaymentRecord["provider"],
    razorpayOrderId: String(row.razorpay_order_id),
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : null,
    razorpaySignature: row.razorpay_signature ? String(row.razorpay_signature) : null,
    amountInr: Number(row.amount_inr),
    currency: String(row.currency ?? "INR"),
    method: row.method ? String(row.method) : null,
    status: String(row.status) as PaymentStatus,
    isDemo: Boolean(row.is_demo),
    receiptNumber: row.receipt_number ? String(row.receipt_number) : null,
    verifiedAt: row.verified_at ? String(row.verified_at) : null,
    createdAt: String(row.created_at),
  };
}

export function mapRefundRow(row: Row): RefundRecord {
  return {
    id: String(row.id),
    paymentId: String(row.payment_id),
    bookingId: String(row.booking_id),
    bookingReference: row.booking_reference
      ? String(row.booking_reference)
      : undefined,
    userId: String(row.user_id),
    razorpayRefundId: row.razorpay_refund_id ? String(row.razorpay_refund_id) : null,
    amountInr: Number(row.amount_inr),
    reason: String(row.reason),
    status: String(row.status) as RefundRecord["status"],
    processedAt: row.processed_at ? String(row.processed_at) : null,
    createdAt: String(row.created_at),
  };
}

export function mapEnquiryRow(row: Row): EnquiryRecord {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    userId: row.user_id ? String(row.user_id) : null,
    apartmentTypeId: row.apartment_type_id ? String(row.apartment_type_id) : null,
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    preferredChannel: String(row.preferred_channel) as EnquiryRecord["preferredChannel"],
    message: row.message ? String(row.message) : null,
    sourcePage: row.source_page ? String(row.source_page) : null,
    status: String(row.status) as EnquiryRecord["status"],
    createdAt: String(row.created_at),
  };
}

export function mapSiteVisitRow(row: Row): SiteVisitRecord {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    userId: row.user_id ? String(row.user_id) : null,
    apartmentTypeId: row.apartment_type_id ? String(row.apartment_type_id) : null,
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    preferredDate: String(row.preferred_date),
    preferredSlot: String(row.preferred_slot),
    visitorsCount: Number(row.visitors_count ?? 2),
    notes: row.notes ? String(row.notes) : null,
    status: String(row.status) as SiteVisitRecord["status"],
    createdAt: String(row.created_at),
  };
}

export function mapNotificationRow(row: Row): NotificationRecord {
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : null,
    audience: String(row.audience) as NotificationRecord["audience"],
    channel: String(row.channel) as NotificationRecord["channel"],
    eventType: String(row.event_type),
    title: String(row.title),
    body: String(row.body),
    emailTo: row.email_to ? String(row.email_to) : null,
    emailStatus: String(row.email_status ?? "demo_captured"),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at),
  };
}

export function mapProfileRow(row: Row, roles: UserRole[]): UserProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    city: row.city ? String(row.city) : null,
    address: row.address ? String(row.address) : null,
    panMasked: row.pan_masked ? String(row.pan_masked) : null,
    emailVerified: Boolean(row.email_verified),
    roles,
    createdAt: String(row.created_at),
  };
}

export function mapAuditLogRow(row: Row): AuditLogRecord {
  return {
    id: String(row.id),
    actorUserId: row.actor_user_id ? String(row.actor_user_id) : null,
    actorEmail: row.actor_email ? String(row.actor_email) : null,
    action: String(row.action),
    entityTable: String(row.entity_table),
    entityId: row.entity_id ? String(row.entity_id) : null,
    beforeJson: safeJsonParse(String(row.before_json ?? "null"), null),
    afterJson: safeJsonParse(String(row.after_json ?? "null"), null),
    createdAt: String(row.created_at),
  };
}
