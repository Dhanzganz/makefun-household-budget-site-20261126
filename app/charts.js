// Dapur & Dompet — charts. One job: turn numbers into hand-rolled SVG (no library).

// Donut: one arc per category, drawn as stroked circle segments.
export function donutChart(slices, size = 190) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return '<p class="muted">Belum ada pengeluaran bulan ini.</p>';
  const r = 78;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0.25 * circ; // start at the top
  const arcs = slices
    .filter((x) => x.value > 0)
    .map((x) => {
      const frac = x.value / total;
      const len = frac * circ;
      const dash = Math.max(len - 2, 1);
      const el = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + x.color +
        '" stroke-width="26" stroke-dasharray="' + dash.toFixed(1) + ' ' + (circ - dash).toFixed(1) +
        '" stroke-dashoffset="' + (-offset).toFixed(1) + '" />';
      offset += len;
      return el;
    })
    .join('');
  const hole = '<circle cx="' + cx + '" cy="' + cy + '" r="58" fill="#fffdf8" />' +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" fill="#5c6656">Total belanja</text>' +
    '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#22301f">' +
    shortLabel(total) + '</text>';
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size +
    '" role="img" aria-label="Donat pembagian belanja per kategori">' + arcs + hole + '</svg>';
}

function shortLabel(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  return 'Rp ' + Math.round(n / 1000).toLocaleString('id-ID') + ' rb';
}

// Bars: one column per week, tallest bar fills the chart.
export function barChart(values, labels) {
  const max = Math.max.apply(null, values.concat([1]));
  const cols = values
    .map((v, i) => {
      const h = Math.max(Math.round((v / max) * 120), 4);
      const hot = i === values.indexOf(max);
      return '<div class="bar-col"><span class="val num">' + shortLabel(v) +
        '</span><div class="bar' + (hot ? ' hot' : '') + '" style="height:' + h + 'px"></div>' +
        '<span class="cap">' + labels[i] + '</span></div>';
    })
    .join('');
  return '<div class="bars" role="img" aria-label="Grafik batang belanja mingguan">' + cols + '</div>';
}
