import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedProfile, hasAdminRole } from "@/lib/auth/session";
import {
  exportAdminCsv,
  exportAdminStructuredDataset,
  getLocalProfileByIdSync,
  getProjectConfig,
  type AdminExportDatasetType,
} from "@/lib/db/repository";
import { buildAdminReportPdf } from "@/lib/pdf/pdf-generator";

const ALLOWED_TYPES: AdminExportDatasetType[] = [
  "bookings",
  "payments",
  "customers",
  "units",
  "rooms",
  "leads",
  "audit",
];

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedProfile(getLocalProfileByIdSync);
  if (!user || !hasAdminRole(user)) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const typeParam = sp.get("type") as AdminExportDatasetType | null;
  const type: AdminExportDatasetType =
    typeParam && ALLOWED_TYPES.includes(typeParam) ? typeParam : "bookings";
  const format = sp.get("format") === "pdf" ? "pdf" : "csv";
  const statusFilter = sp.get("status") || "all";
  const query = sp.get("q") || "";

  if (format === "pdf") {
    const [project, structured] = await Promise.all([
      getProjectConfig(),
      Promise.resolve(exportAdminStructuredDataset({ type, statusFilter, query })),
    ]);
    const pdfBuf = buildAdminReportPdf({
      title: structured.title,
      subtitle: structured.subtitle,
      project,
      columns: structured.columns,
      rows: structured.rows,
    });
    return new NextResponse(new Uint8Array(pdfBuf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="aurelia-crown-${type}-report.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const csv = exportAdminCsv(type, statusFilter, query);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="aurelia-crown-${type}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
