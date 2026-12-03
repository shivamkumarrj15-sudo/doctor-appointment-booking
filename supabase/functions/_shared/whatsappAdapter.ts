export interface WhatsAppConfig {
  accessToken?: string;
  phoneNumberId?: string;
  verifyToken?: string;
  appSecret?: string;
  businessAccountId?: string;
  graphVersion?: string;
}

export interface SendWhatsAppRequest {
  toPhone?: string;
  toBsuid?: string;
  bodyText?: string;
  templateName?: string;
  templateLanguage?: string;
  templateVariables?: string[];
}

export interface SendWhatsAppResult {
  ok: boolean;
  configured: boolean;
  provider: string;
  status: 'ACCEPTED' | 'SENT' | 'FAILED';
  providerMessageId?: string;
  error?: string;
}

export function resolveWhatsAppStatus(cfg: WhatsAppConfig): {
  configured: boolean;
  webhookReady: boolean;
  completeness: number;
  missing: string[];
} {
  const missing: string[] = [];
  if (!cfg.accessToken?.trim()) missing.push('WHATSAPP_ACCESS_TOKEN');
  if (!cfg.phoneNumberId?.trim()) missing.push('WHATSAPP_PHONE_NUMBER_ID');
  if (!cfg.verifyToken?.trim()) missing.push('WHATSAPP_VERIFY_TOKEN');
  if (!cfg.appSecret?.trim()) missing.push('WHATSAPP_APP_SECRET');

  return {
    configured: Boolean(cfg.accessToken?.trim() && cfg.phoneNumberId?.trim()),
    webhookReady: Boolean(cfg.verifyToken?.trim() && cfg.appSecret?.trim()),
    completeness: Math.round(((4 - missing.length) / 4) * 100),
    missing,
  };
}

export async function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
): Promise<boolean> {
  if (!signatureHeader || !appSecret) return false;
  const expectedPrefix = 'sha256=';
  if (!signatureHeader.startsWith(expectedPrefix)) return false;
  const providedHex = signatureHeader.slice(expectedPrefix.length).toLowerCase();

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(appSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const computedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  if (providedHex.length !== computedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < computedHex.length; i++) {
    diff |= computedHex.charCodeAt(i) ^ providedHex.charCodeAt(i);
  }
  return diff === 0;
}

export class WhatsAppBusinessAdapter {
  private cfg: WhatsAppConfig;
  private fetchImpl: typeof fetch;

  constructor(cfg: WhatsAppConfig, fetchImpl: typeof fetch = fetch) {
    this.cfg = cfg;
    this.fetchImpl = fetchImpl;
  }

  getStatus() {
    return resolveWhatsAppStatus(this.cfg);
  }

  async sendMessage(req: SendWhatsAppRequest): Promise<SendWhatsAppResult> {
    const status = this.getStatus();
    if (!status.configured) {
      return {
        ok: false,
        configured: false,
        provider: 'Meta WhatsApp Cloud API',
        status: 'FAILED',
        error: `WhatsApp Business Platform is NOT CONNECTED. Missing: ${status.missing.join(', ')}`,
      };
    }

    const version = this.cfg.graphVersion || 'v21.0';
    const recipient = (req.toPhone || '').replace(/\D/g, '') || req.toBsuid || '';
    if (!recipient) {
      return {
        ok: false,
        configured: true,
        provider: 'Meta WhatsApp Cloud API',
        status: 'FAILED',
        error: 'Customer has neither a normalized WhatsApp phone number nor a business-scoped user ID.',
      };
    }

    const bodyPayload: Record<string, unknown> = req.templateName
      ? {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: recipient,
          type: 'template',
          template: {
            name: req.templateName,
            language: { code: req.templateLanguage || 'en_US' },
            components: req.templateVariables?.length
              ? [
                  {
                    type: 'body',
                    parameters: req.templateVariables.map((v) => ({ type: 'text', text: v })),
                  },
                ]
              : undefined,
          },
        }
      : {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: recipient,
          type: 'text',
          text: { preview_url: false, body: req.bodyText || '' },
        };

    try {
      const res = await this.fetchImpl(
        `https://graph.facebook.com/${version}/${this.cfg.phoneNumberId!.trim()}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.cfg.accessToken!.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyPayload),
        }
      );

      const data = (await res.json()) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string };
      };
      const wamid = data.messages?.[0]?.id;
      if (!res.ok || !wamid) {
        return {
          ok: false,
          configured: true,
          provider: 'Meta WhatsApp Cloud API',
          status: 'FAILED',
          error: data.error?.message || `WhatsApp Graph API returned HTTP ${res.status}`,
        };
      }

      return {
        ok: true,
        configured: true,
        provider: 'Meta WhatsApp Cloud API',
        status: 'ACCEPTED',
        providerMessageId: wamid,
      };
    } catch (err) {
      return {
        ok: false,
        configured: true,
        provider: 'Meta WhatsApp Cloud API',
        status: 'FAILED',
        error: err instanceof Error ? err.message : 'WhatsApp Graph API network error',
      };
    }
  }
}
