/* Quotation as a PDF, for the partner portal and the staff app.
   The PDF maker (pdfmake, with its Roboto font, which has the ₹ sign) is loaded only when someone presses
   "Download quotation", so the pages stay as fast as before. */
(function () {
  const LIB = 'https://cdn.jsdelivr.net/npm/pdfmake@0.3.16/build/';
  const FILES = [
    ['pdfmake.min.js', 'sha384-anj6SamiSsw6vdc+YIetN+6p4izvnuhC9LxwXb7C41yeIR2Rn3i3jJCeZ7yWNwCB'],
    ['vfs_fonts.js', 'sha384-9S7Ilxk6Bury0z1E97Cu5/6L5cbtrw+G107/510IFVp+yr3HL03mhYwvDqMVryit']
  ];
  let loading = null;
  const loadScript = (src, sri) => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.integrity = sri; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Could not load the PDF maker. Check the internet connection and try again.')); };
    document.head.appendChild(s);
  });
  const ready = () => loading || (loading = loadScript(LIB + FILES[0][0], FILES[0][1])
    .then(() => loadScript(LIB + FILES[1][0], FILES[1][1]))
    .catch(e => { loading = null; throw e; }));

  window.pdfMakerReady = ready; // also used by the attendance report (att-report.js)

  const ACC = '#e4581a', MUT = '#6b6762', LINE = '#e3dfda', BAD = '#c0392b';
  const money = v => '₹' + (+v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const qty = v => (+v || 0).toLocaleString('en-IN');
  const day = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const iso = t => { const d = new Date(t || Date.now()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // file names: letters, digits, spaces and . _ - only
  const fileName = (q) => {
    const proj = ((q.project || {}).name || 'request').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'request';
    return `Quotation ${proj} ${iso((q.quote || {}).at)}.pdf`;
  };

  function docFor(q) {
    const qt = q.quote || {}, pj = q.project || {}, lines = qt.lines || [];
    const cell = (text, o = {}) => ({ text, ...o });
    const head = ['#', 'Product', 'Qty', 'Unit price', 'Amount'].map((h, i) => cell(h, { bold: true, color: '#fff', fillColor: ACC, alignment: i >= 2 ? 'right' : 'left' }));
    const rows = lines.map((l, i) => [
      cell(String(i + 1), { color: MUT }),
      { stack: [cell(l.name || l.sku, { bold: true }), cell(l.sku || '', { color: MUT, fontSize: 8.5 })] },
      cell(qty(l.qty), { alignment: 'right' }),
      cell(money(l.cost), { alignment: 'right' }),
      cell(money(l.amount != null ? l.amount : (+l.cost || 0) * (+l.qty || 0)), { alignment: 'right' })
    ]);
    const total = [cell('Total', { colSpan: 4, alignment: 'right', bold: true }), {}, {}, {}, cell(money(qt.total), { alignment: 'right', bold: true })];
    const project = [['Project name', pj.name], ['Customer name', pj.customer], ['Bid no.', pj.bid], ['Tender no.', pj.tender]]
      .map(([k, v]) => [cell(k, { color: MUT }), cell(v || '–', { bold: !!v })]);
    return {
      pageSize: 'A4', pageMargins: [40, 40, 40, 50],
      info: { title: `Quotation ${pj.name || ''}`.trim() },
      defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.2 },
      footer: (cur, all) => ({ text: `Page ${cur} of ${all}`, alignment: 'right', fontSize: 8, color: MUT, margin: [40, 18, 40, 0] }),
      content: [
        { columns: [cell('QUOTATION', { fontSize: 22, bold: true, color: ACC }), cell([cell('Date: ', { color: MUT }), day(qt.at)], { alignment: 'right', margin: [0, 9, 0, 0] })] },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: ACC }], margin: [0, 8, 0, 14] },
        { columns: [
          { width: '*', stack: [cell('Quoted by', { color: MUT, fontSize: 9 }), cell(qt.byName || q.adminName || '', { bold: true, fontSize: 11 })] },
          { width: '*', stack: [cell('Quoted to', { color: MUT, fontSize: 9 }), cell(q.custName || '', { bold: true, fontSize: 11 }), q.company ? cell(q.company) : '', q.phone ? cell(q.phone, { color: MUT }) : ''] }
        ], columnGap: 24, margin: [0, 0, 0, 16] },
        cell('Project details', { bold: true, fontSize: 12, margin: [0, 0, 0, 6] }),
        { table: { widths: [100, '*'], body: project }, layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingTop: () => 2, paddingBottom: () => 2 } },
        cell('Products', { bold: true, fontSize: 12, margin: [0, 16, 0, 6] }),
        { table: { headerRows: 1, dontBreakRows: true, widths: [18, '*', 36, 80, 90], body: [head, ...rows, total] },
          layout: { hLineWidth: (i, n) => (i === 0 || i === 1 || i === n.table.body.length - 1 || i === n.table.body.length) ? 1 : 0.5, vLineWidth: () => 0,
                    hLineColor: () => LINE, paddingTop: () => 6, paddingBottom: () => 6, paddingLeft: () => 6, paddingRight: () => 6 } },
        cell('GST is not included in these prices.', { color: BAD, bold: true, margin: [0, 10, 0, 0] }),
        qt.note ? { text: [cell('Note: ', { bold: true }), qt.note], margin: [0, 10, 0, 0] } : ''
      ]
    };
  }

  /* Download the quotation of a request (it must have one). Resolves when the file is handed to the browser. */
  window.downloadQuotation = async function (q) {
    if (!q || !q.quote) throw new Error('This request has no quotation yet.');
    await ready();
    await window.pdfMake.createPdf(docFor(q)).download(fileName(q));
  };
})();
