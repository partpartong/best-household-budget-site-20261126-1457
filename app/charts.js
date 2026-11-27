// Hearth & Ledger — charts.
//
// Small canvas charts drawn with the 2D context only: a donut for
// spending by category, bars for the six-month trend, and a horizontal
// bar list for the reports page. No library, no network, and each one
// redraws from the figures it is handed, so the pictures always match
// the household's own numbers.

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const box = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(box.width * ratio));
  const h = Math.max(1, Math.round(box.height * ratio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: box.width, height: box.height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.fillStyle = '#c9d2c9';
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
    ctx.fill();
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const span = (s.value / total) * Math.PI * 2;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + span);
    ctx.closePath();
    ctx.fill();
    angle += span;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1f2a1f';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 8);
  ctx.fillStyle = '#5c6b5c';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 14);
}

export function drawTrendBars(canvas, months) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const padL = 46;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxV = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const n = months.length;
  const groupW = plotW / n;
  const barW = Math.min(22, groupW * 0.28);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#5c6b5c';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const v = (maxV / 4) * g;
    const y = padT + plotH - (v / maxV) * plotH;
    ctx.strokeStyle = '#e6ebe6';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v / 1000) + 'k', padL - 6, y);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  months.forEach((m, i) => {
    const cx = padL + groupW * i + groupW / 2;
    const incH = (m.income / maxV) * plotH;
    const spH = (m.spent / maxV) * plotH;
    ctx.fillStyle = '#2f6f4f';
    ctx.fillRect(cx - barW - 2, padT + plotH - incH, barW, incH);
    ctx.fillStyle = '#c96a4a';
    ctx.fillRect(cx + 2, padT + plotH - spH, barW, spH);
    ctx.fillStyle = '#33402f';
    ctx.fillText(m.label, cx, padT + plotH + 8);
  });
}

export function drawCategoryBars(canvas, rows) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const maxV = Math.max(1, ...rows.map((r) => r.value));
  const rowH = 34;
  const labelW = 118;
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const barW = ((width - labelW - 64) * r.value) / maxV;
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, 4, y + 11);
    ctx.fillStyle = r.color;
    ctx.fillRect(labelW, y, Math.max(2, barW), 20);
    ctx.fillStyle = '#33402f';
    ctx.textAlign = 'left';
    ctx.fillText('$' + Math.round(r.value).toLocaleString('en-US'), labelW + Math.max(2, barW) + 8, y + 11);
  });
}
