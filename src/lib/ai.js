// Client helper: streams text from /api/generate
export async function streamGenerate(params, { onChunk, signal }) {
    const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal,
    });

    if (!res.ok || !res.body) {
        let msg = `Error ${res.status}`;
        let code = null;
        let payload = null;
        try {
            payload = await res.json();
            msg = payload.error || msg;
            code = payload.code || null;
        } catch {
            /* ignore */
        }
        const err = new Error(msg);
        err.code = code;
        err.status = res.status;
        err.payload = payload;
        throw err;
    }

    const recordedByServer = res.headers.get('X-RedactaIA-Recorded') === '1';
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = '';
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        // Strip any stray markdown symbols the model might still emit
        full += chunk;
        onChunk?.(full.replace(/[*#_]{1,3}/g, ''));
    }
    return {
        text: full.replace(/[*#_]{1,3}/g, '').trim(),
        recordedByServer,
    };
}

export const slugify = (s) =>
    (s || 'texto')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 30) || 'texto';

export function downloadTxt(text, topic) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `redactaia_${slugify(topic)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function wrapCanvasLine(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const out = [];
    for (const para of paragraphs) {
        if (!para.trim()) {
            out.push('');
            continue;
        }
        // Support both space-separated scripts (Latin, Cyrillic, Arabic) and CJK (Chinese/Japanese)
        const hasSpaces = /\s/.test(para);
        const tokens = hasSpaces ? para.split(/(\s+)/) : Array.from(para);
        let line = '';
        for (const tok of tokens) {
            const test = line + tok;
            if (ctx.measureText(test).width > maxWidth && line.trim()) {
                out.push(line.trimEnd());
                line = tok.trimStart();
            } else {
                line = test;
            }
        }
        if (line.trim()) out.push(line.trimEnd());
    }
    return out;
}

export async function downloadPdf(text, { topic, type, style, language }) {
    const mod = await import('jspdf');
    const JsPDF = mod.jsPDF || mod.default;
    const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();

    // Detect non-Latin-1 characters (Cyrillic/Russian, Chinese, Japanese, Arabic, etc.)
    const needsUnicodeCanvas = /[^\u0000-\u00FF]/.test(text);

    if (needsUnicodeCanvas && typeof document !== 'undefined') {
        const isRtl = /[\u0600-\u06FF]/.test(text);
        const scale = 2;
        const pageW = 794 * scale; // A4 @ 96dpi * 2
        const pageH = 1123 * scale;
        const padX = 76 * scale;
        const contentW = pageW - padX * 2;
        const lineH = 27 * scale;

        const measureCanvas = document.createElement('canvas');
        const mCtx = measureCanvas.getContext('2d');
        mCtx.font = `${15 * scale}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
        const allLines = wrapCanvasLine(mCtx, text, contentW);

        const firstPageStart = 175 * scale;
        const nextPageStart = 88 * scale;
        const bottomLimit = pageH - 84 * scale;

        const pagesLines = [];
        let cursor = 0;
        while (cursor < allLines.length || pagesLines.length === 0) {
            const startY = pagesLines.length === 0 ? firstPageStart : nextPageStart;
            const maxLines = Math.max(1, Math.floor((bottomLimit - startY) / lineH));
            pagesLines.push(allLines.slice(cursor, cursor + maxLines));
            cursor += maxLines;
        }

        pagesLines.forEach((lines, pageIdx) => {
            if (pageIdx > 0) doc.addPage();
            const canvas = document.createElement('canvas');
            canvas.width = pageW;
            canvas.height = pageH;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, pageW, pageH);

            if (pageIdx === 0) {
                ctx.fillStyle = '#5468FF';
                ctx.fillRect(0, 0, pageW, 10 * scale);
                ctx.fillStyle = '#141423';
                ctx.font = `700 ${28 * scale}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
                ctx.textAlign = 'left';
                ctx.fillText('RedactaIA', padX, 78 * scale);

                ctx.fillStyle = '#78788C';
                ctx.font = `400 ${12 * scale}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
                ctx.fillText(`${language} · ${type} · ${style} · ${new Date().toLocaleDateString()}`, padX, 106 * scale);

                ctx.fillStyle = '#E1E1EB';
                ctx.fillRect(padX, 124 * scale, contentW, 2 * scale);
            }

            ctx.fillStyle = '#1E1E2D';
            ctx.font = `400 ${15 * scale}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
            ctx.direction = isRtl ? 'rtl' : 'ltr';
            ctx.textAlign = isRtl ? 'right' : 'left';
            const textX = isRtl ? pageW - padX : padX;

            let y = pageIdx === 0 ? firstPageStart : nextPageStart;
            for (const line of lines) {
                if (line) ctx.fillText(line, textX, y, contentW);
                y += lineH;
            }

            ctx.direction = 'ltr';
            ctx.fillStyle = '#9696A5';
            ctx.font = `400 ${11 * scale}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(`${pageIdx + 1} / ${pagesLines.length} · redactaia.site`, pageW / 2, pageH - 34 * scale);

            doc.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, W, H);
        });

        doc.save(`redactaia_${slugify(topic)}.pdf`);
        return;
    }

    const m = 22;
    const safeText = String(text || '')
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[—–]/g, '-')
        .replace(/…/g, '...');

    doc.setFillColor(84, 104, 255);
    doc.rect(0, 0, W, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(20, 20, 35);
    doc.text('RedactaIA', m, 22);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 140);
    doc.text(`${language} · ${type} · ${style} · ${new Date().toLocaleDateString()}`, m, 29);
    doc.setDrawColor(225, 225, 235);
    doc.line(m, 33, W - m, 33);

    doc.setFontSize(11);
    doc.setTextColor(30, 30, 45);
    const lines = doc.splitTextToSize(safeText, W - m * 2 - 4);
    let y = 43;
    for (const line of lines) {
        if (y > H - m) {
            doc.addPage();
            y = m + 4;
        }
        doc.text(line, m, y);
        y += 6.4;
    }
    const pages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
        doc.setPage(p);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 165);
        doc.text(`${p} / ${pages} · redactaia.site`, W / 2, H - 10, { align: 'center' });
    }
    doc.save(`redactaia_${slugify(topic)}.pdf`);
}

