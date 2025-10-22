'use strict';

const palette = {
    blue: '#4b8bff',
    purple: '#8c5bff',
    green: '#48d6a3',
    orange: '#ff9f43',
    grid: 'rgba(255, 255, 255, 0.08)',
    text: '#f5f8ff',
    muted: 'rgba(255, 255, 255, 0.55)'
};

const metricsMock = {
    credits: 1875230,
    potential: 2839100,
    compliance: 97.3,
    savings: 648000
};

const rateScenario = {
    base: 18,
    reduction: -4,
    get effective() {
        return this.base + this.reduction;
    }
};

const alertMock = [
    {
        id: 'ALRT-318',
        level: 'alto',
        label: 'ICMS Energia',
        title: 'Crédito ICMS sobre energia elétrica industrial',
        metric: '+ R$ 128.400,00',
        detail: 'Apuração cruzada indicou pagamento excedente em 4 filiais (SP e MG).'
    },
    {
        id: 'ALRT-122',
        level: 'moderado',
        label: 'PIS/COFINS',
        title: 'Glosa de insumos em PIS/COFINS não cumulativo',
        metric: '+ R$ 82.750,00',
        detail: 'Itens classificados como despesa operacional com direito a crédito retroativo de 24 meses.'
    },
    {
        id: 'ALRT-204',
        level: 'alto',
        label: 'ICMS ST',
        title: 'Substituição tributária com base reduzida',
        metric: '+ R$ 210.984,00',
        detail: 'Margens de valor agregado divergentes no SPED de maio/2025 para linha de eletroportáteis.'
    },
    {
        id: 'ALRT-077',
        level: 'moderado',
        label: 'IPI Exportação',
        title: 'Recuperação de créditos presumidos IPI',
        metric: '+ R$ 45.120,00',
        detail: 'Itens exportados com possibilidade de ressarcimento em prazo médio de 45 dias.'
    },
    {
        id: 'ALRT-366',
        level: 'alto',
        label: 'ISS Retido',
        title: 'ISS recolhido em duplicidade',
        metric: '+ R$ 32.890,00',
        detail: 'Notas de prestação de serviços com retenção simultânea pelo tomador e recolhimento próprio.'
    },
    {
        id: 'ALRT-145',
        level: 'moderado',
        label: 'ICMS Importação',
        title: 'Crédito de ICMS na importação pendente',
        metric: '+ R$ 64.320,00',
        detail: 'DI 1098723 sem lançamento correspondente no bloco E200 do SPED de junho/2025.'
    },
    {
        id: 'ALRT-499',
        level: 'alto',
        label: 'INSS Retido',
        title: 'Compensação previdenciária não executada',
        metric: '+ R$ 27.640,00',
        detail: 'Contratos de engenharia com retenção no eSocial ainda sem compensação no DCTFWeb.'
    },
    {
        id: 'ALRT-512',
        level: 'moderado',
        label: 'ICMS DIFAL',
        title: 'Difal calculado com MVA incorreta',
        metric: '+ R$ 19.480,00',
        detail: 'Vendas interestaduais para consumidor final com alíquota efetiva superior ao estipulado.'
    }
];

const chatMock = [
    {
        author: 'user',
        time: '22:09',
        text: 'Preciso de um resumo rápido das maiores oportunidades de crédito para a matriz SP.'
    },
    {
        author: 'ai',
        time: '22:09',
        text: 'Identifiquei três focos prioritários: ICMS energia (+R$ 88K), ICMS ST eletroportáteis (+R$ 142K) e compensação INSS retido (+R$ 22K). Quer que detalhe a estratégia de execução?'
    },
    {
        author: 'user',
        time: '22:10',
        text: 'Sim, preciso estimar prazo e impacto no fluxo de caixa do trimestre.'
    },
    {
        author: 'ai',
        time: '22:10',
        text: 'Trabalho com janela de 45 dias para homologação ICMS e 30 dias para INSS. Com isso, o caixa líquido ganha +R$ 252K até dezembro, considerando inadimplência zero.'
    },
    {
        author: 'user',
        time: '22:12',
        text: 'Ótimo, me avise quando houver mudança de cenário no SPED de novembro.'
    },
    {
        author: 'ai',
        time: '22:12',
        text: 'Alerta configurado. Assim que o arquivo chegar, recalculo automações e priorizo fluxos com ROI > 18%. Posso preparar um dashboard comparativo amanhã cedo.'
    }
];

const state = {
    lineSeries: [
        580, 612, 745, 821, 790, 905, 960, 995, 1036, 998, 1125, 1180
    ],
    lineLabels: [
        'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ],
    barSeries: [420, 360, 310, 280, 230],
    barLabels: [
        'ICMS Energia', 'ICMS ST', 'PIS/COFINS', 'ISS', 'IPI'
    ],
    pieSeries: [36, 28, 20, 16],
    pieLabels: [
        'Lucro Real', 'Lucro Presumido', 'Simples Nacional', 'Importação'
    ],
    sparkCredits: [32, 36, 31, 40, 38, 42, 45, 49],
    sparkCompliance: [94, 95, 96, 95.6, 96.4, 97, 97.5, 97.3]
};

function formatCurrency(value) {
    return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0
    });
}

