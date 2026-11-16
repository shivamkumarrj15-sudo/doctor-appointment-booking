import { agencyConfig } from '../config/agencyConfig';

/**
 * Builds a valid WhatsApp web/app link for Shivam Web Agency (+91 8005844014)
 */
export function buildAgencyWhatsAppUrl(customMessage: string): string {
  const number = agencyConfig.contact.whatsappInternational; // '918005844014'
  const encodedText = encodeURIComponent(customMessage.trim());
  return `https://wa.me/${number}?text=${encodedText}`;
}

export interface ConsultationFormData {
  name: string;
  phone?: string;
  businessName?: string;
  serviceId: string;
  budgetRange?: string;
  message?: string;
}

/**
 * Formats a clean, high-conversion consultation message for WhatsApp
 */
export function generateConsultationMessage(data: ConsultationFormData): string {
  const matchedService = agencyConfig.services.find((s) => s.id === data.serviceId);
  const serviceName = matchedService ? matchedService.title : 'Custom Website Development';

  let text = `*New Website Inquiry | Shivam Web Agency*\n\n`;
  text += `👤 *Name:* ${data.name.trim()}\n`;
  if (data.businessName?.trim()) {
    text += `🏢 *Business:* ${data.businessName.trim()}\n`;
  }
  if (data.phone?.trim()) {
    text += `📞 *Phone:* ${data.phone.trim()}\n`;
  }
  text += `🎯 *Service Required:* ${serviceName}\n`;
  if (data.budgetRange) {
    text += `💰 *Target Budget:* ${data.budgetRange}\n`;
  }
  if (data.message?.trim()) {
    text += `📝 *Notes/Requirements:* ${data.message.trim()}\n`;
  }
  text += `\n_Sent via shivamwebagency.com website inquiry form._`;

  return text;
}

/**
 * Formats an interactive calculator quote
 */
export function generateCalculatorQuote(data: {
  pageCount: number;
  features: string[];
  totalPrice: number;
}): string {
  let text = `*Website Cost Estimate | Shivam Web Agency*\n\n`;
  text += `📄 *Pages Estimated:* ${data.pageCount} Pages\n`;
  text += `🛠️ *Selected Features:*\n`;
  data.features.forEach((f) => {
    text += `  • ${f}\n`;
  });
  text += `\n💵 *Estimated Investment:* ₹${data.totalPrice.toLocaleString('en-IN')}\n`;
  text += `\nHello Shivam! I configured this estimate on your website calculator. Can we discuss starting this project?`;

  return text;
}

/**
 * Formats a Free Website Audit Request
 */
export function generateAuditRequestMessage(websiteUrl: string, clientName: string): string {
  let text = `*Free 10-Minute Website Audit Request*\n\n`;
  text += `👤 *Client Name:* ${clientName.trim()}\n`;
  text += `🌐 *Current Website:* ${websiteUrl.trim()}\n`;
  text += `\nHello Shivam! Please audit my website speed, mobile responsiveness, and SEO, and share recommendations on WhatsApp.`;
  return text;
}
