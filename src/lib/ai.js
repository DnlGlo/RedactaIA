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

export async function downloadPdf(text, { topic, type, style, language }) {
    const mod = await import('jspdf');
    const JsPDF = mod.jsPDF || mod.default;
    const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const m = 22;

    doc.setFillColor(84, 104, 255);
    doc.rect(0, 0, W, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(20, 20, 35);
    doc.text('RedactaIA', m, 22);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 140);
    doc.text(`${type} · ${style} · ${language} · ${new Date().toLocaleDateString()}`, m, 29);
    doc.setDrawColor(225, 225, 235);
    doc.line(m, 33, W - m, 33);

    doc.setFontSize(11);
    doc.setTextColor(30, 30, 45);
    const lines = doc.splitTextToSize(text, W - m * 2);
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
        doc.text(`${p} / ${pages} · www.redactaia.site`, W / 2, H - 10, { align: 'center' });
    }
    doc.save(`redactaia_${slugify(topic)}.pdf`);
}
