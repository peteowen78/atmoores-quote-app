// Turns a spoken (or typed) request into quote fields.
// e.g. "Quote for Helen Price at 5 Chapel Lane Weaverham, fit six downlights
//       and two USB sockets, with ten percent discount"

const NUM_WORDS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, dozen: 12,
}

// Spoken phrases that identify each price-book item. Listed most-specific
// first so e.g. "replace double socket" wins over plain "double socket".
const ITEM_KEYWORDS = [
  ['ss1', ['replace double socket', 'change double socket', 'swap double socket']],
  ['ss3', ['usb socket', 'usb-c socket', 'usb charging socket', 'socket with usb']],
  ['ss6', ['move socket', 'move a socket', 'relocate socket']],
  ['ss2', ['double socket', 'new socket', 'extra socket']],
  ['ss5', ['dimmer']],
  ['ss4', ['light switch']],
  ['li3', ['bathroom light', 'bathroom ceiling light']],
  ['li4', ['security light', 'floodlight', 'flood light', 'pir light']],
  ['li5', ['under cabinet', 'under-cabinet', 'cabinet lighting']],
  ['li6', ['lighting circuit']],
  ['li1', ['downlight', 'down light', 'spotlight', 'spot light']],
  ['li2', ['pendant']],
  ['cu1', ['consumer unit', 'fuse board', 'fuseboard', 'fuse box', 'fusebox']],
  ['cu2', ['eicr', 'condition report', 'electrical report']],
  ['cu3', ['fault finding', 'fault-finding']],
  ['cu4', ['smoke alarm', 'heat alarm', 'smoke detector']],
  ['cu5', ['bonding']],
  ['cu6', ['minor works']],
  ['ev1', ['ev charger', 'car charger', 'charge point', 'chargepoint']],
  ['ev3', ['outdoor socket', 'garden socket', 'outside socket']],
  ['ev4', ['armoured cable', 'armored cable', 'swa']],
  ['ev5', ['garden office', 'garden room', 'shed supply']],
  ['ev6', ['hot tub']],
]

const titleCase = (s) =>
  s.trim().split(/\s+/).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')

const toNumber = (word) => {
  if (word in NUM_WORDS) return NUM_WORDS[word]
  const n = parseInt(word, 10)
  return isNaN(n) ? null : n
}

export function parseVoiceCommand(raw) {
  const t = ` ${raw.toLowerCase().replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim()} `
  const result = { items: [] }

  // Percentage discount / uplift
  const pct = t.match(/(?: of | by | )([a-z0-9]+) ?(?:per ?cent|percent|%)/)
  if (pct) {
    const n = toNumber(pct[1])
    if (n != null) {
      if (/(discount|off |cheaper|reduction|reduce|money off)/.test(t)) result.adjust = -n
      else if (/(increase|uplift|extra|surcharge|on top|premium|more)/.test(t)) result.adjust = n
    }
  }

  // "for <name> at <address>"
  const nm = t.match(/ for ([a-z][a-z' -]{2,40}?)(?= at | add | fit | install | with |$)/)
  if (nm) result.customer = titleCase(nm[1])

  const ad = t.match(/ at ([a-z0-9][a-z0-9' -]{3,60}?)(?= add | fit | install | supply | with | apply | give | and fit | then |$)/)
  if (ad) result.address = titleCase(ad[1])

  // Price-book items, with an optional quantity spoken just before the item
  const claimed = []
  for (const [id, keywords] of ITEM_KEYWORDS) {
    for (const kw of keywords) {
      const idx = t.indexOf(` ${kw}`)
      if (idx === -1) continue
      const overlaps = claimed.some(([s, e]) => idx < e && idx + kw.length + 1 > s)
      if (overlaps) continue
      claimed.push([idx, idx + kw.length + 1])
      const before = t.slice(0, idx).trim().split(' ')
      const qty = toNumber(before[before.length - 1]) ?? 1
      result.items.push({ id, qty: Math.max(1, Math.min(50, qty)) })
      break
    }
  }

  return result
}
