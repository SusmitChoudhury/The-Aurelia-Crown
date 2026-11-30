import type {
  ApartmentType,
  ApartmentUnit,
  BookingRecord,
  PaymentRecord,
  ProjectConfig,
} from "@/types/domain";
import { formatApartmentBadge } from "@/lib/three/layouts";

function toAsciiPdfText(input: string | null | undefined): string {
  if (!input) return "";
  return String(input)
    .replaceAll("₹", "INR ")
    .replaceAll("•", "-")
    .replaceAll("→", "->")
    .replaceAll("↑", "^")
    .replaceAll("↓", "v")
    .replaceAll("—", "-")
    .replaceAll("–", "-")
    .replaceAll("‘", "'")
    .replaceAll("’", "'")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("©", "(c)")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfString(str: string): string {
  return str.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function formatPdfInr(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "Configurable";
  return `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

function formatPdfDate(val: string | null | undefined): string {
  if (!val) return "Pending";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return toAsciiPdfText(val);
  return toAsciiPdfText(
    d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toAsciiPdfText(text);
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

interface PdfPageBuilder {
  ops: string[];
}

class MultiPagePdfComposer {
  readonly pageWidth: number;
  readonly pageHeight: number;
  readonly margin = 40;
  private pages: PdfPageBuilder[] = [];
  private currentPage!: PdfPageBuilder;
  private y = 0;

  constructor(landscape = false) {
    this.pageWidth = landscape ? 842 : 595;
    this.pageHeight = landscape ? 595 : 842;
    this.addPage();
  }

  get usableWidth(): number {
    return this.pageWidth - this.margin * 2;
  }

  get cursorY(): number {
    return this.y;
  }

  setCursorY(val: number) {
    this.y = val;
  }

  addPage() {
    this.currentPage = { ops: [] };
    this.pages.push(this.currentPage);
    this.y = this.pageHeight - 44;
  }

  ensureSpace(neededPt: number, onNewPage?: () => void) {
    if (this.y - neededPt < 54) {
      this.addPage();
      onNewPage?.();
    }
  }

  drawRect(
    x: number,
    y: number,
    w: number,
    h: number,
    fillRgb?: [number, number, number],
    strokeRgb?: [number, number, number],
    lineWidth = 0.7
  ) {
    const ops: string[] = [];
    if (fillRgb) ops.push(`${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg`);
    if (strokeRgb) {
      ops.push(`${lineWidth} w`);
      ops.push(`${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG`);
    }
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    ops.push(fillRgb && strokeRgb ? "B" : fillRgb ? "f" : "S");
    this.currentPage.ops.push(ops.join("\n"));
  }

  drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rgb: [number, number, number] = [0.8, 0.82, 0.86],
    width = 0.6
  ) {
    this.currentPage.ops.push(
      `${width} w\n${rgb[0]} ${rgb[1]} ${rgb[2]} RG\n${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  }

  drawText(
    text: string,
    x: number,
    y: number,
    opts: {
      size?: number;
      font?: "F1" | "F2" | "F3";
      rgb?: [number, number, number];
      alignRight?: boolean;
    } = {}
  ) {
    const clean = toAsciiPdfText(text);
    const size = opts.size ?? 10;
    const font = opts.font ?? "F1";
    const rgb = opts.rgb ?? [0.1, 0.13, 0.18];
    const approxCharW = size * 0.52;
    const drawX = opts.alignRight ? x - clean.length * approxCharW : x;
    this.currentPage.ops.push(
      `BT\n/${font} ${size} Tf\n${rgb[0]} ${rgb[1]} ${rgb[2]} rg\n1 0 0 1 ${drawX.toFixed(2)} ${y.toFixed(2)} Tm\n(${escapePdfString(clean)}) Tj\nET`
    );
  }

  drawBanner(title: string, subtitle: string, rightLabel: string) {
    const h = 64;
    const topY = this.pageHeight - h - 22;
    this.drawRect(this.margin, topY, this.usableWidth, h, [0.06, 0.09, 0.16], [0.84, 0.71, 0.45], 1);
    this.drawLine(this.margin, topY + 2, this.margin + this.usableWidth, topY + 2, [0.85, 0.72, 0.46], 1.5);
    this.drawText(title, this.margin + 16, topY + 38, {
      size: 16,
      font: "F2",
      rgb: [0.97, 0.95, 0.91],
    });
    this.drawText(subtitle, this.margin + 16, topY + 18, {
      size: 8.5,
      font: "F1",
      rgb: [0.87, 0.74, 0.49],
    });
    this.drawText(rightLabel, this.margin + this.usableWidth - 16, topY + 38, {
      size: 9.5,
      font: "F2",
      rgb: [0.94, 0.85, 0.65],
      alignRight: true,
    });
    this.y = topY - 18;
  }

  drawSectionTitle(label: string, onNewPage?: () => void) {
    this.ensureSpace(28, onNewPage);
    this.drawText(label.toUpperCase(), this.margin, this.y, {
      size: 9.5,
      font: "F2",
      rgb: [0.56, 0.41, 0.14],
    });
    this.drawLine(this.margin, this.y - 5, this.margin + this.usableWidth, this.y - 5, [0.84, 0.72, 0.48], 0.9);
    this.y -= 20;
  }

  drawParagraph(text: string, opts: { size?: number; indent?: number; lineGap?: number } = {}, onNewPage?: () => void) {
    const size = opts.size ?? 9.2;
    const indent = opts.indent ?? 0;
    const lineGap = opts.lineGap ?? 13.5;
    const maxChars = Math.floor((this.usableWidth - indent) / (size * 0.51));
    const lines = wrapText(text, maxChars);
    for (const line of lines) {
      this.ensureSpace(lineGap + 4, onNewPage);
      this.drawText(line, this.margin + indent, this.y, { size, font: "F1", rgb: [0.16, 0.19, 0.24] });
      this.y -= lineGap;
    }
    this.y -= 3;
  }

  build(footerBrand: string): Buffer {
    const totalPages = this.pages.length;
    this.pages.forEach((p, idx) => {
      const footerY = 26;
      const lineOp = `0.5 w\n0.82 0.84 0.88 RG\n${this.margin} ${footerY + 11} m ${this.margin + this.usableWidth} ${footerY + 11} l S`;
      const leftTxt = `BT\n/F1 7.5 Tf\n0.42 0.45 0.5 rg\n1 0 0 1 ${this.margin} ${footerY} Tm\n(${escapePdfString(toAsciiPdfText(footerBrand))}) Tj\nET`;
      const rightTxt = `BT\n/F2 7.5 Tf\n0.3 0.33 0.38 rg\n1 0 0 1 ${(this.pageWidth - this.margin - 58).toFixed(2)} ${footerY} Tm\n(Page ${idx + 1} of ${totalPages}) Tj\nET`;
      p.ops.push(lineOp, leftTxt, rightTxt);
    });

    const objects: string[] = [];
    // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Helvetica-Oblique
    objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    const pageObjNums: number[] = [];
    const nextObjStart = 6;
    for (let i = 0; i < totalPages; i++) {
      pageObjNums.push(nextObjStart + i * 2);
    }

    objects.push(
      `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${totalPages} >>\nendobj\n`
    );
    objects.push("3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n");
    objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n");
    objects.push("5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>\nendobj\n");

    this.pages.forEach((p, idx) => {
      const pageObjId = nextObjStart + idx * 2;
      const contentObjId = pageObjId + 1;
      const stream = p.ops.join("\n");
      const byteLen = Buffer.byteLength(stream, "latin1");
      objects.push(
        `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageWidth} ${this.pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
      );
      objects.push(
        `${contentObjId} 0 obj\n<< /Length ${byteLen} >>\nstream\n${stream}\nendstream\nendobj\n`
      );
    });

    const header = "%PDF-1.4\n";
    let body = header;
    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(Buffer.byteLength(body, "latin1"));
      body += obj;
    }

    const xrefStart = Buffer.byteLength(body, "latin1");
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    return Buffer.from(body + xref + trailer, "latin1");
  }
}

export function buildBookingInvoiceTermsPdf(params: {
  booking: BookingRecord;
  payment: PaymentRecord | null;
  project: ProjectConfig;
  apartmentType: ApartmentType | null;
  unit: ApartmentUnit | null;
}): Buffer {
  const { booking, payment, project, apartmentType, unit } = params;
  const pdf = new MultiPagePdfComposer(false);
  const receiptRef = payment?.receiptNumber || `PENDING-${booking.bookingReference}`;
  const issuedDate = formatPdfDate(payment?.verifiedAt || booking.createdAt);
  const acceptedDate = formatPdfDate(booking.termsAcceptedAt || booking.createdAt);
  const aptLabel = apartmentType
    ? `${apartmentType.name} (${formatApartmentBadge(apartmentType.code)})`
    : booking.apartmentTypeName || "Residence Allocation";
  const balanceRemaining = Math.max(
    0,
    booking.indicativeUnitPriceInr - booking.bookingAmountInr
  );

  const drawPageHeader = () =>
    pdf.drawBanner(
      `${project.projectName} - Reservation Bill & Receipt`,
      `${project.builderName} | ${project.locationLabel}`,
      `REF: ${booking.bookingReference}`
    );

  // ---------------- PAGE 1: OFFICIAL INVOICE, ALLOCATION & PAYMENT BILL ----------------
  drawPageHeader();

  // Address + Receipt Meta Split Box
  const boxY = pdf.cursorY - 88;
  pdf.drawRect(pdf.margin, boxY, 260, 88, [0.97, 0.96, 0.94], [0.84, 0.82, 0.78]);
  pdf.drawText("ISSUER & PROJECT SITE ADDRESS", pdf.margin + 10, boxY + 72, {
    size: 7.5,
    font: "F2",
    rgb: [0.56, 0.41, 0.14],
  });
  pdf.drawText(project.builderName, pdf.margin + 10, boxY + 58, { size: 9.5, font: "F2" });
  const addrLines = wrapText(project.address || project.locationLabel, 42).slice(0, 3);
  addrLines.forEach((l, i) =>
    pdf.drawText(l, pdf.margin + 10, boxY + 44 - i * 11, { size: 8, rgb: [0.25, 0.28, 0.34] })
  );
  pdf.drawText(`Concierge Email: ${project.contactEmail}`, pdf.margin + 10, boxY + 9, {
    size: 8,
    font: "F2",
    rgb: [0.2, 0.24, 0.3],
  });

  const rightX = pdf.margin + 272;
  pdf.drawRect(rightX, boxY, pdf.usableWidth - 272, 88, [0.97, 0.96, 0.94], [0.84, 0.82, 0.78]);
  pdf.drawText("BILL & RECEIPT DETAILS", rightX + 10, boxY + 72, {
    size: 7.5,
    font: "F2",
    rgb: [0.56, 0.41, 0.14],
  });
  [
    ["Receipt No:", receiptRef],
    ["Booking Ref:", booking.bookingReference],
    ["Issue Date:", issuedDate],
    ["Booking Status:", booking.status.toUpperCase()],
    ["RERA Reg:", project.reraNumber || "Configurable before launch"],
  ].forEach(([k, v], i) => {
    pdf.drawText(k, rightX + 10, boxY + 56 - i * 12, { size: 8, rgb: [0.38, 0.41, 0.47] });
    pdf.drawText(v, rightX + 86, boxY + 56 - i * 12, { size: 8, font: "F2" });
  });

  pdf.setCursorY(boxY - 22);

  // Applicant Details
  pdf.drawSectionTitle("1. Applicant & Billing Schedule");
  const appY = pdf.cursorY - 58;
  pdf.drawRect(pdf.margin, appY, pdf.usableWidth, 58, [0.99, 0.99, 0.98], [0.85, 0.87, 0.9]);
  pdf.drawText(`Primary Applicant: ${booking.applicantName}`, pdf.margin + 10, appY + 42, {
    size: 9.2,
    font: "F2",
  });
  pdf.drawText(
    `Co-Applicant: ${booking.coApplicantName || "None declared"}`,
    pdf.margin + 270,
    appY + 42,
    { size: 8.8 }
  );
  pdf.drawText(`Applicant Email: ${booking.applicantEmail}`, pdf.margin + 10, appY + 26, {
    size: 8.5,
  });
  pdf.drawText(`Applicant Contact: ${booking.applicantPhone}`, pdf.margin + 270, appY + 26, {
    size: 8.5,
  });
  pdf.drawText(
    `Correspondence Address: ${booking.address || "On file with Digital Customer Portal"}`,
    pdf.margin + 10,
    appY + 10,
    { size: 8.2, rgb: [0.3, 0.33, 0.38] }
  );
  pdf.setCursorY(appY - 22);

  // Residence & Unit Details
  pdf.drawSectionTitle("2. Allocated Residence & Architectural Specification");
  const unitY = pdf.cursorY - 58;
  pdf.drawRect(pdf.margin, unitY, pdf.usableWidth, 58, [0.99, 0.99, 0.98], [0.85, 0.87, 0.9]);
  pdf.drawText(`Configuration: ${aptLabel}`, pdf.margin + 10, unitY + 42, {
    size: 9.2,
    font: "F2",
  });
  pdf.drawText(
    `Allocated Unit: ${unit?.unitCode || booking.unitCode || "Priority Category Allocation"}`,
    pdf.margin + 270,
    unitY + 42,
    { size: 9.2, font: "F2" }
  );
  pdf.drawText(
    `Wing / Enclave: ${unit?.towerLabel || "Flagship Development"} | Level: ${unit?.floorNumberLabel || "Selected Tier"}`,
    pdf.margin + 10,
    unitY + 26,
    { size: 8.4 }
  );
  pdf.drawText(
    `Orientation: ${unit?.facing || "Signature Skyline / Courtyard"}`,
    pdf.margin + 270,
    unitY + 26,
    { size: 8.4 }
  );
  pdf.drawText(
    `Possession Disclosure: ${project.possessionDate || "As per signed RERA allotment agreement"}`,
    pdf.margin + 10,
    unitY + 10,
    { size: 8.2, rgb: [0.3, 0.33, 0.38] }
  );
  pdf.setCursorY(unitY - 22);

  // Itemized Financial Bill Table
  pdf.drawSectionTitle("3. Itemized Pre-Booking Bill & Consideration Ledger");
  const colW = [285, 110, 120];
  let ty = pdf.cursorY;
  pdf.drawRect(pdf.margin, ty - 20, pdf.usableWidth, 20, [0.09, 0.13, 0.21]);
  pdf.drawText("BILLING LINE ITEM", pdf.margin + 10, ty - 13, {
    size: 8,
    font: "F2",
    rgb: [0.94, 0.85, 0.65],
  });
  pdf.drawText("CATEGORY", pdf.margin + colW[0] + 8, ty - 13, {
    size: 8,
    font: "F2",
    rgb: [0.94, 0.85, 0.65],
  });
  pdf.drawText("AMOUNT", pdf.margin + pdf.usableWidth - 10, ty - 13, {
    size: 8,
    font: "F2",
    rgb: [0.94, 0.85, 0.65],
    alignRight: true,
  });
  ty -= 20;

  const billRows = [
    [
      `Indicative Gross Unit Consideration (${aptLabel})`,
      "Indicative Value",
      formatPdfInr(booking.indicativeUnitPriceInr),
    ],
    [
      "Priority Pre-Booking Allocation Token Received",
      payment?.status === "verified" ? "Verified Paid" : "Token Allocation",
      formatPdfInr(booking.bookingAmountInr),
    ],
    ["Digital Platform Processing & Concierge Fee", "Waived", "INR 0"],
    [
      "Statutory Taxes, GST & Stamp Duty",
      "At Allotment",
      "Per Govt. Norms",
    ],
    [
      "Indicative Balance Consideration (Upon Milestone Schedule)",
      "Deferred",
      formatPdfInr(balanceRemaining),
    ],
  ];

  billRows.forEach((row, idx) => {
    const bg: [number, number, number] = idx % 2 === 0 ? [0.98, 0.98, 0.99] : [0.95, 0.95, 0.97];
    pdf.drawRect(pdf.margin, ty - 20, pdf.usableWidth, 20, bg, [0.88, 0.89, 0.92], 0.4);
    pdf.drawText(row[0], pdf.margin + 10, ty - 13, { size: 8.3 });
    pdf.drawText(row[1], pdf.margin + colW[0] + 8, ty - 13, {
      size: 8,
      rgb: [0.35, 0.38, 0.45],
    });
    pdf.drawText(row[2], pdf.margin + pdf.usableWidth - 10, ty - 13, {
      size: 8.5,
      font: "F2",
      alignRight: true,
    });
    ty -= 20;
  });

  // Grand Total Highlight Bar
  pdf.drawRect(pdf.margin, ty - 26, pdf.usableWidth, 26, [0.93, 0.96, 0.93], [0.22, 0.52, 0.36], 0.8);
  pdf.drawText(
    payment?.status === "verified"
      ? "TOTAL VERIFIED TOKEN PAYMENT RECEIVED TODAY"
      : "TOTAL RESERVATION TOKEN AMOUNT DUE",
    pdf.margin + 10,
    ty - 16,
    { size: 9, font: "F2", rgb: [0.09, 0.35, 0.21] }
  );
  pdf.drawText(formatPdfInr(booking.bookingAmountInr), pdf.margin + pdf.usableWidth - 10, ty - 16, {
    size: 11,
    font: "F2",
    rgb: [0.09, 0.35, 0.21],
    alignRight: true,
  });
  pdf.setCursorY(ty - 46);

  // Payment Verification Box
  pdf.drawSectionTitle("4. Cryptographic Payment & Audit Record");
  const payY = pdf.cursorY - 56;
  pdf.drawRect(pdf.margin, payY, pdf.usableWidth, 56, [0.97, 0.97, 0.98], [0.82, 0.84, 0.88]);
  pdf.drawText(
    `Gateway Order ID: ${payment?.razorpayOrderId || "Pending order"}`,
    pdf.margin + 10,
    payY + 40,
    { size: 8.3 }
  );
  pdf.drawText(
    `Payment ID: ${payment?.razorpayPaymentId || "Awaiting verification"}`,
    pdf.margin + 270,
    payY + 40,
    { size: 8.3 }
  );
  pdf.drawText(
    `Payment Mode: ${booking.isDemoBooking ? "Demo Mode HMAC Signature Verification" : "Razorpay Live Gateway"} (${payment?.method || "digital"})`,
    pdf.margin + 10,
    payY + 24,
    { size: 8.3 }
  );
  pdf.drawText(
    `Payment Verified On: ${payment?.verifiedAt ? formatPdfDate(payment.verifiedAt) : "Pending verification"}`,
    pdf.margin + 270,
    payY + 24,
    { size: 8.3 }
  );
  pdf.drawText(
    "This system-generated invoice confirms receipt of booking consideration subject to full dated Terms & Conditions on following pages.",
    pdf.margin + 10,
    payY + 9,
    { size: 7.8, font: "F3", rgb: [0.36, 0.4, 0.46] }
  );

  // ---------------- PAGE 2: FULL DATED TERMS & CONDITIONS + SIGN-OFF ----------------
  pdf.addPage();
  pdf.drawBanner(
    `${project.projectName} - Dated Terms & Conditions`,
    `Booking Reference ${booking.bookingReference} | Executed on ${acceptedDate}`,
    `PAGE 2+ SCHEDULE`
  );

  // Dated Execution Strip
  const dtY = pdf.cursorY - 52;
  pdf.drawRect(pdf.margin, dtY, pdf.usableWidth, 52, [0.97, 0.95, 0.9], [0.82, 0.69, 0.42], 0.9);
  pdf.drawText(
    `EFFECTIVE AGREEMENT DATE & ACCEPTANCE LOG (DATED: ${acceptedDate.toUpperCase()})`,
    pdf.margin + 10,
    dtY + 35,
    { size: 8.8, font: "F2", rgb: [0.5, 0.35, 0.1] }
  );
  pdf.drawText(
    `Accepted By: ${booking.applicantName} (${booking.applicantEmail}) | Consent Recorded: ${acceptedDate}`,
    pdf.margin + 10,
    dtY + 20,
    { size: 8.4 }
  );
  pdf.drawText(
    `Project Site: ${project.address || project.locationLabel}`,
    pdf.margin + 10,
    dtY + 7,
    { size: 8, rgb: [0.28, 0.31, 0.37] }
  );
  pdf.setCursorY(dtY - 22);

  const onRepeatHeader = () =>
    pdf.drawBanner(
      `${project.projectName} - Dated Terms & Conditions`,
      `Booking Reference ${booking.bookingReference} | Executed on ${acceptedDate}`,
      "CONTINUED"
    );

  pdf.drawSectionTitle("5. Builder Configured Booking Terms", onRepeatHeader);
  pdf.drawParagraph(project.bookingTerms, { size: 9.2 }, onRepeatHeader);

  pdf.drawSectionTitle("6. Full Dated Terms, Governance & Allotment Conditions", onRepeatHeader);

  const clauses: Array<[string, string]> = [
    [
      `Clause 1 - Priority Reservation & Inventory Lock (Effective ${acceptedDate})`,
      `Upon submitting this reservation (${booking.bookingReference}), the selected unit (${unit?.unitCode || "Category Priority"}) is locked exclusively for 15 minutes pending gateway verification. Confirmation occurs solely after cryptographic server-side payment signature validation.`,
    ],
    [
      "Clause 2 - Indicative Pricing & Building Configuration Scope",
      `Quoted gross unit value (${formatPdfInr(booking.indicativeUnitPriceInr)}) reflects the selected tier (${aptLabel}) including any applicable two-floor duplex upgrade premium. Carpet areas, wall thicknesses, exact RERA carpet sq.ft., floor rise schedules, and specifications remain governed by the executed Agreement for Sale.`,
    ],
    [
      "Clause 3 - Payment Mode, Webhooks & Transaction Security",
      booking.isDemoBooking
        ? `This reservation was processed in Demo Evaluation Mode for software verification. Zero live currency was debited from external bank instruments until live merchant credentials and RERA registration are activated by the builder.`
        : `Token payment is processed strictly via authorized Razorpay gateway endpoints with HMAC-SHA256 signature verification and idempotent server webhook logging.`,
    ],
    [
      "Clause 4 - Cancellation, Unit Release & Refund Timeline",
      `Cancellation or refund requests initiated through the authenticated Customer Portal release the unit allocation back to public inventory upon administrative approval. Refunds, where eligible, are credited exclusively back to the original payment source instrument per statutory banking timelines.`,
    ],
    [
      "Clause 5 - RERA Disclosures, Taxes & Possession Terms",
      `Applicable GST, stamp duty, registration charges, development fees, and milestone installment schedules are payable separately per statutory regulations at formal allotment. Final possession dates are strictly defined in the signed statutory allotment letter.`,
    ],
    [
      "Clause 6 - Notice & Correspondence Address",
      `All formal buyer notices shall reference Booking ${booking.bookingReference} and be addressed digitally to ${project.contactEmail} or delivered in writing to: ${project.address || project.locationLabel}.`,
    ],
  ];

  for (const [heading, body] of clauses) {
    pdf.ensureSpace(46, onRepeatHeader);
    pdf.drawText(heading, pdf.margin, pdf.cursorY, {
      size: 9.2,
      font: "F2",
      rgb: [0.09, 0.13, 0.21],
    });
    pdf.setCursorY(pdf.cursorY - 13);
    pdf.drawParagraph(body, { size: 8.6, indent: 8, lineGap: 12.5 }, onRepeatHeader);
  }

  // Dual Signature & Execution Schedule
  pdf.ensureSpace(88, onRepeatHeader);
  pdf.drawSectionTitle("7. Electronic Execution & Verification Sign-Off", onRepeatHeader);
  const sigY = pdf.cursorY - 58;
  pdf.drawRect(pdf.margin, sigY, 248, 56, [0.98, 0.98, 0.99], [0.8, 0.82, 0.86]);
  pdf.drawText("APPLICANT ELECTRONIC ACCEPTANCE", pdf.margin + 10, sigY + 42, {
    size: 7.5,
    font: "F2",
    rgb: [0.56, 0.41, 0.14],
  });
  pdf.drawText(booking.applicantName, pdf.margin + 10, sigY + 26, { size: 9, font: "F2" });
  pdf.drawText(`Accepted Timestamp: ${acceptedDate}`, pdf.margin + 10, sigY + 12, {
    size: 7.8,
    rgb: [0.35, 0.38, 0.44],
  });

  const sig2X = pdf.margin + 266;
  pdf.drawRect(sig2X, sigY, pdf.usableWidth - 266, 56, [0.98, 0.98, 0.99], [0.8, 0.82, 0.86]);
  pdf.drawText("BUILDER AUTHORIZED VERIFICATION", sig2X + 10, sigY + 42, {
    size: 7.5,
    font: "F2",
    rgb: [0.56, 0.41, 0.14],
  });
  pdf.drawText(project.builderName, sig2X + 10, sigY + 26, { size: 9, font: "F2" });
  pdf.drawText(`Generated: ${formatPdfDate(new Date().toISOString())}`, sig2X + 10, sigY + 12, {
    size: 7.8,
    rgb: [0.35, 0.38, 0.44],
  });

  return pdf.build(`${project.projectName} | Ref ${booking.bookingReference} | Issued ${issuedDate}`);
}

export function buildAdminReportPdf(params: {
  title: string;
  subtitle: string;
  project: ProjectConfig;
  columns: { header: string; width: number }[];
  rows: string[][];
}): Buffer {
  const { title, subtitle, project, columns, rows } = params;
  const pdf = new MultiPagePdfComposer(true);
  const generatedAt = formatPdfDate(new Date().toISOString());

  const drawHeader = () => {
    pdf.drawBanner(
      `${project.projectName} - ${title}`,
      `${subtitle} | Rows: ${rows.length} | Address: ${project.locationLabel}`,
      `EXPORTED: ${generatedAt}`
    );
    const ty = pdf.cursorY;
    pdf.drawRect(pdf.margin, ty - 20, pdf.usableWidth, 20, [0.09, 0.13, 0.21]);
    let cx = pdf.margin + 6;
    for (const col of columns) {
      pdf.drawText(col.header.toUpperCase(), cx, ty - 13, {
        size: 7.5,
        font: "F2",
        rgb: [0.94, 0.85, 0.65],
      });
      cx += col.width;
    }
    pdf.setCursorY(ty - 20);
  };

  drawHeader();

  if (rows.length === 0) {
    pdf.drawParagraph("No records matched the selected filter criteria.");
  } else {
    rows.forEach((row, rIdx) => {
      pdf.ensureSpace(20, drawHeader);
      const ry = pdf.cursorY;
      const bg: [number, number, number] =
        rIdx % 2 === 0 ? [0.99, 0.99, 1] : [0.95, 0.96, 0.97];
      pdf.drawRect(pdf.margin, ry - 18, pdf.usableWidth, 18, bg, [0.87, 0.89, 0.92], 0.35);
      let cx = pdf.margin + 6;
      columns.forEach((col, cIdx) => {
        const maxCh = Math.max(6, Math.floor((col.width - 8) / 4.2));
        const val = toAsciiPdfText(row[cIdx] ?? "");
        const trimmed = val.length > maxCh ? `${val.slice(0, maxCh - 2)}..` : val;
        pdf.drawText(trimmed, cx, ry - 12, { size: 7.6 });
        cx += col.width;
      });
      pdf.setCursorY(ry - 18);
    });
  }

  return pdf.build(`${project.builderName} Admin Data Export | ${title} | ${generatedAt}`);
}
