import { EventCategory, Sector, TicketEvent } from '../models/event.model';

const rows = (from: string, count: number) =>
  Array.from({ length: count }, (_, i) => String.fromCharCode(from.charCodeAt(0) + i));

/** Layouts de setores reutilizados pelos eventos (preços em centavos). */
const LAYOUTS: Record<'arena' | 'teatro' | 'clube', (base: number) => Sector[]> = {
  arena: (base) => [
    {
      id: 'premium',
      name: 'Pista Premium',
      price: base * 2,
      color: '#e11d48',
      rows: rows('A', 2),
      seatsPerRow: 12,
    },
    {
      id: 'plateia',
      name: 'Plateia',
      price: base,
      color: '#7c3aed',
      rows: rows('C', 4),
      seatsPerRow: 14,
    },
    {
      id: 'balcao',
      name: 'Balcão',
      price: Math.round(base * 0.6),
      color: '#0891b2',
      rows: rows('G', 3),
      seatsPerRow: 16,
    },
  ],
  teatro: (base) => [
    {
      id: 'vip',
      name: 'Plateia VIP',
      price: Math.round(base * 1.5),
      color: '#d97706',
      rows: rows('A', 3),
      seatsPerRow: 10,
    },
    {
      id: 'plateia',
      name: 'Plateia',
      price: base,
      color: '#7c3aed',
      rows: rows('D', 4),
      seatsPerRow: 12,
    },
    {
      id: 'mezanino',
      name: 'Mezanino',
      price: Math.round(base * 0.7),
      color: '#059669',
      rows: rows('H', 2),
      seatsPerRow: 14,
    },
  ],
  clube: (base) => [
    {
      id: 'frente',
      name: 'Frente do palco',
      price: Math.round(base * 1.4),
      color: '#db2777',
      rows: rows('A', 3),
      seatsPerRow: 10,
    },
    {
      id: 'fundo',
      name: 'Mesas do fundo',
      price: base,
      color: '#2563eb',
      rows: rows('D', 3),
      seatsPerRow: 10,
    },
  ],
};

interface Seed {
  id: string;
  title: string;
  artist: string;
  category: EventCategory;
  city: string;
  venue: string;
  daysFromNow: number;
  time: string;
  description: string;
  poster: string;
  accent: string;
  ageRating: string;
  durationMinutes: number;
  occupancy: number;
  layout: keyof typeof LAYOUTS;
  basePrice: number;
}

