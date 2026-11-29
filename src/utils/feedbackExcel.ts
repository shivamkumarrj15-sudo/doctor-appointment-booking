import type { ClientFeedback } from '../config/eminenceData';

function escapeXml(str: unknown): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface FeedbackMetrics {
  totalReviews: number;
  averageRating: string;
  numericAverage: number;
  recommendCount: number;
  recommendPercentage: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function computeFeedbackMetrics(feedbacks: ClientFeedback[]): FeedbackMetrics {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (feedbacks.length === 0) {
    return {
      totalReviews: 0,
      averageRating: '5.0',
      numericAverage: 5,
      recommendCount: 0,
      recommendPercentage: 100,
      distribution,
    };
  }

  let totalScore = 0;
  let recommendCount = 0;

  for (const fb of feedbacks) {
    const clamped = Math.min(5, Math.max(1, Math.round(fb.rating))) as 1 | 2 | 3 | 4 | 5;
    totalScore += clamped;
    distribution[clamped] += 1;
    if (fb.recommend) recommendCount += 1;
  }

  const numericAverage = totalScore / feedbacks.length;
  const averageRating = numericAverage.toFixed(1);
  const recommendPercentage = Math.round((recommendCount / feedbacks.length) * 100);

  return {
    totalReviews: feedbacks.length,
    averageRating,
    numericAverage,
    recommendCount,
    recommendPercentage,
    distribution,
  };
}

/**
 * Exports all client reviews & summary metrics into a 2-sheet Microsoft Excel (.xls SpreadsheetML) file.
 */
export function exportFeedbackToExcel(feedbacks: ClientFeedback[]): void {
  const metrics = computeFeedbackMetrics(feedbacks);

  const createXmlWorksheet = (
    name: string,
    headers: string[],
    rows: (string | number)[][]
  ) => {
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
            const type = typeof c === 'number' ? 'Number' : 'String';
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

  // Sheet 1: Live Rating Summary
  const summaryHeaders = ['Metric', 'Value'];
  const summaryRows: (string | number)[][] = [
    ['Agency Name', 'Eminence — House of New Generation of Influence'],
    ['Total Client Reviews', metrics.totalReviews],
    ['Average Star Rating (out of 5)', metrics.averageRating],
    ['Clients Recommending (%)', `${metrics.recommendPercentage}% (${metrics.recommendCount}/${metrics.totalReviews})`],
    ['5-Star Reviews', metrics.distribution[5]],
    ['4-Star Reviews', metrics.distribution[4]],
    ['3-Star Reviews', metrics.distribution[3]],
    ['2-Star Reviews', metrics.distribution[2]],
    ['1-Star Reviews', metrics.distribution[1]],
    ['Export Generated At', new Date().toLocaleString('en-US')],
  ];

  // Sheet 2: Detailed Client Feedback Log
  const detailHeaders = [
    'Review ID',
    'Client Name',
    'Brand / Role',
    'Star Rating (1-5)',
    'Recommended',
    'Service Used',
    'Detailed Feedback Message',
    'Submitted Timestamp',
  ];

  const detailRows = feedbacks.map((fb) => [
    fb.id,
    fb.name,
    fb.brandOrRole || 'Verified Client',
    fb.rating,
    fb.recommend ? 'YES' : 'NO',
    fb.serviceTag || 'Agency Services',
    fb.message,
    new Date(fb.createdAt).toLocaleString('en-US'),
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
      <Interior ss:Color="#18181B" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#09090B"/>
      </Borders>
    </Style>
    <Style ss:ID="Data">
      <Font ss:Color="#09090B"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E4E4E7"/>
      </Borders>
    </Style>
  </Styles>
  ${createXmlWorksheet('1_Rating_Summary', summaryHeaders, summaryRows)}
  ${createXmlWorksheet('2_Client_Feedbacks', detailHeaders, detailRows)}
</Workbook>`;

  const dateStr = new Date().toISOString().split('T')[0];
  const blob = new Blob([xmlWorkbook], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Eminence_Client_Feedback_Report_${dateStr}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
