import { jsPDF } from 'jspdf';

/**
 * Generates a structured English PDF report for Village Advisories or Analytics.
 * For full Devanagari Hindi printing, the UI also supports native A4 print-to-PDF.
 */
export function downloadAdvisoryPDF(advisory) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 44;

  // Header band
  doc.setFillColor(11, 28, 21);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setTextColor(229, 193, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('ANAJRAKSHAK — POST-HARVEST ADVISORY NOTICE', 40, 38);
  doc.setTextColor(225, 238, 230);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('AI-Powered Post-Harvest Crop Protection & Weather Risk Intelligence System', 40, 58);
  doc.text(`Advisory ID: ${advisory.advisoryCode || 'AR-2026'}  |  Date: ${String(advisory.createdAt || new Date().toISOString()).split('T')[0]}`, 40, 74);

  y = 116;
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Village: ${advisory.villageName}   |   Block: ${advisory.block}   |   District: ${advisory.district} (${advisory.state || 'Madhya Pradesh'})`, 40, y);

  y += 24;
  doc.setFontSize(11);
  doc.text(`Target Crop: ${advisory.cropName}   |   Weather Source: ${advisory.weatherSummary?.source === 'open-meteo-live' ? 'Live Open-Meteo Forecast' : 'Demonstration Weather Dataset'}`, 40, y);

  // Risk banner
  y += 22;
  const riskColors = {
    HIGH: [220, 38, 38],
    MEDIUM: [217, 119, 6],
    LOW: [22, 163, 74],
  };
  const rgb = riskColors[advisory.riskLevel] || [22, 163, 74];
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  doc.roundedRect(40, y, pageWidth - 80, 34, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    `DRYING RISK CLASSIFICATION: ${advisory.riskLevel} RISK (Score: ${advisory.riskScore}/100)`,
    54,
    y + 21
  );

  // Weather grid
  y += 58;
  doc.setTextColor(17, 24, 39);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Weather Parameters Summary:', 40, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  const ws = advisory.weatherSummary || {};
  doc.text(
    `Temperature: ${ws.temperature ?? '-'} C   |   Humidity: ${ws.humidity ?? '-'}%   |   Rain Prob: ${ws.rainProbability ?? '-'}%   |   Expected Rain: ${ws.expectedRainfall ?? 0} mm   |   Wind: ${ws.windSpeed ?? '-'} km/h`,
    40,
    y
  );

  // Warning
  y += 30;
  doc.setFont('helvetica', 'bold');
  doc.text('Key Weather Warning & Assessment:', 40, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  const warnLines = doc.splitTextToSize(advisory.warningsEn || advisory.advisoryTextEn || '', pageWidth - 80);
  doc.text(warnLines, 40, y);
  y += warnLines.length * 15 + 16;

  // Recommendations
  doc.setFont('helvetica', 'bold');
  doc.text('Recommended Precautions for Farmers:', 40, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  (advisory.recommendationsEn || []).forEach((rec, i) => {
    const lines = doc.splitTextToSize(`${i + 1}. ${rec}`, pageWidth - 90);
    doc.text(lines, 46, y);
    y += lines.length * 15 + 6;
  });

  // Footer & Disclaimer
  y = Math.max(y + 20, 680);
  doc.setDrawColor(200, 210, 205);
  doc.line(40, y, pageWidth - 40, y);
  y += 18;
  doc.setFontSize(9);
  doc.setTextColor(75, 85, 99);
  const disc = doc.splitTextToSize(
    'Scientific Note: This notice provides weather-based open-air crop drying suitability guidance. It is not a laboratory grain-moisture test. Issued via AnajRakshak Agricultural Intelligence System for Panchayat & Village Display.',
    pageWidth - 80
  );
  doc.text(disc, 40, y);
  y += 36;
  doc.setFont('helvetica', 'bold');
  doc.text(`Issued By: ${advisory.officerName || 'Agricultural Extension Officer'}`, 40, y);

  doc.save(`${advisory.advisoryCode || 'AnajRakshak-Advisory'}.pdf`);
}

export function downloadSummaryTablePDF({ title, subtitle, columns, rows, filename }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(11, 28, 21);
  doc.rect(0, 0, pageWidth, 64, 'F');
  doc.setTextColor(229, 193, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`AnajRakshak — ${title}`, 36, 30);
  doc.setTextColor(220, 232, 224);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${subtitle}  |  Generated: ${new Date().toLocaleDateString()}`, 36, 48);

  let y = 90;
  const colWidth = (pageWidth - 72) / columns.length;

  doc.setFillColor(229, 240, 234);
  doc.rect(36, y - 14, pageWidth - 72, 22, 'F');
  doc.setTextColor(11, 28, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  columns.forEach((col, i) => {
    doc.text(String(col).slice(0, 22), 40 + i * colWidth, y);
  });

  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(31, 41, 55);

  rows.slice(0, 24).forEach((row, idx) => {
    if (y > 540) {
      doc.addPage();
      y = 50;
    }
    if (idx % 2 === 1) {
      doc.setFillColor(246, 249, 247);
      doc.rect(36, y - 11, pageWidth - 72, 18, 'F');
    }
    row.forEach((cell, i) => {
      doc.text(String(cell ?? '').slice(0, 26), 40 + i * colWidth, y);
    });
    y += 18;
  });

  doc.save(filename || 'anajrakshak-report.pdf');
}
