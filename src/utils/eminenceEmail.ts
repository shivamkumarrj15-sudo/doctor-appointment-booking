import { EMINENCE_EMAILS } from '../config/eminenceData';
import type { EminenceEmailAddress } from '../config/eminenceData';

export interface EmailComposePayload {
  name?: string;
  clientEmail?: string;
  selectedServices: string[];
  selectedScope?: { name: string; priceTag: string } | null;
  problemLabel?: string;
  targetEmailId?: EminenceEmailAddress['id'];
  notes?: string;
  isSupportContext?: boolean;
}

export interface GeneratedEmailUrls {
  toEmail: string;
  subject: string;
  body: string;
  gmailUrl: string;
  mailtoUrl: string;
}

export function getEmailAddressById(id?: EminenceEmailAddress['id']): string {
  const found = EMINENCE_EMAILS.find((e) => e.id === id);
  return found ? found.email : 'contact@eminence.com';
}

/**
 * Generates an enterprise-grade professional marketing / support email draft
 * and returns direct Gmail Web Compose URL + standard mailto: fallback URL.
 */
export function buildEminenceEmailUrls(payload: EmailComposePayload): GeneratedEmailUrls {
  const toEmail = getEmailAddressById(payload.targetEmailId || (payload.isSupportContext ? 'support' : 'contact'));
  const clientName = payload.name?.trim() || 'Prospective Client';
  const clientEmail = payload.clientEmail?.trim() || 'Not provided (Reply to sender address)';

  const hasServices = payload.selectedServices && payload.selectedServices.length > 0;
  const servicesSummary = hasServices
    ? payload.selectedServices.join(', ')
    : 'Unknown — General Information Requested (No specific service selected)';

  const scopeSummary = payload.selectedScope
    ? `${payload.selectedScope.name} (${payload.selectedScope.priceTag})`
    : 'Unknown — Information & Pricing Guidance Requested';

  const problemSummary =
    payload.problemLabel?.trim() ||
    (payload.isSupportContext
      ? 'General Customer Support Assistance'
      : hasServices
      ? 'Service Consultation & Onboarding Inquiry'
      : 'General Information & Agency Capabilities Request');

  const timestamp = new Date().toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const subjectTag = payload.isSupportContext
    ? payload.targetEmailId === 'complaints'
      ? '[Eminence Escalation]'
      : '[Eminence Support]'
    : '[Eminence Agency Inquiry]';

  const subjectTopic = hasServices
    ? payload.selectedServices.slice(0, 2).join(' & ')
    : payload.problemLabel?.trim() || 'General Information Request';

  const subject = `${subjectTag} ${subjectTopic} — ${clientName}`;

  const defaultNotes = payload.isSupportContext
    ? 'Please review my selected support/issue category above and reach out with the next resolution steps.'
    : hasServices
    ? 'I am interested in the services selected above. Please share your creative portfolio, execution workflow, commercial pricing, and onboarding timeline.'
    : 'I would like general information about Eminence, your core capabilities (Sponsorships, Thumbnail Design, Video Editing, Digital Content), and how we can collaborate.';

  const body = [
    `Dear Eminence Team,`,
    ``,
    payload.isSupportContext
      ? `I am reaching out via the Eminence Support Portal regarding an issue or assistance request. Below are my auto-captured details:`
      : `I am reaching out via the Eminence website regarding digital production and agency services. Below is a structured summary of my inquiry:`,
    ``,
    `==================================================`,
    `CLIENT & CONTACT DETAILS`,
    `==================================================`,
    `• Name: ${clientName}`,
    `• Client Email: ${clientEmail}`,
    `• Submitted On: ${timestamp}`,
    `• Routed Department: ${toEmail}`,
    ``,
    `==================================================`,
    `WEBSITE SELECTIONS & SCOPE SUMMARY`,
    `==================================================`,
    `• Inquiry / Problem Type: ${problemSummary}`,
    `• Selected Services: ${servicesSummary}`,
    `• Requested Scope / Budget: ${scopeSummary}`,
    ``,
    `==================================================`,
    `CLIENT NOTES / REQUIREMENTS`,
    `==================================================`,
    `${payload.notes?.trim() || defaultNotes}`,
    ``,
    `Please get back to me at your earliest convenience.`,
    ``,
    `Best regards,`,
    `${clientName}`,
    payload.clientEmail?.trim() ? payload.clientEmail.trim() : '',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  const encodedTo = encodeURIComponent(toEmail);
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedTo}&su=${encodedSubject}&body=${encodedBody}`;
  const mailtoUrl = `mailto:${toEmail}?subject=${encodedSubject}&body=${encodedBody}`;

  return {
    toEmail,
    subject,
    body,
    gmailUrl,
    mailtoUrl,
  };
}