function setupCanvas(canvas) {
    const context = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.scale(dpr, dpr);
    context.clearRect(0, 0, width, height);
    return { ctx: context, width, height };
}

function drawLineChart(canvasId, series, labels) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) { return; }
    const { ctx, width, height } = setupCanvas(canvas);
    const padding = { top: 24, right: 24, bottom: 32, left: 50 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const max = Math.max(...series) * 1.1;
    const min = Math.min(...series) * 0.9;

    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, height - padding.bottom);
    ctx.lineTo(width - padding.right, height - padding.bottom);
    ctx.stroke();

    const stepX = plotWidth / (series.length - 1);

    ctx.font = '12px Inter';
    ctx.fillStyle = palette.muted;
    labels.forEach((label, index) => {
        const x = padding.left + stepX * index;
        ctx.fillText(label, x - 12, height - padding.bottom + 20);
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, height - padding.bottom);
        ctx.stroke();
        ctx.globalAlpha = 1;
    });

    const mapY = (value) => {
        const normalized = (value - min) / (max - min || 1);
        return height - padding.bottom - normalized * plotHeight;
    };

    ctx.beginPath();
    series.forEach((value, index) => {
        const x = padding.left + stepX * index;
        const y = mapY(value);
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(75, 139, 255, 0.35)');
    gradient.addColorStop(1, 'rgba(75, 139, 255, 0)');

    ctx.lineTo(width - padding.right, height - padding.bottom);
    ctx.lineTo(padding.left, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.fillStyle = palette.text;
    series.forEach((value, index) => {
        const x = padding.left + stepX * index;
        const y = mapY(value);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawBarChart(canvasId, series, labels) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) { return; }
    const { ctx, width, height } = setupCanvas(canvas);
    const padding = { top: 24, right: 24, bottom: 32, left: 80 };
    const plotHeight = height - padding.top - padding.bottom;
    const max = Math.max(...series) * 1.15;
    const barHeight = plotHeight / series.length - 12;

    ctx.font = '12px Inter';
    ctx.fillStyle = palette.muted;
    labels.forEach((label, index) => {
        const y = padding.top + index * (barHeight + 12) + barHeight / 2 + 4;
        ctx.fillText(label, padding.left - 70, y);
    });

    series.forEach((value, index) => {
        const x = padding.left;
        const y = padding.top + index * (barHeight + 12);
        const widthValue = (value / max) * (width - padding.left - padding.right);
        const gradient = ctx.createLinearGradient(x, y, x + widthValue, y);
        gradient.addColorStop(0, 'rgba(140, 91, 255, 0.25)');
        gradient.addColorStop(1, 'rgba(140, 91, 255, 0.9)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, y, widthValue, barHeight, 6);
        } else {
            ctx.rect(x, y, widthValue, barHeight);
        }
        ctx.fill();

        ctx.fillStyle = palette.muted;
        ctx.fillText(`R$ ${value}K`, x + widthValue + 10, y + barHeight / 2 + 4);
    });
}

function drawPieChart(canvasId, series, labels) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) { return; }
    const { ctx, width, height } = setupCanvas(canvas);
    const radius = Math.min(width, height) / 2.6;
    const centerX = width / 2;
    const centerY = height / 2 + 10;
    const total = series.reduce((sum, value) => sum + value, 0);
    const colors = [palette.green, palette.blue, palette.purple, palette.orange];

    let startAngle = -Math.PI / 2;
    series.forEach((value, index) => {
        const sliceAngle = (value / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();
        startAngle += sliceAngle;
    });

    ctx.font = '12px Inter';
    ctx.fillStyle = palette.muted;
    let legendY = 24;
    labels.forEach((label, index) => {
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(width - 120, legendY, 12, 12);
        ctx.fillStyle = palette.muted;
        ctx.fillText(`${label} (${series[index]}%)`, width - 100, legendY + 10);
        legendY += 18;
    });
}

function drawSparkline(canvasId, series, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) { return; }
    const { ctx, width, height } = setupCanvas(canvas);
    const paddingX = 8;
    const paddingY = 6;
    const plotWidth = width - paddingX * 2;
    const plotHeight = height - paddingY * 2;
    const max = Math.max(...series);
    const min = Math.min(...series);
    const stepX = plotWidth / (series.length - 1 || 1);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paddingX, height - paddingY);
    ctx.lineTo(width - paddingX, height - paddingY);
    ctx.stroke();

    ctx.beginPath();
    series.forEach((value, index) => {
        const x = paddingX + stepX * index;
        const normalized = (value - min) / (max - min || 1);
        const y = height - paddingY - normalized * plotHeight;
        index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
}

function hydrateMetrics() {
    document.getElementById('metricCredits').textContent = formatCurrency(metricsMock.credits);
    document.getElementById('metricPotential').textContent = formatCurrency(metricsMock.potential);
    document.getElementById('metricCompliance').textContent = `${metricsMock.compliance}%`;
    document.getElementById('metricSavings').textContent = formatCurrency(metricsMock.savings);
}

function hydrateRate() {
    const baseEl = document.getElementById('rateBase');
    const reductionEl = document.getElementById('rateReduction');
    const effectiveEl = document.getElementById('rateEffective');
    if (!baseEl || !reductionEl || !effectiveEl) {
        return;
    }
    const formatPercent = (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
    baseEl.textContent = `${rateScenario.base.toFixed(1)}%`;
    reductionEl.textContent = formatPercent(rateScenario.reduction);
    effectiveEl.textContent = `${rateScenario.effective.toFixed(1)}%`;
}

function hydrateAlerts() {
    const container = document.getElementById('alertList');
    container.innerHTML = '';
    alertMock.forEach((alert) => {
        const item = document.createElement('li');
        item.className = 'alert-item';
        item.dataset.level = alert.level;
        item.innerHTML = `
            <span class="alert-label">${alert.label}</span>
            <h4 class="alert-title">${alert.title}</h4>
            <p class="alert-metric">${alert.metric}</p>
            <p class="alert-detail">${alert.detail}</p>
            <div class="alert-actions">
                <button type="button">Analisar</button>
                <button type="button">Compartilhar</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function hydrateChat() {
    const container = document.getElementById('chatBody');
    container.innerHTML = '';
    chatMock.forEach((message) => {
        const wrapper = document.createElement('div');
        wrapper.className = `chat-message ${message.author}`;
        wrapper.innerHTML = `
            <span class="author">${message.author === 'ai' ? 'ganfi ai' : 'Diretoria'} · ${message.time}</span>
            <div class="chat-bubble">${message.text}</div>
        `;
        container.appendChild(wrapper);
    });
    container.scrollTop = container.scrollHeight;
}

function hydrateProgress() {
    document.querySelectorAll('.progress-bar').forEach((bar) => {
        const value = Number(bar.dataset.value || 0);
        bar.style.setProperty('--fill', `${Math.min(Math.max(value, 0), 100)}%`);
    });
    document.querySelectorAll('.target-fill').forEach((fill) => {
        const value = Number(fill.dataset.progress || 0);
        fill.style.setProperty('--fill', `${Math.min(Math.max(value, 0), 100)}%`);
        const marker = fill.parentElement.querySelector('.target-marker');
        if (marker) {
            marker.textContent = `${value}%`;
        }
    });
}

function renderAllCharts() {
    drawLineChart('lineChart', state.lineSeries, state.lineLabels);
    drawBarChart('barChart', state.barSeries, state.barLabels);
    drawPieChart('pieChart', state.pieSeries, state.pieLabels);
    drawSparkline('sparklineCredits', state.sparkCredits, palette.blue);
    drawSparkline('sparklineCompliance', state.sparkCompliance, palette.green);
}

function animateRealtime() {
    setInterval(() => {
        state.lineSeries.shift();
        const lastValue = state.lineSeries[state.lineSeries.length - 1];
        const delta = (Math.random() - 0.4) * 90;
        const next = Math.max(520, Math.round(lastValue + delta));
        state.lineSeries.push(next);

        const sparkDelta = (Math.random() - 0.5) * 4;
        state.sparkCredits.shift();
        state.sparkCredits.push(Math.max(24, Math.round(state.sparkCredits[state.sparkCredits.length - 1] + sparkDelta)));

        renderAllCharts();
    }, 6000);
}

function bootstrap() {
    hydrateMetrics();
    hydrateAlerts();
    hydrateChat();
    hydrateRate();
    hydrateProgress();
    renderAllCharts();
    animateRealtime();
}

window.addEventListener('resize', () => {
    renderAllCharts();
});

document.addEventListener('DOMContentLoaded', bootstrap);

document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chatToggle');
    const chatModal = document.getElementById('chatModal');
    const chatOverlay = document.getElementById('chatOverlay');
    const chatClose = document.getElementById('chatClose');
    if (!chatToggle || !chatModal) {
        return;
    }

    const openChat = () => {
        chatModal.classList.remove('hidden');
        chatToggle.setAttribute('aria-expanded', 'true');
    };

    const closeChat = () => {
        chatModal.classList.add('hidden');
        chatToggle.setAttribute('aria-expanded', 'false');
    };

    chatToggle.addEventListener('click', () => {
        if (chatModal.classList.contains('hidden')) {
            openChat();
        } else {
            closeChat();
        }
    });

    if (chatOverlay) {
        chatOverlay.addEventListener('click', closeChat);
    }

    if (chatClose) {
        chatClose.addEventListener('click', closeChat);
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeChat();
        }
    });
});
