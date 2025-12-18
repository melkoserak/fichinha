export const COPY = {
  currency: 'R$',
  appName: 'Fichinha',
  // Translation Dictionary (Technical -> Colloquial)
  dictionary: {
    fixedCosts: 'Contas do mês (Luz, MEI, Internet)',
    hourlyRate: 'Valor da sua hora',
    profit: 'Sobra no bolso',
    revenue: 'Dinheiro que entrou',
    expense: 'Dinheiro que saiu',
    materials: 'Custo dos materiais',
    labor: 'Custo do seu tempo',
  },
  // Motivational Feedback
  feedback: {
    profit: [
      "Boa! Hoje rendeu hein!",
      "Aí sim! O corre valeu a pena.",
      "Dinheiro no bolso, sorriso no rosto."
    ],
    loss: [
      "Acontece, amanhã é outro dia.",
      "Firmeza, o importante é não desistir.",
      "Hoje foi devagar, mas amanhã a gente recupera."
    ]
  },
  paywall: {
    title: "Invista no seu sonho",
    subtitle: "Por menos de uma coxinha por mês, você organiza sua vida e lucra mais.",
    cta: "Quero ser profissional"
  }
};

export const UI_CONSTANTS = {
  TOUCH_TARGET_SIZE: 'h-14', // 56px approx, safe for accessibility
  BORDER_RADIUS: 'rounded-xl',
  INPUT_PADDING: 'p-4',
};