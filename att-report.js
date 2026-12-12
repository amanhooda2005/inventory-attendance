/* Monthly attendance report as a PDF or an Excel file, for one person or all staff (staff app, admins).
   The staff app builds the report data (monthData in index.html) and loads the Excel maker; the PDF maker
   comes from quote-pdf.js and is loaded only when someone presses a PDF button. */
(function () {
  const ACC = '#e4581a', MUT = '#6b6762', LINE = '#e3dfda', BAD = '#c0392b', OK = '#2a7d4f', INK = '#1f1f1f';
  // file and sheet names: letters, digits, spaces and . _ - only
  const clean = s => String(s || '').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const base = rep => clean(`Attendance ${rep.all ? 'All staff' : rep.people[0].name} ${rep.label}`).slice(0, 90) || 'Attendance';
  const h2 = h => Math.round(h * 100) / 100;
  const hTxt = h => h == null ? '' : h2(h).toFixed(2);
  const stamp = () => new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const dayName = r => r.open ? `${r.dow} (open day)` : r.dow;

  window.attendanceFileName = (rep, ext) => `${base(rep)}.${ext}`;

  /* ---------- PDF ---------- */
  const cell = (text, o = {}) => ({ text, ...o });
  const head = labels => labels.map((h, i) => cell(h, { bold: true, color: '#fff', fillColor: ACC, alignment: i ? 'right' : 'left' }));
  const lines = { hLineWidth: (i, n) => (i <= 1 || i === n.table.body.length) ? 1 : 0.5, vLineWidth: () => 0, hLineColor: () => LINE,
                  paddingTop: () => 5, paddingBottom: () => 5, paddingLeft: () => 6, paddingRight: () => 6 };
  const statusColor = s => s === 'Absent' ? BAD : s === 'Off' || s === 'Not checked in yet' ? MUT : s === 'Worked on off day' ? OK : INK;

  function personBlock(p, rep, first) {
    const stat = (k, v, color) => ({ stack: [cell(k, { color: MUT, fontSize: 8.5 }), cell(String(v), { bold: true, fontSize: 14, color: color || INK })] });
    const stats = [stat('Working days', p.working), stat('Present', p.present), stat('Absent', p.absent, p.absent ? BAD : INK),
                   stat('Off days worked', p.offWorked), stat('Hours worked', h2(p.hrs).toFixed(1) + ' h')];
    const body = [
      ['Date', 'Day', 'Status', 'Check-in', 'Check-out', 'Hours'].map((h, i) => cell(h, { bold: true, color: '#fff', fillColor: ACC, alignment: i === 5 ? 'right' : 'left' })),
      ...p.days.map(r => [cell(r.date), cell(dayName(r), { color: r.open ? ACC : INK }), cell(r.status, { color: statusColor(r.status), bold: r.status === 'Absent' }),
                          cell(r.in || '–'), cell(r.out || '–'), cell(hTxt(r.hrs) || '–', { alignment: 'right' })])
    ];
    return [
      cell(p.name, { fontSize: 15, bold: true, margin: [0, 0, 0, 8], pageBreak: first ? undefined : 'before' }),
      { columns: stats, columnGap: 10, margin: [0, 0, 0, 12] },
      { table: { headerRows: 1, dontBreakRows: true, widths: [70, 78, '*', 62, 62, 40], body }, layout: lines },
      p.noOut ? cell(`${p.noOut} day${p.noOut === 1 ? '' : 's'} without check-out ${p.noOut === 1 ? 'is' : 'are'} not counted in hours worked.`, { color: MUT, fontSize: 8.5, margin: [0, 6, 0, 0] }) : ''
    ];
  }

  function docFor(rep) {
    const content = [
      { columns: [cell('ATTENDANCE REPORT', { fontSize: 20, bold: true, color: ACC }),
                  cell(rep.label + (rep.so ? ' (so far)' : ''), { alignment: 'right', bold: true, fontSize: 12, margin: [0, 6, 0, 0] })] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: ACC }], margin: [0, 8, 0, 6] },
      cell(`${rep.working} working day${rep.working === 1 ? '' : 's'}. Saturdays and Sundays are off unless made open days.${rep.so ? ' Up to today; today isn\'t counted as absent until it\'s over.' : ''}`,
           { color: MUT, fontSize: 9, margin: [0, 0, 0, 14] })
    ];
    if (rep.all) {
      content.push(cell('Summary', { bold: true, fontSize: 13, margin: [0, 0, 0, 6] }));
      content.push({ table: { headerRows: 1, dontBreakRows: true, widths: ['*', 62, 50, 50, 62, 66],
        body: [head(['Person', 'Working days', 'Present', 'Absent', 'Off days worked', 'Hours worked']),
               ...rep.people.map(p => [cell(p.name, { bold: true }), cell(String(p.working), { alignment: 'right' }), cell(String(p.present), { alignment: 'right' }),
                                        cell(String(p.absent), { alignment: 'right', color: p.absent ? BAD : INK, bold: !!p.absent }), cell(String(p.offWorked), { alignment: 'right' }),
                                        cell(h2(p.hrs).toFixed(1) + ' h', { alignment: 'right' })])] }, layout: lines });
    }
    rep.people.forEach((p, i) => content.push(...personBlock(p, rep, !rep.all && i === 0)));
    return {
      pageSize: 'A4', pageMargins: [40, 40, 40, 50],
      info: { title: base(rep) },
      defaultStyle: { font: 'Roboto', fontSize: 9.5, lineHeight: 1.15 },
      footer: (cur, all) => ({ columns: [cell(`Made on ${stamp()}`), cell(`Page ${cur} of ${all}`, { alignment: 'right' })], fontSize: 8, color: MUT, margin: [40, 18, 40, 0] }),
      content
    };
  }

  window.downloadAttendancePdf = async function (rep) {
    await window.pdfMakerReady();
    await window.pdfMake.createPdf(docFor(rep)).download(window.attendanceFileName(rep, 'pdf'));
  };

  /* ---------- Excel (SheetJS, loaded by the staff app) ---------- */
  function sheetName(name, used) {
    let n = clean(name).replace(/[[\]:*?/\\]/g, ' ').slice(0, 31).trim() || 'Sheet', k = 2;
    while (used.has(n.toLowerCase())) { const sfx = ' ' + k++; n = n.slice(0, 31 - sfx.length).trim() + sfx; }
    used.add(n.toLowerCase()); return n;
  }
  function personSheet(p, rep) {
    const rows = [
      [p.name], [rep.label + (rep.so ? ' (so far)' : '')], [],
      ['Working days', p.working], ['Present', p.present], ['Absent', p.absent], ['Off days worked', p.offWorked], ['Hours worked', h2(p.hrs)],
      ['Days without check-out (not in hours)', p.noOut], [],
      ['Date', 'Day', 'Status', 'Check-in', 'Check-out', 'Hours'],
      ...p.days.map(r => [r.date, dayName(r), r.status, r.in, r.out, r.hrs == null ? '' : h2(r.hrs)])
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 20 }, { wch: 11 }, { wch: 11 }, { wch: 8 }];
    return ws;
  }
  window.downloadAttendanceXlsx = function (rep) {
    if (!window.XLSX) throw new Error('Could not load the Excel maker. Check the internet connection and try again.');
    const wb = XLSX.utils.book_new(), used = new Set();
    if (rep.all) {
      const rows = [
        ['Attendance report', rep.label + (rep.so ? ' (so far)' : '')], [`Saturdays and Sundays are off unless made open days.${rep.so ? ' Up to today; today isn\'t counted as absent until it\'s over.' : ''}`], [],
        ['Person', 'Working days', 'Present', 'Absent', 'Off days worked', 'Hours worked', 'Days without check-out (not in hours)'],
        ...rep.people.map(p => [p.name, p.working, p.present, p.absent, p.offWorked, h2(p.hrs), p.noOut])
      ];
      const ws = XLSX.utils.aoa_to_sheet(rows);
      ws['!cols'] = [{ wch: 22 }, { wch: 13 }, { wch: 9 }, { wch: 9 }, { wch: 15 }, { wch: 13 }, { wch: 34 }];
      XLSX.utils.book_append_sheet(wb, ws, sheetName('Summary', used));
    }
    rep.people.forEach(p => XLSX.utils.book_append_sheet(wb, personSheet(p, rep), sheetName(p.name, used)));
    XLSX.writeFile(wb, window.attendanceFileName(rep, 'xlsx'));
  };
})();