function escapeXml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[i] = c >>> 0;
    }
    return t;
})();

function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const { name, content } of entries) {
        const nameBytes = encoder.encode(name);
        const dataBytes = encoder.encode(content);
        const crc = crc32(dataBytes);
        const size = dataBytes.length;

        const localHeader = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(localHeader.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
        lv.setUint16(8, 0, true); // Store (no compression)
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);

        localParts.push(localHeader, dataBytes);

        const centralHeader = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(centralHeader.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        centralHeader.set(nameBytes, 46);
        centralParts.push(centralHeader);

        offset += localHeader.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
}

export function downloadDocx(text, { topic, type, style, language }) {
    const metaLine = `${language} · ${type} · ${style} · ${new Date().toLocaleDateString()}`;
    const paragraphs = String(text || '')
        .split(/\r?\n/)
        .map((line) => {
            const cleanLine = line.trim();
            if (!cleanLine) return '<w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>';
            return `<w:p><w:pPr><w:spacing w:after="160" w:line="312" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="23"/><w:color w:val="1E1E2D"/></w:rPr><w:t xml:space="preserve">${escapeXml(cleanLine)}</w:t></w:r></w:p>`;
        })
        .join('');

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:pPr><w:spacing w:after="60"/></w:pPr>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="36"/><w:color w:val="141423"/></w:rPr>
        <w:t>RedactaIA</w:t>
      </w:r>
    </w:p>
    <w:p>
      <w:pPr>
        <w:pBdr><w:bottom w:val="single" w:sz="6" w:space="8" w:color="E1E1EB"/></w:pBdr>
        <w:spacing w:after="240"/>
      </w:pPr>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="18"/><w:color w:val="78788C"/></w:rPr>
        <w:t xml:space="preserve">${escapeXml(metaLine)}</w:t>
      </w:r>
    </w:p>
    ${paragraphs}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;

    const blob = buildZip([
        { name: '[Content_Types].xml', content: contentTypesXml },
        { name: '_rels/.rels', content: relsXml },
        { name: 'word/_rels/document.xml.rels', content: docRelsXml },
        { name: 'word/document.xml', content: documentXml },
    ]);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `redactaia_${slugify(topic)}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
