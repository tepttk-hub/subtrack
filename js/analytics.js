/**
 * SubTrack — Analytics & Billing Calculations
 * Normalização de ciclos, projeção de 6 meses, contagem regressiva e totais por categoria.
 */
(function (global) {
  const CYCLE_LABELS = {
    monthly: "Mensal",
    quarterly: "Trimestral",
    yearly: "Anual",
    weekly: "Semanal"
  };

  function toMonthlyCost(price, cycle) {
    const value = Number(price) || 0;
    switch (cycle) {
      case "yearly":
        return value / 12;
      case "quarterly":
        return value / 3;
      case "weekly":
        return (value * 52) / 12;
      case "monthly":
      default:
        return value;
    }
  }

  function daysUntil(dateStr) {
    if (!dateStr) return 9999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = dateStr.split("-").map(Number);
    const target = new Date(y, (m || 1) - 1, d || 1);
    const diffMs = target.getTime() - today.getTime();
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  }

  function formatBRL(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(Number(value) || 0);
  }

  function formatDateBR(dateStr) {
    if (!dateStr) return "—";
    const [y, m, d] = dateStr.split("-");
    if (!y || !m || !d) return dateStr;
    return `${d}/${m}/${y}`;
  }

  function computeSummary(subscriptions, budgetLimit) {
    const active = subscriptions.filter((s) => s.status === "active");
    const monthlyTotal = active.reduce((sum, s) => sum + toMonthlyCost(s.price, s.cycle), 0);
    const yearlyTotal = monthlyTotal * 12;
    const dailyTotal = monthlyTotal / 30;

    const upcomingSorted = [...active].sort((a, b) => daysUntil(a.nextDate) - daysUntil(b.nextDate));
    const nextRenewal = upcomingSorted[0] || null;

    const budgetPct = budgetLimit > 0 ? (monthlyTotal / budgetLimit) * 100 : 0;

    return {
      activeCount: active.length,
      pausedCount: subscriptions.length - active.length,
      monthlyTotal,
      yearlyTotal,
      dailyTotal,
      nextRenewal,
      budgetPct
    };
  }

  function computeCategoryBreakdown(subscriptions) {
    const active = subscriptions.filter((s) => s.status === "active");
    const map = new Map();
    let total = 0;

    active.forEach((s) => {
      const m = toMonthlyCost(s.price, s.cycle);
      total += m;
      map.set(s.category, (map.get(s.category) || 0) + m);
    });

    return Array.from(map.entries())
      .map(([category, monthly]) => ({
        category,
        monthly,
        percentage: total > 0 ? (monthly / total) * 100 : 0
      }))
      .sort((a, b) => b.monthly - a.monthly);
  }

  function computeSixMonthProjection(subscriptions) {
    const active = subscriptions.filter((s) => s.status === "active");
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const now = new Date();
    const months = [];

    for (let i = 0; i < 6; i++) {
      const ref = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const year = ref.getFullYear();
      const month = ref.getMonth();
      let total = 0;

      active.forEach((s) => {
        const price = Number(s.price) || 0;
        if (s.cycle === "monthly") {
          total += price;
        } else if (s.cycle === "weekly") {
          total += price * 4.33;
        } else if (s.cycle === "quarterly" && s.nextDate) {
          const [sy, sm] = s.nextDate.split("-").map(Number);
          const diffMonths = (year - sy) * 12 + (month - (sm - 1));
          if (diffMonths >= 0 && diffMonths % 3 === 0) {
            total += price;
          }
        } else if (s.cycle === "yearly" && s.nextDate) {
          const [sy, sm] = s.nextDate.split("-").map(Number);
          if (month === sm - 1 && year >= sy) {
            total += price;
          }
        }
      });

      months.push({
        label: `${monthNames[month]}/${String(year).slice(-2)}`,
        total
      });
    }

    return months;
  }

  global.SubTrackAnalytics = {
    CYCLE_LABELS,
    toMonthlyCost,
    daysUntil,
    formatBRL,
    formatDateBR,
    computeSummary,
    computeCategoryBreakdown,
    computeSixMonthProjection
  };
})(window);
