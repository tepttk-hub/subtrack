/**
 * SubTrack — Zero-Dependency Interactive SVG Charts
 * Renderiza gráfico de rosca (categorias) e gráfico de barras (projeção de 6 meses).
 */
(function (global) {
  function renderCategoryDonut(container, legendEl, breakdown, colors, formatBRL) {
    if (!breakdown.length) {
      container.innerHTML = `<div style="color: var(--text-muted); font-size: 0.85rem; text-align:center;">Sem assinaturas ativas</div>`;
      legendEl.innerHTML = "";
      return;
    }

    const size = 172;
    const strokeWidth = 22;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const total = breakdown.reduce((acc, item) => acc + item.monthly, 0);

    let offset = 0;
    const circles = breakdown.map((item) => {
      const fraction = total > 0 ? item.monthly / total : 0;
      const dash = fraction * circumference;
      const gap = circumference - dash;
      const color = colors[item.category] || "#64748b";
      const circle = `
        <circle
          cx="${size / 2}"
          cy="${size / 2}"
          r="${radius}"
          fill="transparent"
          stroke="${color}"
          stroke-width="${strokeWidth}"
          stroke-dasharray="${dash} ${gap}"
          stroke-dashoffset="${-offset}"
          transform="rotate(-90 ${size / 2} ${size / 2})"
        >
          <title>${item.category}: ${formatBRL(item.monthly)}/mês (${item.percentage.toFixed(0)}%)</title>
        </circle>
      `;
      offset += dash;
      return circle;
    });

    container.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Gráfico de distribuição por categoria">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="transparent" stroke="var(--bg-input)" stroke-width="${strokeWidth}" />
        ${circles.join("")}
        <text x="50%" y="47%" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">TOTAL / MÊS</text>
        <text x="50%" y="60%" text-anchor="middle" fill="var(--text)" font-size="15" font-weight="800">${formatBRL(total)}</text>
      </svg>
    `;

    legendEl.innerHTML = breakdown
      .map((item) => {
        const color = colors[item.category] || "#64748b";
        return `
          <li class="legend-item">
            <span class="legend-left">
              <span class="legend-dot" style="background:${color}"></span>
              <span>${item.category}</span>
            </span>
            <span>
              <span class="legend-value">${formatBRL(item.monthly)}</span>
              <span class="legend-pct">${item.percentage.toFixed(0)}%</span>
            </span>
          </li>
        `;
      })
      .join("");
  }

  function renderProjectionChart(container, months, formatBRL) {
    const maxVal = Math.max(...months.map((m) => m.total), 10);
    const width = 460;
    const height = 185;
    const padTop = 26;
    const padBottom = 28;
    const chartH = height - padTop - padBottom;
    const slotW = width / months.length;
    const barW = Math.min(44, slotW * 0.56);

    const bars = months
      .map((m, i) => {
        const barH = Math.max(4, (m.total / maxVal) * chartH);
        const x = i * slotW + (slotW - barW) / 2;
        const y = padTop + (chartH - barH);
        const isCurrent = i === 0;
        const fill = isCurrent ? "url(#barGradActive)" : "url(#barGrad)";

        return `
          <g>
            <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="7" fill="${fill}">
              <title>${m.label}: ${formatBRL(m.total)}</title>
            </rect>
            <text x="${x + barW / 2}" y="${y - 7}" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="600">
              R$ ${Math.round(m.total)}
            </text>
            <text x="${x + barW / 2}" y="${height - 8}" text-anchor="middle" fill="${isCurrent ? "var(--text)" : "var(--text-muted)"}" font-size="11" font-weight="${isCurrent ? "700" : "500"}">
              ${m.label}
            </text>
          </g>
        `;
      })
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Projeção de gastos dos próximos 6 meses">
        <defs>
          <linearGradient id="barGradActive" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#818cf8" />
            <stop offset="100%" stop-color="#6366f1" />
          </linearGradient>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85" />
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.45" />
          </linearGradient>
        </defs>
        <line x1="10" y1="${padTop + chartH}" x2="${width - 10}" y2="${padTop + chartH}" stroke="var(--border)" stroke-width="1" />
        ${bars}
      </svg>
    `;
  }

  global.SubTrackCharts = {
    renderCategoryDonut,
    renderProjectionChart
  };
})(window);
