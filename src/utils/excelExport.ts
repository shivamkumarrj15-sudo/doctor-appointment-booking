import type {
  ClientReview,
  CustomerRecord,
  FollowUpRecord,
  OutboundJobRecord,
  TicketRecord,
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
    .map((h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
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

export function exportNormalizedCrmWorkbook(data: {
  brandName: string;
  customers: CustomerRecord[];
  tickets: TicketRecord[];
  followUps: FollowUpRecord[];
  reviews: ClientReview[];
  outboundJobs: OutboundJobRecord[];
}): void {
  const worksheets = [
    buildWorksheetXml(
      'CRM_Summary',
      ['Metric', 'Value', 'Source'],
      [
        ['Total Customers', data.customers.length, 'Supabase public.customers'],
        ['Total Tickets', data.tickets.length, 'Supabase public.tickets'],
        ['Open / Unresolved Tickets', data.tickets.filter((t) => !['RESOLVED', 'CLOSED'].includes(t.status)).length, 'Live DB query'],
        ['Incomplete Accountability', data.tickets.filter((t) => t.completeness_status === 'INCOMPLETE').length, 'DB completeness trigger'],
        ['Overdue SLA Breaches', data.tickets.filter((t) => t.is_overdue).length, 'Backend SLA monitor'],
        ['Pending Follow-Ups', data.followUps.filter((f) => f.status === 'PENDING').length, 'Supabase public.follow_ups'],
        ['Failed Outbound Jobs', data.outboundJobs.filter((j) => j.status === 'FAILED' || j.status === 'DEAD_LETTER').length, 'Outbox monitor'],
      ]
    ),
    buildWorksheetXml(
      'Tickets',
      [
        'Ticket Number',
        'Customer Name',
        'Email',
        'Phone',
        'Channel',
        'Status',
        'Completeness',
        'Priority',
        'Assigned To',
        'Overdue?',
        'Customer Requirement',
        'Action Taken',
        'Actual Response',
        'Outcome',
        'Next Action',
        'Missing Fields',
        'Created At',
      ],
      data.tickets.map((t) => [
        t.ticket_number,
        t.customer?.full_name || 'Unknown',
        t.customer?.email || '',
        t.customer?.phone || '',
        t.channel,
        t.status,
        t.completeness_status,
        t.priority,
        t.assignee?.email || 'Unassigned',
        t.is_overdue ? 'YES' : 'NO',
        t.customer_requirement,
        t.action_taken,
        t.actual_response_provided,
        t.customer_outcome,
        t.next_action,
        (t.missing_fields || []).join(', '),
        t.created_at,
      ])
    ),
    buildWorksheetXml(
      'Customers',
      ['Customer Ref', 'Full Name', 'Email', 'Phone', 'Company', 'Status', 'Lead Source', 'First Contact', 'Last Contact'],
      data.customers.map((c) => [
        c.customer_reference,
        c.full_name,
        c.email || '',
        c.phone || '',
        c.company_name,
        c.customer_status,
        c.lead_source,
        c.first_contact_at,
        c.last_contact_at,
      ])
    ),
    buildWorksheetXml(
      'Follow_Ups',
      ['Ticket', 'Customer', 'Reason', 'Channel', 'Next Action', 'Scheduled At', 'Status', 'Assignee'],
      data.followUps.map((f) => [
        f.ticket?.ticket_number || f.ticket_id,
        f.customer?.full_name || f.customer_id,
        f.reason,
        f.channel,
        f.next_action,
        f.scheduled_at,
        f.status,
        f.assignee?.email || 'Unassigned',
      ])
    ),
    buildWorksheetXml(
      'Client_Reviews',
      ['ID', 'Name', 'Rating', 'Service', 'Verified', 'Reward Status', 'Message', 'Created At'],
      data.reviews.map((r) => [
        r.id,
        r.name,
        r.rating,
        r.serviceTag,
        r.verified ? 'Yes' : 'No',
        r.rewardStatus,
        r.message,
        r.createdAt,
      ])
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

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.brandName.toLowerCase()}-central-crm-export.xls`;
  link.click();
  URL.revokeObjectURL(url);
}
