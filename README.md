# 💳 SubTrack — Controle Inteligente de Assinaturas

<p align="left">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Status-Protótipo%20Funcional-10B981?style=for-the-badge" alt="Status" />
</p>

**SubTrack** é uma aplicação web minimalista e prática para acompanhar **assinaturas e gastos recorrentes** (streaming, ferramentas de IA, nuvem, jogos, academia, etc.), visualizar sua projeção financeira e evitar surpresas na fatura do cartão.

🔗 **Demo ao vivo (GitHub Pages):** https://tepttk-hub.github.io/subtrack/

---

## ✨ Funcionalidades do Protótipo

- **KPIs em tempo real:** gasto mensal normalizado, projeção anual, custo diário estimado e alerta de próxima renovação.
- **Meta de orçamento mensal:** barra de progresso com avisos visuais quando os gastos se aproximam ou ultrapassam o limite definido.
- **Gráficos interativos em SVG (zero dependências):**
  - Distribuição mensal por categoria (gráfico de rosca).
  - Projeção de cobranças para os próximos **6 meses** (gráfico de barras considerando ciclos mensais, trimestrais, anuais e semanais).
- **CRUD completo com atalhos rápidos:** adicione, edite, pause/reative ou remova assinaturas com presets de serviços populares (Spotify, Netflix, YouTube Premium, ChatGPT Plus, iCloud+, etc.).
- **Busca, filtros e ordenação:** filtre por texto, categoria ou status (*Ativas* / *Pausadas*) e ordene por próxima cobrança, maior/menor valor ou nome.
- **Backup & Exportação:** exporte sua lista em **CSV** (compatível com Excel/Google Sheets) ou faça backup e restauração completa em **JSON**.
- **Tema Claro / Escuro:** alternância instantânea com persistência automática no `LocalStorage`.

---

## 🗂️ Arquitetura do Projeto

O código foi organizado em módulos separados por responsabilidade, sem depender de frameworks pesados ou etapas de build:

```text
subtrack/
├── index.html          # Estrutura semântica da aplicação e modais
├── css/
│   └── styles.css      # Design system responsivo (Dark & Light theme)
├── js/
│   ├── store.js        # Persistência em LocalStorage, presets e exportação CSV/JSON
│   ├── analytics.js    # Regras de negócio: normalização de ciclos, datas e projeções
│   ├── charts.js       # Renderização de gráficos SVG (rosca e barras)
│   └── app.js          # Controlador de interface, eventos, filtros e toasts
├── LICENSE
└── README.md
```

---

## 🚀 Como executar localmente

Como o projeto não precisa de compilação ou servidor obrigatório:

1. Clone ou baixe o repositório:
   ```bash
   git clone https://github.com/tepttk-hub/subtrack.git
   ```
2. Abra o arquivo `index.html` diretamente no seu navegador favorito.

---

## 🗺️ Próximos passos planejados

- [ ] Suporte a múltiplas moedas (BRL, USD, EUR) com conversão automática.
- [ ] Lembretes visuais / exportação de renovações para calendário (`.ics`).
- [ ] Versão Full-Stack com autenticação e banco de dados SQL.

---

## 👨‍💻 Autor

Desenvolvido por **Peterson Lucas** — [GitHub](https://github.com/tepttk-hub) · [LinkedIn](https://www.linkedin.com/in/peterson-lucas-ba255543a/)
