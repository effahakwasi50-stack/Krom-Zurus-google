import { BRAND_INFO, type ServiceCategory } from '../data/kromZurus';

export interface OrderFormInput {
  customerName: string;
  phone: string;
  selectedServices: string[];
  quantity: string;
  deadline: string;
  notes: string;
}

export interface JobApplicationInput {
  fullName: string;
  phone: string;
  email: string;
  selectedRole: string;
  customRole: string;
  skills: string;
  date: string;
}

export interface ValidationResult {
  valid: boolean;
  missingFields: string[];
}

export function buildWhatsAppUrl(message = ''): string {
  const base = `https://wa.me/${BRAND_INFO.whatsappNumberRaw}`;
  const trimmed = message.trim();
  if (!trimmed) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(trimmed)}`;
}

export function validateOrderForm(input: OrderFormInput): ValidationResult {
  const missingFields: string[] = [];
  if (!input.customerName.trim()) {
    missingFields.push('Customer Name');
  }
  if (input.selectedServices.length === 0) {
    missingFields.push('At least one service');
  }
  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export function formatOrderMessage(input: OrderFormInput): string {
  const name = input.customerName.trim();
  const phone = input.phone.trim();
  const quantity = input.quantity.trim();
  const deadline = input.deadline.trim();
  const notes = input.notes.trim();

  const serviceLines =
    input.selectedServices.length > 0
      ? input.selectedServices.map((service) => `• ${service}`).join('\n')
      : '• (No service selected yet)';

  const lines: string[] = [
    `Hello ${BRAND_INFO.name}! I would like to place an order:`,
    '',
    `*Customer Name:* ${name || '[Required]'}`,
  ];

  if (phone) {
    lines.push(`*Phone:* ${phone}`);
  }

  lines.push('', '*Selected Services:*', serviceLines);

  if (quantity) {
    lines.push('', `*Quantity:* ${quantity}`);
  }
  if (deadline) {
    lines.push(`*Expected Delivery / Deadline:* ${deadline}`);
  }
  if (notes) {
    lines.push(`*Additional Details:* ${notes}`);
  }

  lines.push(
    '',
    'Please share a quote and turnaround confirmation. Thank you!'
  );

  return lines.join('\n');
}

export function resolveEffectiveRole(
  selectedRole: string,
  customRole: string
): string {
  if (selectedRole === 'Other') {
    return customRole.trim();
  }
  return selectedRole.trim();
}

export function validateJobApplication(
  input: JobApplicationInput
): ValidationResult {
  const missingFields: string[] = [];
  const effectiveRole = resolveEffectiveRole(
    input.selectedRole,
    input.customRole
  );

  if (!input.fullName.trim()) {
    missingFields.push('Full Name');
  }
  if (!effectiveRole) {
    missingFields.push('Role Applying For');
  }
  if (!input.skills.trim()) {
    missingFields.push('Key Skills & Experience');
  }

  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) {
    return '';
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatJobApplicationWhatsApp(
  input: JobApplicationInput,
  signatureNote: string
): string {
  const role = resolveEffectiveRole(input.selectedRole, input.customRole);
  const trimmedSkills = input.skills.trim();
  const skillsSummary =
    trimmedSkills.length <= 350
      ? trimmedSkills
      : `${trimmedSkills.slice(0, 347)}...`;

  const lines: string[] = [
    `Hello ${BRAND_INFO.name}! I would like to submit a job application:`,
    '',
    `*Applicant Name:* ${input.fullName.trim()}`,
    `*Role Applying For:* ${role}`,
    `*Date:* ${formatReadableDate(input.date)}`,
  ];

  if (input.phone.trim()) {
    lines.push(`*Phone / WhatsApp:* ${input.phone.trim()}`);
  }
  if (input.email.trim()) {
    lines.push(`*Email:* ${input.email.trim()}`);
  }

  lines.push(
    '',
    '*Key Skills & Experience:*',
    skillsSummary,
    '',
    `_${signatureNote}_`,
    'I have my signed PDF application letter ready to share upon request. Thank you!'
  );

  return lines.join('\n');
}

export function filterServiceCategories(
  categories: ServiceCategory[],
  activeCategoryId: string
): ServiceCategory[] {
  if (activeCategoryId === 'all') {
    return categories;
  }
  return categories.filter((category) => category.id === activeCategoryId);
}
