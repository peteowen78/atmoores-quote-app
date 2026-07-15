// Seed data + price book for the AT Moores quote app prototype.
// All prices are illustrative UK figures. Labour is charged at £48/hr.

export const LABOUR_RATE = 48 // £ per hour

export const CATEGORIES = [
  'Sockets & Switches',
  'Lighting',
  'Consumer Units & Testing',
  'EV & Outdoor',
]

// materials = £ materials cost, labour = minutes on site
export const PRICE_BOOK = [
  // Sockets & Switches
  { id: 'ss1', cat: 'Sockets & Switches', name: 'Replace double socket (like-for-like)', materials: 6, labour: 30 },
  { id: 'ss2', cat: 'Sockets & Switches', name: 'New double socket — spur from ring main', materials: 14, labour: 90 },
  { id: 'ss3', cat: 'Sockets & Switches', name: 'Double socket with USB-C charging', materials: 18, labour: 35 },
  { id: 'ss4', cat: 'Sockets & Switches', name: 'Replace light switch (1–2 gang)', materials: 5, labour: 25 },
  { id: 'ss5', cat: 'Sockets & Switches', name: 'Install dimmer switch (LED compatible)', materials: 22, labour: 35 },
  { id: 'ss6', cat: 'Sockets & Switches', name: 'Move socket to new position', materials: 16, labour: 120 },

  // Lighting
  { id: 'li1', cat: 'Lighting', name: 'Fire-rated LED downlight (per fitting)', materials: 14, labour: 45 },
  { id: 'li2', cat: 'Lighting', name: 'Replace pendant with customer fitting', materials: 10, labour: 40 },
  { id: 'li3', cat: 'Lighting', name: 'Bathroom ceiling light — IP65 rated', materials: 28, labour: 60 },
  { id: 'li4', cat: 'Lighting', name: 'Outdoor PIR security floodlight', materials: 35, labour: 90 },
  { id: 'li5', cat: 'Lighting', name: 'Under-cabinet LED strip (kitchen run)', materials: 45, labour: 90 },
  { id: 'li6', cat: 'Lighting', name: 'New lighting circuit (per room)', materials: 60, labour: 240 },

  // Consumer Units & Testing
  { id: 'cu1', cat: 'Consumer Units & Testing', name: 'Consumer unit upgrade — 10-way, dual RCD + SPD', materials: 185, labour: 360 },
  { id: 'cu2', cat: 'Consumer Units & Testing', name: 'EICR — electrical condition report (3-bed)', materials: 0, labour: 210 },
  { id: 'cu3', cat: 'Consumer Units & Testing', name: 'Fault finding (first hour)', materials: 0, labour: 60 },
  { id: 'cu4', cat: 'Consumer Units & Testing', name: 'Mains smoke / heat alarm, interlinked (each)', materials: 42, labour: 60 },
  { id: 'cu5', cat: 'Consumer Units & Testing', name: 'Main bonding upgrade — gas & water', materials: 30, labour: 120 },
  { id: 'cu6', cat: 'Consumer Units & Testing', name: 'Minor works certificate', materials: 0, labour: 20 },

  // EV & Outdoor
  { id: 'ev1', cat: 'EV & Outdoor', name: '7kW EV charger — supply & install', materials: 520, labour: 300 },
  { id: 'ev2', cat: 'EV & Outdoor', name: 'EV charger install (customer-supplied unit)', materials: 85, labour: 240 },
  { id: 'ev3', cat: 'EV & Outdoor', name: 'Outdoor double socket — IP66 rated', materials: 24, labour: 90 },
  { id: 'ev4', cat: 'EV & Outdoor', name: 'SWA armoured cable run (per 10m)', materials: 48, labour: 120 },
  { id: 'ev5', cat: 'EV & Outdoor', name: 'Garden office / shed supply (up to 20m)', materials: 180, labour: 420 },
  { id: 'ev6', cat: 'EV & Outdoor', name: 'Hot tub connection — isolator + RCD', materials: 95, labour: 240 },
]

export function unitPrice(item) {
  return Math.round(item.materials + (item.labour / 60) * LABOUR_RATE)
}

export const STATUS_META = {
  Draft: { color: '#9B9B9D', label: 'Draft' },
  Sent: { color: '#2A5090', label: 'Sent' },
  Viewed: { color: '#E8A013', label: 'Viewed' },
  Accepted: { color: '#16A34A', label: 'Accepted' },
}

function bookLine(id, qty) {
  const item = PRICE_BOOK.find((p) => p.id === id)
  return { id: item.id, name: item.name, qty, price: unitPrice(item) }
}

export const SEED_QUOTES = [
  {
    id: 'Q-1041',
    customer: 'Sarah Bennett',
    email: 'sarah.bennett@btinternet.com',
    address: '14 Weaver Close, Northwich, CW9 5QT',
    jobTitle: 'Kitchen lighting & socket upgrade',
    status: 'Accepted',
    date: '2026-07-03',
    acceptedDate: '2026-07-08',
    items: [bookLine('li1', 6), bookLine('ss3', 4), bookLine('li5', 1), bookLine('cu6', 1)],
  },
  {
    id: 'Q-1042',
    customer: 'David Okafor',
    email: 'd.okafor@gmail.com',
    address: '3 Beech Grove, Knutsford, WA16 8DL',
    jobTitle: 'EV charger installation',
    status: 'Sent',
    date: '2026-07-10',
    items: [bookLine('ev1', 1), bookLine('ev4', 1)],
  },
  {
    id: 'Q-1043',
    customer: 'Lynn & Peter Cartwright',
    email: 'cartwrights88@sky.com',
    address: '88 London Road, Davenham, CW9 8HL',
    jobTitle: 'Consumer unit replacement & EICR',
    status: 'Viewed',
    date: '2026-07-11',
    items: [bookLine('cu1', 1), bookLine('cu2', 1), bookLine('cu5', 1), bookLine('cu4', 3)],
  },
  {
    id: 'Q-1044',
    customer: 'James Whittaker',
    email: 'jwhittaker74@outlook.com',
    address: '12 Sandiway Lane, Antrobus, CW9 6JB',
    jobTitle: 'Garden office power supply',
    status: 'Draft',
    date: '2026-07-14',
    items: [bookLine('ev5', 1), bookLine('ev3', 2), bookLine('li4', 1)],
  },
]

export function quoteTotals(quote) {
  const raw = quote.items.reduce((s, l) => s + l.price * l.qty, 0)
  const adjust = quote.adjust || 0 // percentage, negative = discount
  const adjAmount = (raw * adjust) / 100
  const net = raw + adjAmount
  const vat = net * 0.2
  return { raw, adjust, adjAmount, net, vat, gross: net + vat }
}

export const gbp = (n) =>
  n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 })

export const gbp0 = (n) =>
  n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
