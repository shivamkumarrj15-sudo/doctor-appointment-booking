export interface EmailAttachmentInput {
  fileName: string;
  mimeType: string;
  contentBase64?: string;
  storagePath?: string;
}

export interface SendEmailRequest {
  from?: string;
  to: string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  inReplyTo?: string;
  threadId?: string;
  attachments?: EmailAttachmentInput[];
}

export interface SendEmailResult {
  ok: boolean;
  configured: boolean;
  provider: string;
  status: 'ACCEPTED' | 'SENT' | 'FAILED';
  providerMessageId?: string;
  providerThreadId?: string;
  error?: string;
}

export interface EmailProviderConfig {
  resendApiKey?: string;
  gmailClientId?: string;
  gmailClientSecret?: string;
  gmailRefreshToken?: string;
  gmailUserEmail?: string;
  smtpRelayUrl?: string;
  smtpRelaySecret?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  supportFromEmail?: string;
  supportFromName?: string;
}

export function resolveEmailProviderStatus(cfg: EmailProviderConfig): {
  configured: boolean;
  provider: string;
  completeness: number;
  missing: string[];
} {
  if (cfg.resendApiKey?.trim()) {
    const missing = cfg.supportFromEmail?.trim() ? [] : ['SUPPORT_FROM_EMAIL'];
    return {
      configured: Boolean(cfg.supportFromEmail?.trim()),
      provider: 'Resend API',
      completeness: cfg.supportFromEmail?.trim() ? 100 : 50,
      missing,
    };
  }

  if (cfg.gmailClientId?.trim() || cfg.gmailClientSecret?.trim() || cfg.gmailRefreshToken?.trim()) {
    const missing: string[] = [];
    if (!cfg.gmailClientId?.trim()) missing.push('GMAIL_CLIENT_ID');
    if (!cfg.gmailClientSecret?.trim()) missing.push('GMAIL_CLIENT_SECRET');
    if (!cfg.gmailRefreshToken?.trim()) missing.push('GMAIL_REFRESH_TOKEN');
    if (!cfg.gmailUserEmail?.trim()) missing.push('GMAIL_USER_EMAIL');
    const configured = missing.length === 0;
    return {
      configured,
      provider: 'Gmail API OAuth2',
      completeness: Math.round(((4 - missing.length) / 4) * 100),
      missing,
    };
  }

  if (cfg.smtpRelayUrl?.trim()) {
    return {
      configured: true,
      provider: 'SMTP Relay Service',
      completeness: 100,
      missing: [],
    };
  }

  if (cfg.smtpUser?.trim() && cfg.smtpPass?.trim()) {
    return {
      configured: true,
      provider: 'Gmail Direct SMTP (TLS)',
      completeness: 100,
      missing: [],
    };
  }

  return {
    configured: false,
    provider: 'Not Configured',
    completeness: 0,
    missing: [
      'RESEND_API_KEY (or GMAIL_CLIENT_ID/SECRET/REFRESH_TOKEN, SMTP_USER/SMTP_PASS, or SMTP_RELAY_URL)',
      'SUPPORT_FROM_EMAIL',
    ],
  };
}

