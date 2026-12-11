/**
 * SubTrack — Main UI Controller
 */
(function () {
  const Store = window.SubTrackStore;
  const Analytics = window.SubTrackAnalytics;
  const Charts = window.SubTrackCharts;

  let state = Store.loadState();

  // DOM References
  const el = {
    kpiMonthly: document.getElementById("kpi-monthly"),
    kpiActiveCount: document.getElementById("kpi-active-count"),
    kpiYearly: document.getElementById("kpi-yearly"),
    kpiDaily: document.getElementById("kpi-daily"),
    kpiNextName: document.getElementById("kpi-next-name"),
    kpiNextDetail: document.getElementById("kpi-next-detail"),
    kpiNextBadge: document.getElementById("kpi-next-badge"),
    kpiBudgetStatus: document.getElementById("kpi-budget-status"),
    kpiBudgetDetail: document.getElementById("kpi-budget-detail"),
    budgetProgressBar: document.getElementById("budget-progress-bar"),
    categoryDonut: document.getElementById("category-donut"),
    categoryLegend: document.getElementById("category-legend"),
    projectionChart: document.getElementById("projection-chart"),
    listCount: document.getElementById("list-count"),
    subList: document.getElementById("subscriptions-list"),
    emptyState: document.getElementById("empty-state"),
    filterSearch: document.getElementById("filter-search"),
    filterCategory: document.getElementById("filter-category"),
    filterStatus: document.getElementById("filter-status"),
    filterSort: document.getElementById("filter-sort"),
    themeIcon: document.getElementById("theme-icon"),
    modalSub: document.getElementById("modal-sub"),
    modalSubTitle: document.getElementById("modal-sub-title"),
    quickPresetsWrapper: document.getElementById("quick-presets-wrapper"),
    quickPresets: document.getElementById("quick-presets"),
    formSub: document.getElementById("form-sub"),
    subId: document.getElementById("sub-id"),
    subName: document.getElementById("sub-name"),
    subCategory: document.getElementById("sub-category"),
    subPrice: document.getElementById("sub-price"),
    subCycle: document.getElementById("sub-cycle"),
    subNextDate: document.getElementById("sub-next-date"),
    subStatus: document.getElementById("sub-status"),
    subNotes: document.getElementById("sub-notes"),
    modalBudget: document.getElementById("modal-budget"),
    formBudget: document.getElementById("form-budget"),
    budgetLimit: document.getElementById("budget-limit"),
    toastContainer: document.getElementById("toast-container")
  };

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    el.themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getFilteredSubscriptions() {
    const query = el.filterSearch.value.trim().toLowerCase();
    const cat = el.filterCategory.value;
    const status = el.filterStatus.value;
    const sort = el.filterSort.value;

    const filtered = state.subscriptions.filter((s) => {
      if (cat !== "all" && s.category !== cat) return false;
      if (status !== "all" && s.status !== status) return false;
      if (query) {
        const hay = `${s.name} ${s.category} ${s.notes || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sort === "priceDesc") {
        return Analytics.toMonthlyCost(b.price, b.cycle) - Analytics.toMonthlyCost(a.price, a.cycle);
      }
      if (sort === "priceAsc") {
        return Analytics.toMonthlyCost(a.price, a.cycle) - Analytics.toMonthlyCost(b.price, b.cycle);
      }
      if (sort === "nameAsc") {
        return a.name.localeCompare(b.name, "pt-BR");
      }
      return Analytics.daysUntil(a.nextDate) - Analytics.daysUntil(b.nextDate);
    });

    return filtered;
  }

  function renderKPIs() {
    const summary = Analytics.computeSummary(state.subscriptions, state.budgetLimit);

    el.kpiMonthly.textContent = Analytics.formatBRL(summary.monthlyTotal);
    el.kpiActiveCount.textContent = `${summary.activeCount} ativa${summary.activeCount === 1 ? "" : "s"} · ${summary.pausedCount} pausada${summary.pausedCount === 1 ? "" : "s"}`;

    el.kpiYearly.textContent = Analytics.formatBRL(summary.yearlyTotal);
    el.kpiDaily.textContent = `~ ${Analytics.formatBRL(summary.dailyTotal)} por dia`;

    if (summary.nextRenewal) {
      const d = Analytics.daysUntil(summary.nextRenewal.nextDate);
      el.kpiNextName.textContent = summary.nextRenewal.name;
      el.kpiNextDetail.textContent = `${Analytics.formatBRL(summary.nextRenewal.price)} em ${Analytics.formatDateBR(summary.nextRenewal.nextDate)}`;
      if (d < 0) {
        el.kpiNextBadge.textContent = "Vencida";
        el.kpiNextBadge.className = "kpi-badge badge-rose";
      } else if (d === 0) {
        el.kpiNextBadge.textContent = "Hoje";
        el.kpiNextBadge.className = "kpi-badge badge-rose";
      } else if (d <= 5) {
        el.kpiNextBadge.textContent = `Em ${d}d`;
        el.kpiNextBadge.className = "kpi-badge badge-amber";
      } else {
        el.kpiNextBadge.textContent = `Em ${d}d`;
        el.kpiNextBadge.className = "kpi-badge badge-emerald";
      }
    } else {
      el.kpiNextName.textContent = "—";
      el.kpiNextDetail.textContent = "Nenhuma cobrança ativa";
      el.kpiNextBadge.textContent = "Livre";
      el.kpiNextBadge.className = "kpi-badge badge-emerald";
    }

    const pct = Math.round(summary.budgetPct);
    el.kpiBudgetStatus.textContent = `${pct}% usado`;
    el.kpiBudgetDetail.textContent = `Limite: ${Analytics.formatBRL(state.budgetLimit)} / mês`;
    el.budgetProgressBar.style.width = `${Math.min(100, pct)}%`;
    el.budgetProgressBar.className =
      "progress-fill" + (pct >= 100 ? " danger" : pct >= 80 ? " warning" : "");
  }

  function renderCharts() {
    const breakdown = Analytics.computeCategoryBreakdown(state.subscriptions);
    Charts.renderCategoryDonut(
      el.categoryDonut,
      el.categoryLegend,
      breakdown,
      Store.CATEGORY_COLORS,
      Analytics.formatBRL
    );

    const projection = Analytics.computeSixMonthProjection(state.subscriptions);
    Charts.renderProjectionChart(el.projectionChart, projection, Analytics.formatBRL);
  }

  function renderList() {
    const items = getFilteredSubscriptions();
    el.listCount.textContent = items.length;

    if (!items.length) {
      el.subList.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");

    el.subList.innerHTML = items
      .map((s) => {
        const color = Store.CATEGORY_COLORS[s.category] || "#64748b";
        const initials = (s.name || "?").slice(0, 2).toUpperCase();
        const days = Analytics.daysUntil(s.nextDate);
        const monthly = Analytics.toMonthlyCost(s.price, s.cycle);
        const cycleLabel = Analytics.CYCLE_LABELS[s.cycle] || "Mensal";

        let countdownText = `Em ${days} dias`;
        let countdownClass = "";
        if (s.status === "paused") {
          countdownText = "Pausada";
        } else if (days < 0) {
          countdownText = `Venceu há ${Math.abs(days)}d`;
          countdownClass = "overdue";
        } else if (days === 0) {
          countdownText = "Vence hoje!";
          countdownClass = "overdue";
        } else if (days === 1) {
          countdownText = "Vence amanhã";
          countdownClass = "urgent";
        } else if (days <= 5) {
          countdownClass = "urgent";
        }

        return `
          <div class="sub-row ${s.status === "paused" ? "paused" : ""}" data-id="${escapeHTML(s.id)}">
            <div class="sub-main">
              <div class="sub-avatar" style="background:${color}">${escapeHTML(initials)}</div>
              <div class="sub-info">
                <div class="sub-name">${escapeHTML(s.name)}</div>
                <div class="sub-notes">${escapeHTML(s.notes || "Sem observações")}</div>
              </div>
            </div>

            <div>
              <span class="sub-category-pill">
                <span class="legend-dot" style="background:${color}"></span>
                ${escapeHTML(s.category)}
              </span>
            </div>

            <div class="sub-renewal">
              <div class="sub-renewal-date">${Analytics.formatDateBR(s.nextDate)}</div>
              <div class="sub-renewal-countdown ${countdownClass}">${countdownText}</div>
            </div>

            <div class="sub-price-col">
              <div class="sub-price">${Analytics.formatBRL(s.price)}</div>
              <div class="sub-cycle">${cycleLabel}${s.cycle !== "monthly" ? ` · ${Analytics.formatBRL(monthly)}/mês` : ""}</div>
            </div>

            <div class="sub-actions">
              <button class="action-btn" data-action="toggle" title="Pausar ou reativar">
                ${s.status === "active" ? "Pausar" : "Ativar"}
              </button>
              <button class="action-btn" data-action="edit" title="Editar">Editar</button>
              <button class="action-btn danger" data-action="delete" title="Excluir">Excluir</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAll() {
    applyTheme(state.theme);
    renderKPIs();
    renderCharts();
    renderList();
  }

  function openSubModal(sub = null) {
    if (sub) {
      el.modalSubTitle.textContent = "Editar Assinatura";
      el.quickPresetsWrapper.classList.add("hidden");
      el.subId.value = sub.id;
      el.subName.value = sub.name;
      el.subCategory.value = sub.category;
      el.subPrice.value = sub.price;
      el.subCycle.value = sub.cycle;
      el.subNextDate.value = sub.nextDate;
      el.subStatus.value = sub.status;
      el.subNotes.value = sub.notes || "";
    } else {
      el.modalSubTitle.textContent = "Nova Assinatura";
      el.quickPresetsWrapper.classList.remove("hidden");
      el.formSub.reset();
      el.subId.value = "";
      el.subNextDate.value = Store.offsetDate(30);
      el.subStatus.value = "active";
    }
    el.modalSub.classList.remove("hidden");
    el.subName.focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");
  }

  function renderPresets() {
    el.quickPresets.innerHTML = Store.PRESETS.map(
      (p, idx) => `<button type="button" class="preset-chip" data-preset="${idx}">${escapeHTML(p.name)}</button>`
    ).join("");
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Event Listeners
  function bindEvents() {
    document.getElementById("btn-add-sub").addEventListener("click", () => openSubModal());
    document.getElementById("btn-empty-add").addEventListener("click", () => openSubModal());

    document.getElementById("btn-theme").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      Store.saveState(state);
      applyTheme(state.theme);
    });

    document.getElementById("btn-edit-budget").addEventListener("click", () => {
      el.budgetLimit.value = state.budgetLimit;
      el.modalBudget.classList.remove("hidden");
      el.budgetLimit.focus();
    });

    document.getElementById("btn-export-csv").addEventListener("click", () => {
      const csv = Store.exportToCSV(state.subscriptions);
      downloadFile(csv, "subtrack-assinaturas.csv", "text/csv;charset=utf-8;");
      showToast("CSV exportado com sucesso!", "success");
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      downloadFile(JSON.stringify(state, null, 2), "subtrack-backup.json", "application/json");
      showToast("Backup JSON salvo!", "success");
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.subscriptions)) {
            throw new Error("Formato inválido");
          }
          state = {
            budgetLimit: Number(parsed.budgetLimit) || 250,
            theme: parsed.theme === "light" ? "light" : state.theme,
            subscriptions: parsed.subscriptions
          };
          Store.saveState(state);
          renderAll();
          showToast("Backup importado com sucesso!", "success");
        } catch (_err) {
          showToast("Arquivo JSON inválido.", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    const resetDemo = () => {
      state = Store.createDemoState();
      Store.saveState(state);
      el.filterSearch.value = "";
      el.filterCategory.value = "all";
      el.filterStatus.value = "all";
      renderAll();
      showToast("Dados de exemplo carregados!", "success");
    };

    document.getElementById("btn-load-demo").addEventListener("click", resetDemo);
    document.getElementById("btn-reset-demo").addEventListener("click", resetDemo);

    // Quick Presets
    el.quickPresets.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-preset]");
      if (!btn) return;
      const preset = Store.PRESETS[Number(btn.dataset.preset)];
      if (!preset) return;
      el.subName.value = preset.name;
      el.subCategory.value = preset.category;
      el.subPrice.value = preset.price;
      el.subCycle.value = preset.cycle;
      el.subNotes.value = preset.notes;
    });

    // Save Subscription Form
    el.formSub.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = el.subId.value;
      const payload = {
        id: id || Store.generateId(),
        name: el.subName.value.trim(),
        category: el.subCategory.value,
        price: parseFloat(el.subPrice.value),
        cycle: el.subCycle.value,
        nextDate: el.subNextDate.value,
        status: el.subStatus.value,
        notes: el.subNotes.value.trim()
      };

      if (!payload.name || isNaN(payload.price) || payload.price <= 0) {
        showToast("Preencha o nome e um valor válido.", "error");
        return;
      }

      if (id) {
        state.subscriptions = state.subscriptions.map((s) => (s.id === id ? payload : s));
        showToast("Assinatura atualizada!", "success");
      } else {
        state.subscriptions.unshift(payload);
        showToast("Assinatura adicionada!", "success");
      }

      Store.saveState(state);
      closeModal("modal-sub");
      renderAll();
    });

    // Save Budget Form
    el.formBudget.addEventListener("submit", (e) => {
      e.preventDefault();
      const limit = parseFloat(el.budgetLimit.value);
      if (isNaN(limit) || limit <= 0) return;
      state.budgetLimit = limit;
      Store.saveState(state);
      closeModal("modal-budget");
      renderAll();
      showToast("Meta mensal atualizada!", "success");
    });

    // List Row Actions (Event Delegation)
    el.subList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const row = btn.closest(".sub-row");
      const id = row?.dataset.id;
      const sub = state.subscriptions.find((s) => s.id === id);
      if (!sub) return;

      const action = btn.dataset.action;
      if (action === "toggle") {
        sub.status = sub.status === "active" ? "paused" : "active";
        Store.saveState(state);
        renderAll();
        showToast(sub.status === "active" ? `${sub.name} reativada.` : `${sub.name} pausada.`);
      } else if (action === "edit") {
        openSubModal(sub);
      } else if (action === "delete") {
        state.subscriptions = state.subscriptions.filter((s) => s.id !== id);
        Store.saveState(state);
        renderAll();
        showToast(`${sub.name} removida.`, "error");
      }
    });

    // Filters
    [el.filterSearch, el.filterCategory, el.filterStatus, el.filterSort].forEach((input) => {
      input.addEventListener("input", renderList);
      input.addEventListener("change", renderList);
    });

    // Modal close handlers
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    [el.modalSub, el.modalBudget].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("modal-sub");
        closeModal("modal-budget");
      }
    });
  }

  // Init
  renderPresets();
  bindEvents();
  renderAll();
})();
