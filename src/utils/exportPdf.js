import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportPriorityListPdf(priorityList) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFontSize(18);
  doc.setTextColor(30, 77, 140);
  doc.text('JoSAA Priority List', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(92, 107, 130);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })}`, 14, 26);

  const rows = priorityList.map((item, i) => [
    String(i + 1),
    item.type,
    item.institute,
    item.program,
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['#', 'Type', 'Institute', 'Program']],
    body: rows,
    styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
    headStyles: { fillColor: [30, 77, 140], textColor: 255 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 14, halign: 'center' },
      2: { cellWidth: 55 },
      3: { cellWidth: 'auto' },
    },
    margin: { left: 14, right: 14 },
  });

  doc.save('josaa-priority-list.pdf');
}
