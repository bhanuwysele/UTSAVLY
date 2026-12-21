/**
 * Zero-dependency valid PDF 1.4 generator for UTSAVLY custom quotations.
 * Generates a downloadable, printable multi-line PDF document directly in the browser.
 */

function escapePdfText(value: string): string {
  return value
    .replace(/[^\x20-\x7E]/g, (ch) => (ch === "₹" ? "INR " : " "))
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

export interface QuotationPdfPayload {
  title: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  targetBudget: number;
  vendorNames: string[];
  lineItems: { label: string; quantity: string; targetNote?: string }[];
  specialInstructions: string;
}

export function downloadQuotationPdf(payload: QuotationPdfPayload): void {
  const lines: {
    text: string;
    size: number;
    bold?: boolean;
    gapAfter?: number;
  }[] = [
    {
      text: "UTSAVLY — CUSTOM EVENT QUOTATION BRIEF",
      size: 15,
      bold: true,
      gapAfter: 8,
    },
    {
      text: `Quotation Title: ${payload.title}`,
      size: 11,
      bold: true,
      gapAfter: 4,
    },
    {
      text: `Occasion: ${payload.eventType}   |   Date: ${payload.eventDate}   |   Guests: ${payload.guestCount}`,
      size: 10,
      gapAfter: 4,
    },
    {
      text: `City / Locality: ${payload.location}   |   Target Budget: INR ${payload.targetBudget.toLocaleString("en-IN")}`,
      size: 10,
      gapAfter: 10,
    },
    {
      text: "--------------------------------------------------------------------------",
      size: 10,
      gapAfter: 8,
    },
    { text: "Selected Providers Sent To:", size: 11, bold: true, gapAfter: 4 },
    ...(payload.vendorNames.length
      ? payload.vendorNames.map((name, idx) => ({
          text: `  ${idx + 1}. ${name}`,
          size: 10,
          gapAfter: 3,
        }))
      : [{ text: "  Open Marketplace Broadcast", size: 10, gapAfter: 3 }]),
    { text: "", size: 8, gapAfter: 6 },
    {
      text: "Custom Requirements & Deliverables:",
      size: 11,
      bold: true,
      gapAfter: 4,
    },
    ...payload.lineItems.map((item, idx) => ({
      text: `  ${idx + 1}. ${item.label} (${item.quantity})${item.targetNote ? ` — ${item.targetNote}` : ""}`,
      size: 10,
      gapAfter: 4,
    })),
    { text: "", size: 8, gapAfter: 6 },
    { text: "Special Instructions:", size: 11, bold: true, gapAfter: 4 },
    {
      text: `  ${payload.specialInstructions || "Standard inclusions, setup crew & transparent pricing requested."}`,
      size: 10,
      gapAfter: 12,
    },
    {
      text: "--------------------------------------------------------------------------",
      size: 10,
      gapAfter: 6,
    },
    {
      text: `Generated via UTSAVLY Quotation Studio on ${new Date().toLocaleDateString("en-IN")}`,
      size: 9,
      gapAfter: 4,
    },
  ];

  // Build PDF content stream (Letter 612 x 792 pt)
  let y = 744;
  const ops: string[] = ["BT"];
  for (const line of lines) {
    if (y < 54) break;
    const fontRef = line.bold ? "/F2" : "/F1";
    ops.push(`${fontRef} ${line.size} Tf`);
    ops.push(`1 0 0 1 48 ${y} Tm`);
    ops.push(`(${escapePdfText(line.text)}) Tj`);
    y -= line.size + (line.gapAfter ?? 5);
  }
  ops.push("ET");
  const streamContent = ops.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `UTSAVLY-Quotation-${payload.eventType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
