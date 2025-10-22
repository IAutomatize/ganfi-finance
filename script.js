// Initialize Charts
document.addEventListener('DOMContentLoaded', function() {
    // Distribution Chart
    const distributionCtx = document.getElementById('distributionChart').getContext('2d');
    new Chart(distributionCtx, {
        type: 'doughnut',
        data: {
            labels: ['ICMS', 'PIS/COFINS', 'IPI', 'Outros'],
            datasets: [{
                data: [45, 25, 20, 10],
                backgroundColor: [
                    '#2196f3',
                    '#4caf50',
                    '#ff9800',
                    '#f44336'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#ffffff'
                    }
                }
            }
        }
    });

    // Evolution Chart
    const evolutionCtx = document.getElementById('evolutionChart').getContext('2d');
    new Chart(evolutionCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
            datasets: [{
                label: 'Créditos Identificados',
                data: [300000, 450000, 400000, 600000, 450000, 550000],
                borderColor: '#2196f3',
                tension: 0.4,
                fill: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        color: '#ffffff',
                        callback: function(value) {
                            return 'R$ ' + value.toLocaleString('pt-BR');
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
});

// Chat Functionality
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-message');

const mockResponses = {
    'icms': 'Os créditos de ICMS identificados são principalmente de operações interestaduais onde houve diferencial de alíquota não aproveitado. Podemos iniciar o processo de recuperação através de compensação ou ressarcimento.',
    'pis': 'Encontramos créditos de PIS/COFINS em insumos que não foram considerados na apuração mensal. Isso representa uma oportunidade de recuperação através de retificação.',
    'beneficios': 'Sua empresa se enquadra em benefícios fiscais estaduais que podem gerar economia significativa. Vamos analisar cada caso específico.',
    'default': 'Posso ajudar com análises detalhadas sobre créditos de ICMS, PIS/COFINS, benefícios fiscais e outras oportunidades tributárias. O que gostaria de saber?'
};

function addMessage(message, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getResponse(message) {
    message = message.toLowerCase();
    if (message.includes('icms')) return mockResponses.icms;
    if (message.includes('pis') || message.includes('cofins')) return mockResponses.pis;
    if (message.includes('benefício') || message.includes('beneficios')) return mockResponses.beneficios;
    return mockResponses.default;
}

sendButton.addEventListener('click', () => {
    const message = userInput.value.trim();
    if (message) {
        addMessage(message, true);
        setTimeout(() => {
            addMessage(getResponse(message), false);
        }, 500);
        userInput.value = '';
    }
});

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendButton.click();
    }
});

// File Upload Handler
document.getElementById('sped-file').addEventListener('change', function(e) {
    if (e.target.files.length > 0) {
        // Simulate file processing
        setTimeout(() => {
            addMessage('Arquivo SPED recebido e processado com sucesso! Encontrei algumas oportunidades de recuperação tributária que gostaria de discutir.', false);
        }, 1000);
    }
});