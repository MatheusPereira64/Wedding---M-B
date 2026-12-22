import pixQrImage from "./assets/pix/pix-qr.jpg";

export type NavId =
  | "inicio"
  | "historia"
  | "galeria"
  | "local"
  | "programacao"
  | "traje"
  | "rsvp"
  | "presentes"
  | "duvidas";

export type StoryMilestone = {
  year: string;
  title: string;
  text: string;
  photo: string;
};

export type GalleryImage = {
  src: string;
  alt: string;
  span: "normal" | "wide" | "tall";
};

export type ScheduleItem = {
  time: string;
  title: string;
  description: string;
  icon: "rings" | "cheers" | "dinner" | "music" | "sparkles";
};

export type FaqItem = {
  question: string;
  answer: string;
  /** Seção com os detalhes, para a resposta não repetir o que já está lá. */
  link?: { id: NavId; label: string };
};

export type RsvpPayload = {
  name: string;
  email: string;
  phone: string;
  attending: "yes" | "no";
  notes: string;
};

export const weddingData = {
  couple: {
    groom: {
      firstName: "Matheus",
      fullName: "Matheus Pereira",
      bio: "Com um sorriso fácil e o coração em Manaus, Matheus encontrou em Brena o seu lugar no mundo. Este é o começo de uma história que ele mal pode esperar para viver.",
      photo:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    },
    bride: {
      firstName: "Brena",
      fullName: "Brena",
      bio: "Doce, determinada e cheia de luz, Brena transforma o cotidiano em celebração. Ao lado de Matheus, escolheu escrever o próximo capítulo com amor e elegância.",
      photo:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    },
  },

  names: "Matheus & Brena",
  headline: "Estamos escrevendo um novo capítulo da nossa história.",
  closingQuote:
    "Mal podemos esperar para celebrar esse momento ao lado de vocês.",

  /** Se mudar a data ou o local, atualize também public/casamento.ics. */
  dateISO: "2027-03-26T18:00:00-04:00",
  dateLabel: "26.03.2027",
  dateLong: "26 de março de 2027",
  timeLabel: "18:00",
  arrivalLabel: "17:40",
  durationLabel: "5 horas",
  durationHours: 5,
  timezone: "America/Manaus",

  venue: {
    name: "Maison Myrla Eventos",
    address: "Rua Barão de Indaiá, 1434",
    neighborhood: "Flores",
    city: "Manaus",
    state: "AM",
    fullAddress: "Rua Barão de Indaiá, 1434, Flores, Manaus - AM",
    mapsQuery: "Maison Myrla Eventos, Rua Barão de Indaiá, 1434, Flores, Manaus, AM",
    parking:
      "Estacionamento disponível no local. Recomendamos chegar com antecedência para maior comodidade.",
    accessibility:
      "O espaço conta com acesso facilitado. Em caso de necessidades específicas, avise na confirmação de presença.",
  },

  dressCode: {
    title: "Social / Esporte fino",
    intro:
      "Pedimos um visual elegante, confortável para a celebração e alinhado à atmosfera romântica da noite.",
    tips: [
      "Tons sóbrios combinam com a festa.",
      "Evite branco, off-white e tons próximos ao vestido da noiva.",
      "O clima de Manaus pede tecidos leves. Salto e paletó são bem-vindos, mas o mais importante é se sentir bem.",
    ],
    /** Cores do Manual dos Padrinhos (Canva). */
    palettes: [
      {
        title: "Madrinhas",
        text: "Vestido vermelho vinho, no modelo em que você se sentir confortável e linda.",
        colors: [
          { name: "Vinho", hex: "#4a1219" },
          { name: "Marsala", hex: "#7b1e2b" },
          { name: "Vermelho", hex: "#a8262d" },
        ],
      },
      {
        title: "Padrinhos",
        text: "Colete e calça creme, camisa branca, gravata vermelha e sapato preto.",
        colors: [
          { name: "Creme", hex: "#c9ad80" },
          { name: "Branco", hex: "#ffffff" },
          { name: "Vermelho", hex: "#a8262d" },
          { name: "Preto", hex: "#111111" },
        ],
      },
    ],
  },

  hero: {
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80",
  },

  closing: {
    image:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=2000&q=80",
  },

  story: [
    {
      year: "2019",
      title: "O primeiro encontro",
      text: "Um olhar, uma conversa e a certeza silenciosa de que algo especial começava a acontecer.",
      photo:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
    {
      year: "2021",
      title: "Nosso primeiro grande sonho juntos",
      text: "A vida a dois ganhou forma: planos, viagens e a escolha de construir um caminho compartilhado.",
      photo:
        "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=80",
    },
    {
      year: "2025",
      title: "O pedido",
      text: "Entre nervosismo e alegria, a pergunta que mudou tudo. E um sim que ainda ecoa.",
      photo:
        "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80",
    },
    {
      year: "2027",
      title: "O começo de um novo capítulo",
      text: "O grande dia chega para celebrar o amor, a família e o lar que vamos construir.",
      photo:
        "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=900&q=80",
    },
  ] satisfies StoryMilestone[],

  gallery: [
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
      alt: "Casal caminhando no grande dia",
      span: "wide",
    },
    {
      src: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
      alt: "Retrato íntimo dos noivos",
      span: "tall",
    },
    {
      src: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
      alt: "Cerimônia ao ar livre",
      span: "normal",
    },
    {
      src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80",
      alt: "Mãos com alianças",
      span: "normal",
    },
    {
      src: "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80",
      alt: "Alianças sobre flores",
      span: "wide",
    },
    {
      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
      alt: "Mesa posta da recepção",
      span: "normal",
    },
    {
      src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80",
      alt: "Detalhes da festa",
      span: "tall",
    },
    {
      src: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=900&q=80",
      alt: "Bolo e detalhes da festa",
      span: "normal",
    },
    {
      src: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1400&q=80",
      alt: "Casal em um instante romântico",
      span: "wide",
    },
    {
      src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
      alt: "Casal em um momento de carinho",
      span: "normal",
    },
  ] satisfies GalleryImage[],

  schedule: [
    {
      time: "18:00",
      title: "Cerimônia",
      description: "O momento mais esperado: o sim, as alianças e a emoção de quem ama.",
      icon: "rings",
    },
    {
      time: "19:00",
      title: "Recepção",
      description: "Brindes, abraços e as primeiras fotos da celebração.",
      icon: "cheers",
    },
    {
      time: "20:00",
      title: "Jantar",
      description: "Uma mesa para honrar quem veio de perto e de longe.",
      icon: "dinner",
    },
    {
      time: "21:00",
      title: "Festa",
      description: "Música, pista e a noite para dançar até não poder mais.",
      icon: "music",
    },
    {
      time: "23:00",
      title: "Encerramento",
      description: "O último brinde e o começo da nossa vida a dois.",
      icon: "sparkles",
    },
  ] satisfies ScheduleItem[],

  faq: [
    {
      question: "Posso levar acompanhante?",
      answer:
        "Não. O convite é pessoal e vale apenas para as pessoas nomeadas nele. Se tiver dúvida, escreva nas observações da confirmação.",
      link: { id: "rsvp", label: "Ir para a confirmação" },
    },
    {
      question: "Existe estacionamento no local?",
      answer:
        "Sim, a Maison Myrla Eventos oferece estacionamento.",
      link: { id: "local", label: "Ver endereço e mapa" },
    },
    {
      question: "Qual é o traje?",
      answer: "Social / esporte fino.",
      link: { id: "traje", label: "Ver dicas de traje" },
    },
    {
      question: "Qual horário devo chegar?",
      answer:
        "Pedimos que cheguem até 17:40, para que todos estejam acomodados quando a cerimônia começar, às 18:00.",
      link: { id: "programacao", label: "Ver a programação" },
    },
    {
      question: "Como e até quando confirmar minha presença?",
      answer:
        "Pelo formulário desta página, até 11 de março de 2027. Leva menos de um minuto e nos ajuda muito na organização.",
      link: { id: "rsvp", label: "Confirmar presença" },
    },
    {
      question: "Existe lista de presentes?",
      answer:
        "Sim, com o link de cada item.",
      link: { id: "presentes", label: "Ver a lista" },
    },
  ] satisfies FaqItem[],

  pix: {
    key: "05370147213",
    name: "Matheus Pereira",
    qrImage: pixQrImage,
    /** Código PIX Copia e Cola (não exibido; usado no botão Enviar PIX) */
    copyPaste:
      "00020101021126330014br.gov.bcb.pix0111053701472135204000053039865802BR5915MATHEUS PEREIRA6006MANAUS62070503***6304BE1F",
  },

  gifts: {
    title: "Um presente para começar nossa nova história.",
    intro:
      "A presença de vocês já é o maior presente. Se quiserem nos presentear, escolham um item da lista.",
    /** Endereço do Apps Script publicado (apps-script/Code.gs). Veja o DEPLOY.md. */
    apiUrl:
      "https://script.google.com/macros/s/AKfycbx_v__8B5q7auaVjyEsgbIhB9-yBkzJ_BFHB-oYxsKYnQMDledPPM_Lct_RKmWh-tZZ/exec" as string,
  },

  rsvp: {
    title: "Você faz parte desse momento.",
    subtitle: "Confirme sua presença e nos ajude a preparar cada detalhe com carinho.",
    /** 15 dias antes do casamento. */
    deadline: "Confirme até 11 de março de 2027",
    successTitle: "Recebemos a sua confirmação.",
    successText:
      "Obrigado por responder. Estamos muito felizes em compartilhar esse dia com você.",
  },

  /** Na ordem em que as seções aparecem na página (o menu ativo depende disso). */
  nav: [
    { id: "local", label: "Local" },
    { id: "programacao", label: "Programação" },
    { id: "traje", label: "Traje" },
    { id: "rsvp", label: "Confirmar presença" },
    { id: "presentes", label: "Presentes" },
    { id: "duvidas", label: "Dúvidas" },
    { id: "historia", label: "Nossa história" },
    { id: "galeria", label: "Galeria" },
  ] satisfies { id: NavId; label: string }[],

  seo: {
    title: "Matheus & Brena | Nosso Casamento",
    description:
      "Estamos muito felizes em compartilhar esse momento especial com você. Confira todos os detalhes do nosso casamento.",
    url: "https://matheuspereira64.github.io/Wedding---M-B/",
  },
} as const;

export function mapsUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Monta um srcset de uma URL do Unsplash trocando o parâmetro `w=`. */
export function srcSet(url: string, widths: number[]) {
  return widths.map((w) => `${url.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`).join(", ");
}

/** Link que abre o Google Agenda com o evento preenchido. */
export function googleCalendarUrl() {
  const start = new Date(weddingData.dateISO);
  const end = new Date(start.getTime() + weddingData.durationHours * 3_600_000);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Casamento ${weddingData.names}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `Chegada até ${weddingData.arrivalLabel}. Detalhes: ${weddingData.seo.url}`,
    location: `${weddingData.venue.name}, ${weddingData.venue.fullAddress}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function mapsEmbed(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed&z=16`;
}