const SEEDS: Seed[] = [
  {
    id: 'aurora-boreal-sp',
    title: 'Aurora Boreal — Turnê Luz do Norte',
    artist: 'Aurora Boreal',
    category: 'show',
    city: 'São Paulo',
    venue: 'Arena Paulista',
    daysFromNow: 3,
    time: '21:00',
    description:
      'A banda de pop alternativo apresenta o disco "Luz do Norte" com novo projeto de luzes e participação de orquestra de cordas.',
    poster: '🎸',
    accent: 'linear-gradient(135deg, #7c3aed, #e11d48)',
    ageRating: '14 anos',
    durationMinutes: 120,
    occupancy: 0.45,
    layout: 'arena',
    basePrice: 18000,
  },
  {
    id: 'dom-quixote-rj',
    title: 'Dom Quixote: o cavaleiro sonhador',
    artist: 'Cia. Teatro do Cais',
    category: 'teatro',
    city: 'Rio de Janeiro',
    venue: 'Teatro Atlântico',
    daysFromNow: 6,
    time: '20:00',
    description:
      'Releitura bem-humorada do clássico de Cervantes, com música ao vivo e cenografia que se transforma diante do público.',
    poster: '🎭',
    accent: 'linear-gradient(135deg, #d97706, #b91c1c)',
    ageRating: '12 anos',
    durationMinutes: 100,
    occupancy: 0.3,
    layout: 'teatro',
    basePrice: 9000,
  },
  {
    id: 'riso-solto-bh',
    title: 'Riso Solto — noite de stand-up',
    artist: 'Marina Prado e convidados',
    category: 'standup',
    city: 'Belo Horizonte',
    venue: 'Clube da Esquina Comedy',
    daysFromNow: 9,
    time: '22:00',
    description:
      'Quatro comediantes mineiros em uma noite de histórias do cotidiano, crônicas de trânsito e muita improvisação com a plateia.',
    poster: '🎤',
    accent: 'linear-gradient(135deg, #2563eb, #db2777)',
    ageRating: '16 anos',
    durationMinutes: 90,
    occupancy: 0.55,
    layout: 'clube',
    basePrice: 6000,
  },
  {
    id: 'festival-maresia-rec',
    title: 'Festival Maresia 2027',
    artist: 'Line-up com 12 artistas',
    category: 'festival',
    city: 'Recife',
    venue: 'Arena Capibaribe',
    daysFromNow: 21,
    time: '16:00',
    description:
      'Dois palcos, frevo, manguebeat e música eletrônica à beira do rio. Área de alimentação com chefs locais.',
    poster: '🌊',
    accent: 'linear-gradient(135deg, #0891b2, #16a34a)',
    ageRating: '18 anos',
    durationMinutes: 480,
    occupancy: 0.6,
    layout: 'arena',
    basePrice: 22000,
  },
  {
    id: 'circo-estrelas-cwb',
    title: 'Circo das Estrelas',
    artist: 'Trupe Lua Cheia',
    category: 'infantil',
    city: 'Curitiba',
    venue: 'Teatro Guaíra Mirim',
    daysFromNow: 12,
    time: '15:00',
    description:
      'Espetáculo de circo contemporâneo para toda a família, com malabares, acrobacias aéreas e palhaços.',
    poster: '🎪',
    accent: 'linear-gradient(135deg, #f59e0b, #ec4899)',
    ageRating: 'Livre',
    durationMinutes: 70,
    occupancy: 0.25,
    layout: 'teatro',
    basePrice: 7000,
  },
  {
    id: 'samba-de-raiz-sp',
    title: 'Roda de Samba de Raiz',
    artist: 'Grupo Pé de Moleque',
    category: 'show',
    city: 'São Paulo',
    venue: 'Casa Vila Madalena',
    daysFromNow: 1,
    time: '20:30',
    description:
      'Clássicos de Cartola, Dona Ivone Lara e Paulinho da Viola numa roda intimista com mesas próximas ao palco.',
    poster: '🥁',
    accent: 'linear-gradient(135deg, #16a34a, #ca8a04)',
    ageRating: '18 anos',
    durationMinutes: 150,
    occupancy: 0.7,
    layout: 'clube',
    basePrice: 5000,
  },
  {
    id: 'orquestra-pop-poa',
    title: 'Orquestra Pop: trilhas do cinema',
    artist: 'Orquestra Sinfônica do Sul',
    category: 'show',
    city: 'Porto Alegre',
    venue: 'Auditório Guaíba',
    daysFromNow: 35,
    time: '19:30',
    description:
      'Temas de filmes e games executados por 60 músicos, com telão sincronizado e regência convidada.',
    poster: '🎻',
    accent: 'linear-gradient(135deg, #1e3a8a, #7c3aed)',
    ageRating: 'Livre',
    durationMinutes: 110,
    occupancy: 0.35,
    layout: 'teatro',
    basePrice: 12000,
  },
  {
    id: 'hamlet-sp',
    title: 'Hamlet — ser ou não ser',
    artist: 'Companhia Paulistana de Teatro',
    category: 'teatro',
    city: 'São Paulo',
    venue: 'Teatro Bela Vista',
    daysFromNow: 48,
    time: '21:00',
    description:
      'Montagem contemporânea da tragédia de Shakespeare, ambientada em uma corporação moderna.',
    poster: '💀',
    accent: 'linear-gradient(135deg, #111827, #b91c1c)',
    ageRating: '14 anos',
    durationMinutes: 140,
    occupancy: 0.2,
    layout: 'teatro',
    basePrice: 11000,
  },
  {
    id: 'stand-up-rj',
    title: 'Carioca da Gema — comédia',
    artist: 'Bruno Lessa',
    category: 'standup',
    city: 'Rio de Janeiro',
    venue: 'Comedy Club Botafogo',
    daysFromNow: 16,
    time: '21:30',
    description:
      'Novo solo de Bruno Lessa sobre praia, calor de 40 graus e a vida em apartamento conjugado.',
    poster: '😂',
    accent: 'linear-gradient(135deg, #f97316, #2563eb)',
    ageRating: '16 anos',
    durationMinutes: 80,
    occupancy: 0.5,
    layout: 'clube',
    basePrice: 7000,
  },
  {
    id: 'festival-serra-bh',
    title: 'Festival Serra Sonora',
    artist: 'Line-up com 8 artistas',
    category: 'festival',
    city: 'Belo Horizonte',
    venue: 'Mineirão Eventos',
    daysFromNow: 75,
    time: '14:00',
    description:
      'Rock, MPB e indie em um dia inteiro de música ao ar livre, com food trucks e feira de vinil.',
    poster: '⛰️',
    accent: 'linear-gradient(135deg, #059669, #7c3aed)',
    ageRating: '16 anos',
    durationMinutes: 540,
    occupancy: 0.4,
    layout: 'arena',
    basePrice: 19000,
  },
];

/** Monta a data ISO local somando dias a partir da data-base. */
function eventDate(base: Date, daysFromNow: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + daysFromNow, h, m);
  return d.toISOString();
}

/**
 * Gera o catálogo com datas relativas a `base`, para que a vitrine
 * sempre mostre eventos futuros.
 */
export function buildEvents(base: Date): TicketEvent[] {
  return SEEDS.map(({ daysFromNow, time, layout, basePrice, ...seed }) => ({
    ...seed,
    date: eventDate(base, daysFromNow, time),
    sectors: LAYOUTS[layout](basePrice),
  })).sort((a, b) => a.date.localeCompare(b.date));
}
