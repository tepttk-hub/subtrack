/**
 * SubTrack — Store & Persistence Layer
 * Gerencia estado da aplicação, LocalStorage, presets rápidos e importação/exportação.
 */
(function (global) {
  const STORAGE_KEY = "subtrack_state_v1";

  const CATEGORY_COLORS = {
    "Streaming": "#ef4444",
    "Software & IA": "#6366f1",
    "Música": "#10b981",
    "Jogos": "#8b5cf6",
    "Nuvem & Infra": "#0ea5e9",
    "Saúde & Lazer": "#f59e0b",
    "Educação": "#ec4899",
    "Outros": "#64748b"
  };

  const PRESETS = [
    { name: "Spotify", category: "Música", price: 21.90, cycle: "monthly", notes: "Plano Individual" },
    { name: "Netflix", category: "Streaming", price: 44.90, cycle: "monthly", notes: "Plano Padrão" },
    { name: "YouTube Premium", category: "Streaming", price: 24.90, cycle: "monthly", notes: "Sem anúncios + YT Music" },
    { name: "Amazon Prime", category: "Streaming", price: 166.80, cycle: "yearly", notes: "Frete grátis + Prime Video" },
    { name: "ChatGPT Plus", category: "Software & IA", price: 110.00, cycle: "monthly", notes: "Produtividade e estudos" },
    { name: "iCloud+ 200GB", category: "Nuvem & Infra", price: 14.90, cycle: "monthly", notes: "Backup fotos e arquivos" },
    { name: "Xbox Game Pass", category: "Jogos", price: 35.99, cycle: "monthly", notes: "PC Game Pass" },
    { name: "Academia", category: "Saúde & Lazer", price: 99.90, cycle: "monthly", notes: "Plano mensal" }
  ];

  function offsetDate(daysFromToday) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + daysFromToday);
    return d.toISOString().slice(0, 10);
  }

  function createDemoState() {
    return {
      budgetLimit: 250,
      theme: "dark",
      subscriptions: [
        {
          id: "demo-1",
          name: "Spotify",
          category: "Música",
          price: 21.90,
          cycle: "monthly",
          nextDate: offsetDate(3),
          status: "active",
          notes: "Plano Universitário / Individual"
        },
        {
          id: "demo-2",
          name: "Netflix",
          category: "Streaming",
          price: 44.90,
          cycle: "monthly",
          nextDate: offsetDate(8),
          status: "active",
          notes: "Plano Padrão Full HD"
        },
        {
          id: "demo-3",
          name: "GitHub Copilot",
          category: "Software & IA",
          price: 54.00,
          cycle: "monthly",
          nextDate: offsetDate(14),
          status: "active",
          notes: "Assistente de código no VS Code"
        },
        {
          id: "demo-4",
          name: "Amazon Prime",
          category: "Streaming",
          price: 166.80,
          cycle: "yearly",
          nextDate: offsetDate(42),
          status: "active",
          notes: "Cobrança anual (R$ 13,90/mês)"
        },
        {
          id: "demo-5",
          name: "iCloud+ 200GB",
          category: "Nuvem & Infra",
          price: 14.90,
          cycle: "monthly",
          nextDate: offsetDate(19),
          status: "active",
          notes: "Backup automático"
        },
        {
          id: "demo-6",
          name: "Xbox Game Pass",
          category: "Jogos",
          price: 35.99,
          cycle: "monthly",
          nextDate: offsetDate(25),
          status: "paused",
          notes: "Pausado durante período de provas"
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const demo = createDemoState();
        saveState(demo);
        return demo;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.subscriptions)) {
        return createDemoState();
      }
      return {
        budgetLimit: Number(parsed.budgetLimit) > 0 ? Number(parsed.budgetLimit) : 250,
        theme: parsed.theme === "light" ? "light" : "dark",
        subscriptions: parsed.subscriptions
      };
    } catch (_err) {
      return createDemoState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignora erro caso storage esteja indisponível
    }
  }

  function generateId() {
    return "sub-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function exportToCSV(subscriptions) {
    const header = ["Nome", "Categoria", "Valor (R$)", "Ciclo", "Próxima Cobrança", "Status", "Observações"];
    const rows = subscriptions.map((s) => [
      s.name,
      s.category,
      Number(s.price).toFixed(2).replace(".", ","),
      s.cycle,
      s.nextDate,
      s.status,
      s.notes || ""
    ]);

    const csvLines = [header, ...rows].map((cols) =>
      cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(";")
    );
    return "\uFEFF" + csvLines.join("\n");
  }

  global.SubTrackStore = {
    CATEGORY_COLORS,
    PRESETS,
    createDemoState,
    loadState,
    saveState,
    generateId,
    exportToCSV,
    offsetDate
  };
})(window);