function encodeBase64Standard(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface DenoTlsConn {
  read(p: Uint8Array): Promise<number | null>;
  write(p: Uint8Array): Promise<number>;
  close(): void;
}

async function sendViaDirectSmtpTls(
  cfg: EmailProviderConfig,
  req: SendEmailRequest,
  fromAddr: string,
  fromHeader: string
): Promise<SendEmailResult> {
  const denoObj = (
    globalThis as {
      Deno?: {
        connectTls?: (opts: { hostname: string; port: number }) => Promise<DenoTlsConn>;
      };
    }
  ).Deno;

  if (!denoObj?.connectTls) {
    return {
      ok: false,
      configured: true,
      provider: 'Gmail Direct SMTP (TLS)',
      status: 'FAILED',
      error: 'Direct TLS sockets require Deno runtime (Supabase Edge Functions).',
    };
  }

  const host = (cfg.smtpHost || 'smtp.gmail.com').trim();
  const port = Number(cfg.smtpPort || 465);
  const smtpUser = (cfg.smtpUser || '').trim();
  const smtpPass = (cfg.smtpPass || '').trim();
  const senderAddr = fromAddr || smtpUser;
  const senderHeader = fromHeader || senderAddr;

  const conn = await denoObj.connectTls({ hostname: host, port });
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let buffered = '';

  const readReply = async (): Promise<{ code: number; text: string }> => {
    while (true) {
      const lines = buffered.split('\r\n');
      if (lines.length > 1) {
        const lastComplete = lines[lines.length - 2];
        if (/^\d{3} /.test(lastComplete)) {
          const out = buffered;
          buffered = '';
          return { code: Number(lastComplete.slice(0, 3)), text: out.trim() };
        }
      }
      const chunk = new Uint8Array(4096);
      const n = await conn.read(chunk);
      if (n === null) {
        throw new Error(`SMTP connection closed unexpectedly (${buffered})`);
      }
      buffered += decoder.decode(chunk.subarray(0, n));
    }
  };

  const writeAll = async (data: string) => {
    const bytes = encoder.encode(data);
    let sent = 0;
    while (sent < bytes.length) {
      sent += await conn.write(bytes.subarray(sent));
    }
  };

  const command = async (cmd: string, expectedCodes: number[]): Promise<void> => {
    await writeAll(`${cmd}\r\n`);
    const rep = await readReply();
    if (!expectedCodes.includes(rep.code)) {
      throw new Error(`SMTP ${cmd.split(' ')[0]} failed (${rep.code}): ${rep.text}`);
    }
  };

  try {
    const greet = await readReply();
    if (greet.code !== 220) {
      throw new Error(`SMTP greeting unexpected (${greet.code}): ${greet.text}`);
    }

    await command('EHLO growthpulse.crm', [250]);
    await command('AUTH LOGIN', [334]);
    await command(encodeBase64Standard(smtpUser), [334]);
    await command(encodeBase64Standard(smtpPass), [235]);
    await command(`MAIL FROM:<${smtpUser}>`, [250]);

    const allRecipients = [...req.to, ...(req.cc || [])].map((r) => r.trim()).filter(Boolean);
    for (const rcpt of allRecipients) {
      await command(`RCPT TO:<${rcpt}>`, [250, 251]);
    }

    await command('DATA', [354]);
    const msgId = `<prd-${Date.now()}-${Math.random().toString(36).slice(2, 9)}@gmail.com>`;
    const sanitizedBody = req.text
      .replace(/\r?\n/g, '\r\n')
      .replace(/^\./gm, '..');

    const mimeHeaders = [
      `From: ${senderHeader}`,
      `To: ${req.to.join(', ')}`,
      req.cc?.length ? `Cc: ${req.cc.join(', ')}` : null,
      `Reply-To: ${req.replyTo || senderAddr}`,
      `Subject: ${req.subject}`,
      `Message-ID: ${msgId}`,
      req.inReplyTo ? `In-Reply-To: ${req.inReplyTo}` : null,
      req.inReplyTo ? `References: ${req.inReplyTo}` : null,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset="UTF-8"',
      '',
      sanitizedBody,
      '.',
    ]
      .filter((line): line is string => line !== null)
      .join('\r\n');

    await command(mimeHeaders, [250]);
    await writeAll('QUIT\r\n').catch(() => {});

    return {
      ok: true,
      configured: true,
      provider: 'Gmail Direct SMTP (TLS)',
      status: 'SENT',
      providerMessageId: msgId,
      providerThreadId: req.threadId || msgId,
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      provider: 'Gmail Direct SMTP (TLS)',
      status: 'FAILED',
      error: err instanceof Error ? err.message : 'Direct Gmail SMTP TLS error',
    };
  } finally {
    try {
      conn.close();
    } catch {
      // ignore close errors
    }
  }
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function fetchGmailAccessToken(cfg: EmailProviderConfig): Promise<string> {
  const params = new URLSearchParams({
    client_id: cfg.gmailClientId || '',
    client_secret: cfg.gmailClientSecret || '',
    refresh_token: cfg.gmailRefreshToken || '',
    grant_type: 'refresh_token',
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || `Gmail OAuth token error (${res.status})`);
  }
  return data.access_token;
}

export class UnifiedEmailAdapter {
  private cfg: EmailProviderConfig;
  private fetchImpl: typeof fetch;

  constructor(cfg: EmailProviderConfig, fetchImpl: typeof fetch = fetch) {
    this.cfg = cfg;
    this.fetchImpl = fetchImpl;
  }

  getStatus() {
    return resolveEmailProviderStatus(this.cfg);
  }

  async sendEmail(req: SendEmailRequest): Promise<SendEmailResult> {
    const status = this.getStatus();
    if (!status.configured) {
      return {
        ok: false,
        configured: false,
        provider: status.provider,
        status: 'FAILED',
        error: `Email provider is NOT CONNECTED. Missing: ${status.missing.join(', ')}`,
      };
    }

    const fromAddr =
      req.from || this.cfg.supportFromEmail || this.cfg.gmailUserEmail || this.cfg.smtpUser || '';
    const fromHeader = this.cfg.supportFromName ? `${this.cfg.supportFromName} <${fromAddr}>` : fromAddr;

    // 1. Resend Provider
    if (this.cfg.resendApiKey?.trim()) {
      try {
        const headers: Record<string, string> = {};
        if (req.inReplyTo) headers['In-Reply-To'] = req.inReplyTo;

        const res = await this.fetchImpl('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.cfg.resendApiKey.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromHeader,
            to: req.to,
            cc: req.cc?.length ? req.cc : undefined,
            reply_to: req.replyTo || fromAddr,
            subject: req.subject,
            text: req.text,
            html: req.html,
            headers: Object.keys(headers).length ? headers : undefined,
            attachments: req.attachments
              ?.filter((a) => a.contentBase64)
              .map((a) => ({ filename: a.fileName, content: a.contentBase64 })),
          }),
        });
        const data = (await res.json()) as { id?: string; message?: string };
        if (!res.ok || !data.id) {
          return {
            ok: false,
            configured: true,
            provider: 'Resend API',
            status: 'FAILED',
            error: data.message || `Resend returned HTTP ${res.status}`,
          };
        }
        return {
          ok: true,
          configured: true,
          provider: 'Resend API',
          status: 'ACCEPTED',
          providerMessageId: data.id,
          providerThreadId: req.threadId || data.id,
        };
      } catch (err) {
        return {
          ok: false,
          configured: true,
          provider: 'Resend API',
          status: 'FAILED',
          error: err instanceof Error ? err.message : 'Resend network error',
        };
      }
    }

    // 2. Gmail REST API (OAuth2 + Threading)
    if (this.cfg.gmailClientId && this.cfg.gmailSecretAvailable !== false && this.cfg.gmailRefreshToken) {
      try {
        const accessToken = await fetchGmailAccessToken(this.cfg);
        const mimeLines = [
          `From: ${fromHeader}`,
          `To: ${req.to.join(', ')}`,
          req.cc?.length ? `Cc: ${req.cc.join(', ')}` : '',
          `Reply-To: ${req.replyTo || fromAddr}`,
          `Subject: ${req.subject}`,
          req.inReplyTo ? `In-Reply-To: ${req.inReplyTo}` : '',
          req.inReplyTo ? `References: ${req.inReplyTo}` : '',
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset="UTF-8"',
          '',
          req.text,
        ].filter(Boolean);

        const res = await this.fetchImpl(
          'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              raw: encodeBase64Url(mimeLines.join('\r\n')),
              threadId: req.threadId || undefined,
            }),
          }
        );
        const data = (await res.json()) as { id?: string; threadId?: string; error?: { message?: string } };
        if (!res.ok || !data.id) {
          return {
            ok: false,
            configured: true,
            provider: 'Gmail API OAuth2',
            status: 'FAILED',
            error: data.error?.message || `Gmail API returned HTTP ${res.status}`,
          };
        }
        return {
          ok: true,
          configured: true,
          provider: 'Gmail API OAuth2',
          status: 'SENT',
          providerMessageId: data.id,
          providerThreadId: data.threadId || req.threadId,
        };
      } catch (err) {
        return {
          ok: false,
          configured: true,
          provider: 'Gmail API OAuth2',
          status: 'FAILED',
          error: err instanceof Error ? err.message : 'Gmail API network error',
        };
      }
    }

    // 3. Dedicated SMTP Relay Endpoint
    if (this.cfg.smtpRelayUrl?.trim()) {
      try {
        const res = await this.fetchImpl(this.cfg.smtpRelayUrl.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(this.cfg.smtpRelaySecret
              ? { 'x-growthpulse-relay-secret': this.cfg.smtpRelaySecret }
              : {}),
          },
          body: JSON.stringify({
            from: fromHeader,
            to: req.to,
            cc: req.cc,
            replyTo: req.replyTo || fromAddr,
            subject: req.subject,
            text: req.text,
            html: req.html,
            inReplyTo: req.inReplyTo,
            threadId: req.threadId,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          messageId?: string;
          threadId?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            configured: true,
            provider: 'SMTP Relay Service',
            status: 'FAILED',
            error: data.error || `SMTP relay returned HTTP ${res.status}`,
          };
        }
        return {
          ok: true,
          configured: true,
          provider: 'SMTP Relay Service',
          status: 'SENT',
          providerMessageId: data.messageId || `smtp-${Date.now()}`,
          providerThreadId: data.threadId || req.threadId,
        };
      } catch (err) {
        return {
          ok: false,
          configured: true,
          provider: 'SMTP Relay Service',
          status: 'FAILED',
          error: err instanceof Error ? err.message : 'SMTP relay unreachable',
        };
      }
    }

    // 4. Direct Gmail SMTP over TLS (port 465 + App Password)
    if (this.cfg.smtpUser?.trim() && this.cfg.smtpPass?.trim()) {
      return await sendViaDirectSmtpTls(this.cfg, req, fromAddr, fromHeader);
    }

    return {
      ok: false,
      configured: false,
      provider: 'Not Configured',
      status: 'FAILED',
      error: 'No configured email provider available.',
    };
  }
}

// Type augmentation guard used above
declare module './emailAdapter.ts' {
  interface EmailProviderConfig {
    gmailSecretAvailable?: boolean;
  }
}
