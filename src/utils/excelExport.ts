/**
 * Universal Multi-Sheet Excel & CSV Export Utility for Shivam Web Agency / Apex Growth Digital
 * Supports:
 * 1. Multi-Sheet Excel Workbook (.xls XML Spreadsheet) with separate tabs for Leads, Appointments, Problems, and Clients.
 * 2. Individual CSV files with UTF-8 BOM for instant compatibility with Microsoft Excel & Google Sheets.
 */

import type { Lead, Client, PaymentRecord, SupportTicket, Appointment } from '../types/agency';

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function triggerCsvDownload(csvContent: string, filename: string) {
  // \uFEFF is UTF-8 Byte Order Mark for Microsoft Excel
  triggerDownload('\uFEFF' + csvContent, filename, 'text/csv;charset=utf-8;');
}

function escapeCsvCell(cell: unknown): string {
  if (cell === null || cell === undefined) return '""';
  const str = String(cell).replace(/"/g, '""');
  return `"${str}"`;
}

function escapeXml(str: unknown): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * 1. Export Leads to Excel (.CSV)
 */
export function exportLeadsToExcel(leads: Lead[]): void {
  const headers = [
    'Enquiry ID (रेफरेंस आईडी)',
    'Customer Name (ग्राहक का नाम)',
    'Phone / WhatsApp (फ़ोन नंबर)',
    'Email Address (ईमेल पता)',
    'Source Channel (माध्यम)',
    'Selected Service (इच्छित सेवा)',
    'Selected Package (चुना गया प्लान)',
    'Stated Budget (बजट)',
    'Current Status (वर्तमान स्थिति)',
    'Assigned To (असाइन किया गया)',
    'Enquiry Date & Time (तारीख)',
    'Notes / Requirement (आवश्यकता विवरण)',
  ];

  const rows = leads.map((lead) => [
    lead.enquiryId,
    lead.name || 'Unknown',
    lead.phone || lead.whatsapp || 'WhatsApp Direct Click',
    lead.email || 'N/A',
    lead.source === 'whatsapp' ? 'WhatsApp Direct' : 'Email Website Form',
    lead.service,
    lead.package || 'Custom',
    lead.statedBudget || 'Not specified',
    lead.status.toUpperCase(),
    lead.assignedTo || 'Unassigned',
    new Date(lead.createdAt).toLocaleString('en-IN'),
    lead.notes || '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const dateStr = new Date().toISOString().split('T')[0];
  triggerCsvDownload(csvContent, `1_Agency_Leads_CRM_${dateStr}.csv`);
}

/**
 * 2. Export Appointments & Strategy Calls to Excel (.CSV)
 */
export function exportAppointmentsToExcel(appointments: Appointment[]): void {
  const headers = [
    'Appointment ID (बुकिंग आईडी)',
    'Customer Name (ग्राहक का नाम)',
    'Phone Number (मोबाइल नंबर)',
    'Email Address (ईमेल)',
    'Requested Service (सेवा)',
    'Scheduled Date (अपॉइंटमेंट तारीख)',
    'Time Slot (समय स्लॉट)',
    'Consultation Mode (माध्यम)',
    'Status (स्थिति)',
    'Discussion Notes: अपॉइंटमेंट में क्या बात हुई',
    'Deal Outcome (डील का परिणाम)',
    'Booking Created At (बुकिंग समय)',
  ];

  const rows = appointments.map((appt) => [
    appt.id,
    appt.clientName,
    appt.phone,
    appt.email || 'N/A',
    appt.service,
    appt.date,
    appt.timeSlot,
    appt.consultMode === 'whatsapp_call' ? 'WhatsApp Call' : appt.consultMode === 'google_meet' ? 'Google Meet Video' : 'Office Visit',
    appt.status.toUpperCase(),
    appt.discussionNotes || 'No notes added yet',
    appt.dealOutcome || 'Pending Discussion',
    new Date(appt.createdAt).toLocaleString('en-IN'),
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const dateStr = new Date().toISOString().split('T')[0];
  triggerCsvDownload(csvContent, `2_Agency_Appointments_Log_${dateStr}.csv`);
}

/**
 * 3. Export Client Problems & Solutions Log to Excel (.CSV)
 * Designed so problems are NEVER missed or hidden:
 * Clearly distinguishes SOLVED vs NOT SOLVED, with exact problem description and resolution notes.
 */
export function exportTicketsToExcel(tickets: SupportTicket[]): void {
  const headers = [
    'Ticket ID (शिकायत आईडी)',
    'Date & Time (तारीख व समय)',
    'Customer Name (क्लाइंट का नाम)',
    'Contact Number / Email (संपर्क सूत्र)',
    'Client Type (क्लाइंट प्रकार)',
    'Problem Category (समस्या की श्रेणी)',
    'EXACT PROBLEM REPORTED (क्लाइंट को किस चीज में प्रॉब्लम आ रही है)',
    'RESOLUTION STATUS: क्या समस्या हल हुई? (SOLVED / NOT SOLVED)',
    'SOLUTION DETAILS & ACTION NOTES (समस्या का क्या समाधान किया गया)',
    'Assigned Specialist (किसने हल किया)',
    'Priority (प्राथमिकता)',
    'Resolution Date (हल होने की तारीख)',
  ];

  const rows = tickets.map((t) => {
    const isSolved = t.status === 'resolved' || t.status === 'closed';
    const statusText = isSolved ? 'SOLVED (हल हो गई)' : 'NOT SOLVED - IN PROGRESS (हल नहीं हुआ - प्रोसेस में)';

    return [
      t.ticketId,
      new Date(t.createdAt).toLocaleString('en-IN'),
      t.customerName,
      `${t.contactMethod.toUpperCase()}: ${t.contactValue}`,
      t.customerType === 'active_client' ? 'Active Paid Client' : 'Prospect / Inquiry',
      t.categoryLabel,
      t.description, // What problem client reported
      statusText,    // Solved or Not Solved
      t.resolutionNotes || (isSolved ? 'Marked resolved' : 'Under active investigation - pending resolution'),
      t.assignedAgent || 'Support Team',
      t.priority.toUpperCase(),
      t.resolvedAt ? new Date(t.resolvedAt).toLocaleString('en-IN') : 'Pending',
    ];
  });

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const dateStr = new Date().toISOString().split('T')[0];
  triggerCsvDownload(csvContent, `3_Client_Problems_and_Solutions_${dateStr}.csv`);
}

/**
 * 4. Export Active Clients & Revenue to Excel (.CSV)
 */
export function exportClientsToExcel(clients: Client[]): void {
  const headers = [
    'Client Code (क्लाइंट कोड)',
    'Business / Brand Name (ब्रांड का नाम)',
    'Contact Person (संपर्क व्यक्ति)',
    'Phone Number (फ़ोन)',
    'Email Address (ईमेल)',
    'Active Service (सक्रिय सेवा)',
    'Selected Package (प्लान)',
    'Agreed Value INR (तय शुल्क)',
    'Amount Paid INR (प्राप्त राशि)',
    'Balance Due INR (बकाया राशि)',
    'Client Status (स्थिति)',
    'Account Manager (अकाउंट मैनेजर)',
    'Onboarding Date (आरंभ तारीख)',
    '60-Day Review Date (रिव्यू तारीख)',
  ];

  const rows = clients.map((c) => [
    c.clientCode,
    c.businessName,
    c.name,
    c.phone,
    c.email,
    c.service,
    c.package,
    c.agreedAmount,
    c.paidAmount,
    c.balanceAmount,
    c.status.toUpperCase(),
    c.accountManager,
    new Date(c.startDate).toLocaleDateString('en-IN'),
    c.feedbackDueAt ? new Date(c.feedbackDueAt).toLocaleDateString('en-IN') : 'N/A',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const dateStr = new Date().toISOString().split('T')[0];
  triggerCsvDownload(csvContent, `4_Active_Clients_and_Ledger_${dateStr}.csv`);
}

/**
 * 5. Export Payments Ledger to Excel (.CSV)
 */
export function exportPaymentsToExcel(payments: PaymentRecord[], clients: Client[]): void {
  const headers = [
    'Receipt / Transaction ID',
    'Invoice Number',
    'Client Business Name',
    'Deal Name',
    'Amount Paid (INR)',
    'Payment Method',
    'Transaction Reference',
    'Payment Date',
    'Verification Status',
  ];

  const clientMap = new Map(clients.map((c) => [c.id, c]));

  const rows = payments.map((p) => {
    const client = clientMap.get(p.clientId);
    return [
      p.id,
      p.invoiceNumber || 'N/A',
      client ? client.businessName : p.clientName || 'Unknown Client',
      p.dealName || 'Agency Retainer',
      p.amountPaid,
      p.paymentMethod.toUpperCase(),
      p.transactionRef,
      new Date(p.date).toLocaleString('en-IN'),
      p.status.toUpperCase(),
    ];
  });

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const dateStr = new Date().toISOString().split('T')[0];
  triggerCsvDownload(csvContent, `5_Payments_Ledger_${dateStr}.csv`);
}

/**
 * 6. Master All-In-One Multi-Sheet Excel Workbook (.xls XML Spreadsheet)
 * Opens in Microsoft Excel with 4 distinct worksheets tabs:
 * - Tab 1: Leads & Enquiries
 * - Tab 2: Appointments & Strategy Calls
 * - Tab 3: Customer Problems & Solutions
 * - Tab 4: Active Clients & Revenue
 */
export function exportAllInOneMasterWorkbook(data: {
  leads: Lead[];
  appointments: Appointment[];
  tickets: SupportTicket[];
  clients: Client[];
}): void {
  const createXmlWorksheet = (name: string, headers: string[], rows: (string | number)[][]) => {
    const headerCells = headers
      .map(
        (h) =>
          `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
      )
      .join('');

    const rowCells = rows
      .map((row) => {
        const cells = row
          .map((c) => {
            const isNum = typeof c === 'number';
            const type = isNum ? 'Number' : 'String';
            return `<Cell ss:StyleID="Data"><Data ss:Type="${type}">${escapeXml(c)}</Data></Cell>`;
          })
          .join('');
        return `<Row>${cells}</Row>`;
      })
      .join('');

    return `
    <Worksheet ss:Name="${escapeXml(name)}">
      <Table>
        <Row>${headerCells}</Row>
        ${rowCells}
      </Table>
    </Worksheet>`;
  };

  // Sheet 1: Leads
  const leadsHeaders = [
    'Enquiry ID',
    'Customer Name',
    'Phone / WhatsApp',
    'Email Address',
    'Service',
    'Package',
    'Budget',
    'Status',
    'Assigned To',
    'Date',
    'Requirement Notes',
  ];
  const leadsRows = data.leads.map((l) => [
    l.enquiryId,
    l.name || 'Unknown',
    l.phone || l.whatsapp || 'WhatsApp Direct Click',
    l.email || 'N/A',
    l.service,
    l.package || 'Custom',
    l.statedBudget || 'Not specified',
    l.status.toUpperCase(),
    l.assignedTo || 'Unassigned',
    new Date(l.createdAt).toLocaleString('en-IN'),
    l.notes || '',
  ]);

  // Sheet 2: Appointments
  const apptHeaders = [
    'Appointment ID',
    'Customer Name',
    'Phone',
    'Email',
    'Service',
    'Date',
    'Time Slot',
    'Mode',
    'Status',
    'Discussion Notes (क्या बात हुई)',
    'Deal Outcome',
    'Booking Date',
  ];
  const apptRows = data.appointments.map((a) => [
    a.id,
    a.clientName,
    a.phone,
    a.email || 'N/A',
    a.service,
    a.date,
    a.timeSlot,
    a.consultMode,
    a.status,
    a.discussionNotes || 'None',
    a.dealOutcome || 'Pending Discussion',
    new Date(a.createdAt).toLocaleString('en-IN'),
  ]);

  // Sheet 3: Problems & Solutions
  const ticketHeaders = [
    'Ticket ID',
    'Date',
    'Customer Name',
    'Contact',
    'Category',
    'Problem Description (क्लाइंट की समस्या)',
    'Resolution Status (हल हुआ या नहीं)',
    'Solution Details (समाधान का विवरण)',
    'Specialist',
    'Priority',
  ];
  const ticketRows = data.tickets.map((t) => {
    const isSolved = t.status === 'resolved' || t.status === 'closed';
    return [
      t.ticketId,
      new Date(t.createdAt).toLocaleString('en-IN'),
      t.customerName,
      t.contactValue,
      t.categoryLabel,
      t.description,
      isSolved ? 'SOLVED' : 'NOT SOLVED',
      t.resolutionNotes || (isSolved ? 'Resolved' : 'In Progress'),
      t.assignedAgent || 'Team',
      t.priority.toUpperCase(),
    ];
  });

  // Sheet 4: Clients
  const clientHeaders = [
    'Client Code',
    'Brand Name',
    'Contact Person',
    'Phone',
    'Email',
    'Service',
    'Agreed Amount INR',
    'Paid Amount INR',
    'Balance Due INR',
    'Status',
  ];
  const clientRows = data.clients.map((c) => [
    c.clientCode,
    c.businessName,
    c.name,
    c.phone,
    c.email,
    c.service,
    c.agreedAmount,
    c.paidAmount,
    c.balanceAmount,
    c.status.toUpperCase(),
  ]);

  const xmlWorkbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#0F172A"/>
      </Borders>
    </Style>
    <Style ss:ID="Data">
      <Font ss:Color="#0F172A"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
  </Styles>
  ${createXmlWorksheet('1_Leads_Enquiries', leadsHeaders, leadsRows)}
  ${createXmlWorksheet('2_Appointments_Log', apptHeaders, apptRows)}
  ${createXmlWorksheet('3_Problems_and_Solutions', ticketHeaders, ticketRows)}
  ${createXmlWorksheet('4_Active_Clients_Revenue', clientHeaders, clientRows)}
</Workbook>`;

  const dateStr = new Date().toISOString().split('T')[0];
  triggerDownload(xmlWorkbook, `Shivam_Agency_Master_AllInOne_Workbook_${dateStr}.xls`, 'application/vnd.ms-excel');
}
