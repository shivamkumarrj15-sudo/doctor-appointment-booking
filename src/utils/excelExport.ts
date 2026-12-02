import type {
  ClientReview,
  CrmLead,
  CrmTelemetry,
  EmailAutomationLog,
  ManagementActivityLog,
  SeoKeywordCounts,
  TeamNotificationItem,
  WebsiteAd,
} from '../types/platform';

function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildWorksheetXml(name: string, headers: string[], rows: unknown[][]): string {
  const safeName = name.slice(0, 31).replace(/[\\/?*[\]]/g, '_');
  const headerCells = headers
    .map(
      (h) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    )
    .join('');

  const dataRows = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          const isNum = typeof cell === 'number' && Number.isFinite(cell);
          return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  return `<Worksheet ss:Name="${escapeXml(safeName)}"><Table><Row>${headerCells}</Row>${dataRows}</Table></Worksheet>`;
}

export function exportCrmToExcelWorkbook(data: {
  brandName: string;
  telemetry: CrmTelemetry;
  leads: CrmLead[];
  teamNotifications: TeamNotificationItem[];
  reviews: ClientReview[];
  activityLogs: ManagementActivityLog[];
  emailLogs: EmailAutomationLog[];
  ads: WebsiteAd[];
  seoKeywords: SeoKeywordCounts;
}): void {
  const worksheets = [
    buildWorksheetXml(
      'Executive_Telemetry',
      ['Metric', 'Value', 'Notes'],
      [
        ['Total Website Visitors', data.telemetry.totalVisitors, 'Auto-tracked'],
        ['Unique Sessions', data.telemetry.uniqueSessions, 'Browser unique'],
        ['Average Time On Site (sec)', data.telemetry.avgTimeSpentSec, 'Client engagement'],
        ['Total CRM Clients / Leads', data.leads.length, 'Email + WhatsApp + Prior Discussion'],
        ['Partial / Missing Team Updates', data.leads.filter((l) => l.isPartial).length, 'Needs team completion'],
        ['Resolved Cases', data.leads.filter((l) => l.status === 'Resolved').length, 'Verified resolved'],
        ['Total Feedbacks', data.telemetry.totalFeedbacks, 'Auto-updated'],
        ['Automated Email Replies', data.telemetry.autoRepliesSent, 'Auto-Responder'],
      ]
    ),
    buildWorksheetXml(
      'Client_Tracker',
      [
        'Lead ID',
        'Name',
        'Email',
        'Channel',
        'Complaint?',
        'Time on Site (sec)',
        'Plan / Requirement',
        'Solution Provided',
        'Handler Email',
        'Feedback Given',
        'Partial?',
        'Missing Fields',
        'Status',
        'Created At',
      ],
      data.leads.map((l) => [
        l.id,
        l.name,
        l.email || '',
        l.channel,
        l.isComplaint ? 'Yes' : 'No',
        l.timeSpentOnSiteSec,
        l.clientRequirement || l.selectedPlan || l.selectedServices.join('; '),
        l.solutionProvided || l.contactTeamReplyNote || '',
        l.assignedHandlerEmail || 'Unassigned',
        l.feedbackGiven || 'None',
        l.isPartial ? 'Yes' : 'No',
        l.missingFields.join(', '),
        l.status,
        l.createdAt,
      ])
    ),
    buildWorksheetXml(
      'Team_Notifications',
      [
        'Notification ID',
        'Lead ID',
        'Client Name',
        'Channel',
        'Handler Email',
        'Requirement',
        'Solution Provided',
        'Missing Fields',
        'Status',
        'Created At',
      ],
      data.teamNotifications.map((t) => [
        t.id,
        t.leadId,
        t.userName,
        t.channel,
        t.assignedHandlerEmail || 'Unassigned',
        t.clientRequirement || t.summary,
        t.solutionProvided || '',
        t.missingFields.join(', '),
        t.status,
        t.createdAt,
      ])
    ),
    buildWorksheetXml(
      'Feedback_Reviews',
      ['Review ID', 'Name', 'Role', 'Rating', 'Service Tag', 'Credit Status', 'Time On Site (sec)', 'Message', 'Created At'],
      data.reviews.map((r) => [
        r.id,
        r.name,
        r.role,
        r.rating,
        r.serviceTag,
        r.rewardStatus,
        r.timeSpentOnSiteSec ?? 0,
        r.message,
        r.createdAt,
      ])
    ),
    buildWorksheetXml(
      'SEO_Keywords',
      ['SEO Engine Type', 'Keyword', 'Count'],
      [
        ...Object.entries(data.seoKeywords.simpleSeo).map(([kw, count]) => [
          'Simple SEO (Regular Search)',
          kw,
          count,
        ]),
        ...Object.entries(data.seoKeywords.aiSeo).map(([kw, count]) => [
          'AI SEO (AI Search Engines)',
          kw,
          count,
        ]),
      ]
    ),
    buildWorksheetXml(
      'Ads_&_Team_Logs',
      ['Category', 'ID', 'Title / Action', 'Metric / Placement', 'Status', 'Timestamp'],
      [
        ...data.activityLogs.map((a) => [
          a.desk,
          a.id,
          a.action,
          a.actor,
          a.targetId || '',
          a.createdAt,
        ]),
        ...data.ads.map((ad) => [
          `Ad (${ad.adType})`,
          ad.id,
          ad.headlineText,
          `Placement: ${ad.placement} | Views: ${ad.impressions} | Clicks: ${ad.clicks}`,
          ad.active ? 'Live' : 'Paused',
          ad.createdAt,
        ]),
      ]
    ),
  ].join('');

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#111827" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 ${worksheets}
</Workbook>`;

  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.brandName.toLowerCase()}-crm-complete-backup.xls`;
  link.click();
  URL.revokeObjectURL(url);
}
