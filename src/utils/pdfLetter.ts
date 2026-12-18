import { jsPDF } from 'jspdf';
import { BRAND_INFO } from '../data/kromZurus';
import { formatReadableDate } from './kromZurusLogic';

export interface PdfApplicationParams {
  fullName: string;
  phone: string;
  email: string;
  role: string;
  skills: string;
  date: string;
  signatureMode: 'draw' | 'type';
  typedSignature: string;
  drawnSignatureDataUrl: string | null;
}

export function downloadApplicationPdf(params: PdfApplicationParams): void {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // CMYK top accent strip
  const barWidth = contentWidth / 4;
  const cmykColors: [number, number, number][] = [
    [0, 174, 239],
    [236, 0, 140],
    [255, 242, 0],
    [217, 35, 50],
  ];
  cmykColors.forEach(([r, g, b], idx) => {
    doc.setFillColor(r, g, b);
    doc.rect(margin + idx * barWidth, 10, barWidth, 2.2, 'F');
  });

  let y = 22;

  // Applicant Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(31, 41, 51);
  doc.text(params.fullName.trim(), margin, y);
  y += 6.5;

  const contactParts: string[] = [];
  if (params.phone.trim()) {
    contactParts.push(`Tel / WhatsApp: ${params.phone.trim()}`);
  }
  if (params.email.trim()) {
    contactParts.push(`Email: ${params.email.trim()}`);
  }
  if (contactParts.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(82, 96, 109);
    doc.text(contactParts.join('   |   '), margin, y);
    y += 5.5;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(82, 96, 109);
  doc.text(`Date: ${formatReadableDate(params.date)}`, margin, y);
  y += 6;

  doc.setDrawColor(220, 224, 229);
  doc.line(margin, y, pageWidth - margin, y);
  y += 9;

  // Recipient Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(31, 41, 51);
  doc.text('The Manager,', margin, y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.text(`${BRAND_INFO.name},`, margin, y);
  y += 5.5;
  doc.text(`${BRAND_INFO.postalAddress},`, margin, y);
  y += 5.5;
  doc.text(`(Office: ${BRAND_INFO.townOfficeAddress})`, margin, y);
  y += 10;

  // Salutation & Subject
  doc.text('Dear Sir/Madam,', margin, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(217, 35, 50);
  const subjectLines = doc.splitTextToSize(
    `APPLICATION FOR THE POSITION OF ${params.role.toUpperCase()}`,
    contentWidth
  );
  doc.text(subjectLines, margin, y);
  y += subjectLines.length * 6 + 4;

  // Body Paragraph 1
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(31, 41, 51);
  const p1 = doc.splitTextToSize(
    `I am writing to express my strong interest in applying for the position of ${params.role} at ${BRAND_INFO.name}. Having admired your reputation for fast, neat, and affordable printing, publishing, and branding solutions across Sekondi-Takoradi since 2004, I would be honored to contribute my dedication and craftsmanship to your team.`,
    contentWidth
  );
  doc.text(p1, margin, y);
  y += p1.length * 5.6 + 5;

  // Key Skills
  doc.setFont('helvetica', 'bold');
  doc.text('Key Skills & Experience:', margin, y);
  y += 5.5;
  doc.setFont('helvetica', 'normal');
  const skillsLines = doc.splitTextToSize(params.skills.trim(), contentWidth);
  doc.text(skillsLines, margin, y);
  y += skillsLines.length * 5.6 + 5;

  // Closing Paragraph
  const p3 = doc.splitTextToSize(
    `I am reliable, detail-oriented, and eager to uphold ${BRAND_INFO.name}'s high standards of quality and customer satisfaction. Thank you for considering my application. I welcome the opportunity to discuss how I can add value to your operations.`,
    contentWidth
  );
  doc.text(p3, margin, y);
  y += p3.length * 5.6 + 9;

  doc.text('Yours faithfully,', margin, y);
  y += 6;

  // Signature
  if (params.signatureMode === 'draw' && params.drawnSignatureDataUrl) {
    doc.addImage(params.drawnSignatureDataUrl, 'PNG', margin, y, 48, 18);
    y += 20;
  } else if (params.signatureMode === 'type' && params.typedSignature.trim()) {
    doc.setFont('times', 'bolditalic');
    doc.setFontSize(18);
    doc.setTextColor(31, 41, 51);
    doc.text(params.typedSignature.trim(), margin, y + 7);
    y += 12;
  } else {
    y += 10;
  }

  doc.setDrawColor(154, 165, 177);
  doc.line(margin, y, margin + 62, y);
  y += 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(31, 41, 51);
  doc.text(params.fullName.trim(), margin, y);

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(130, 138, 148);
  doc.text(
    `${BRAND_INFO.name} | ${BRAND_INFO.factoryAddress} & ${BRAND_INFO.townOfficeAddress}`,
    pageWidth / 2,
    284,
    { align: 'center' }
  );

  const safeSlug =
    params.fullName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'applicant';

  doc.save(`Krom_Zurus_Application_${safeSlug}.pdf`);
}
