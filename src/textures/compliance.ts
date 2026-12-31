import { canvasTex, lazy } from '../lib/canvasTex'

/** One panel of the workplace poster: colored header, then the copy under it. */
interface Panel {
  title: string
  sub?: string
  color: string
  /**
   * The few lines anyone actually reads, set as real type under the header.
   * Kept short and written for this office: paraphrase, not statute, and not
   * lifted from any official poster.
   */
  lines?: string[]
  /** Roughly how many ruled lines of small print follow the real ones. */
  density: number
  /** The one figure set big at the foot of the panel, with its caption. */
  figure?: { big: string; caption: string }
}

/*
  Rates are the April 2026 ones, which is when a UK office reprints this. The
  scene is London, so it is pounds, the 48-hour week and employer's
  liability, and the last panel sends you to the same assembly point the fire
  notice on this board does.
*/
const PANELS: Panel[] = [
  {
    title: 'HEALTH AND SAFETY LAW',
    sub: 'What you need to know',
    color: '#0b5d56',
    lines: ['Everyone at work has a', 'part to play in keeping', 'this workplace safe.'],
    density: 9,
  },
  {
    title: 'YOUR EMPLOYER MUST',
    color: '#0b5d56',
    lines: ['Assess the risks of the job', 'Train you to work safely', 'Provide safe equipment', 'Consult you on safety', 'Not charge you for any of it'],
    density: 7,
  },
  {
    title: 'YOU MUST',
    color: '#0b5d56',
    lines: ['Follow the training given', 'Look out for colleagues', 'Report hazards and injuries', 'Never misuse safety kit'],
    density: 8,
  },
  {
    title: 'NATIONAL LIVING WAGE',
    sub: 'Workers aged 21 and over',
    color: '#1d4e89',
    lines: ['Minimum hourly rate before', 'tax and deductions.'],
    density: 4,
    figure: { big: '£12.71', caption: 'PER HOUR' },
  },
  {
    title: 'NATIONAL MINIMUM WAGE',
    sub: 'Workers aged 18 to 20',
    color: '#1d4e89',
    lines: ['Apprentice and under-18', 'rates: ask Human Resources.'],
    density: 4,
    figure: { big: '£10.85', caption: 'PER HOUR' },
  },
  {
    title: 'WORKING TIME',
    sub: 'Hours, breaks and holiday',
    color: '#5b3a8c',
    lines: ['20 min break in a 6 hr day', '11 hrs rest between shifts', '5.6 weeks paid holiday'],
    density: 3,
    figure: { big: '48 HRS', caption: 'AVERAGE PER WEEK' },
  },
  {
    title: "EMPLOYER'S LIABILITY INSURANCE",
    sub: 'Certificate of cover',
    color: '#37474f',
    lines: ['This employer is insured', 'against injury or illness', 'caused to staff at work.', 'Certificate held at reception.'],
    density: 3,
  },
  {
    title: 'FIRST AID',
    sub: 'Kit and first aiders',
    color: '#1b7a3a',
    lines: ['Kit: on the break-room counter', 'First aiders: see reception', 'Record every injury in', 'the accident book.'],
    density: 3,
  },
  {
    title: 'FIRE ASSEMBLY POINT',
    sub: 'Parliament Green',
    color: '#1b7a3a',
    lines: ['Leave by the stairs.', 'Do not use the lift.', 'Do not go back in until', 'the warden says so.'],
    density: 2,
  },
]

/** Greedy word wrap at the current font. */
function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = []
  let line = ''
  text.split(' ').forEach((word) => {
    const next = line ? line + ' ' + word : word
    if (line && g.measureText(next).width > max) {
      lines.push(line)
      line = word
    } else line = next
  })
  lines.push(line)
  return lines
}

/**
 * The workplace notices poster: health and safety, pay, hours, insurance.
 *
 * It was an American all-in-one (minimum wage in dollars, OSHA, FMLA,
 * USERRA), which made no sense once the office moved to London. This is the
 * UK equivalent, written for this board rather than copied from an official
 * one: same grid, same register, its own words.
 *
 * Drawn the way you actually perceive one. The headings and the first few
 * lines are real type, because those are what your eye lands on; everything
 * after them is ruled lines standing in for small print nobody reads.
 * Lettering nine panels of regulation at this size would be illegible anyway,
 * and slower.
 */
export const laborLawPosterTex = lazy(() =>
  canvasTex(660, 960, (g, w, h) => {
    g.fillStyle = '#fdfcf7'
    g.fillRect(0, 0, w, h)

    // masthead
    g.fillStyle = '#0b5d56'
    g.fillRect(0, 0, w, 92)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.font = 'bold 30px Helvetica, Arial, sans-serif'
    g.fillText('HEALTH AND SAFETY LAW', w / 2, 40)
    g.font = 'bold 22px Helvetica, Arial, sans-serif'
    g.fillText('AND YOUR RIGHTS AT WORK', w / 2, 72)
    g.fillStyle = '#f2b705'
    g.fillRect(0, 92, w, 8)
    g.fillStyle = '#333333'
    g.font = 'bold 13px Helvetica, Arial, sans-serif'
    g.fillText('DISPLAYED WHERE EVERY MEMBER OF STAFF CAN READ IT', w / 2, 118)

    // panel grid, three across
    const cols = 3
    const gx = 14
    const gy = 132
    const pw = (w - gx * 2 - 12 * (cols - 1)) / cols
    const ph = 244

    PANELS.forEach((p, i) => {
      const cx = gx + (i % cols) * (pw + 12)
      const cy = gy + Math.floor(i / cols) * (ph + 12)

      g.fillStyle = '#ffffff'
      g.fillRect(cx, cy, pw, ph)
      g.strokeStyle = '#c9c6bd'
      g.lineWidth = 1.5
      g.strokeRect(cx, cy, pw, ph)

      // Wrap the heading first: the bar has to be sized to the number of
      // lines, or a two-line title lands on top of its own subtitle.
      g.font = 'bold 13px Helvetica, Arial, sans-serif'
      const titleLines = wrap(g, p.title, pw - 16).slice(0, 2)
      const headerH = 20 + titleLines.length * 14 + (p.sub ? 14 : 0)

      g.fillStyle = p.color
      g.fillRect(cx, cy, pw, headerH)
      g.fillStyle = '#ffffff'
      g.textAlign = 'center'
      titleLines.forEach((l, k) => g.fillText(l, cx + pw / 2, cy + 17 + k * 14))
      if (p.sub) {
        g.font = 'italic 10px Helvetica, Arial, sans-serif'
        g.fillText(p.sub, cx + pw / 2, cy + headerH - 6)
      }

      // The panels with a big figure keep their foot clear for it, so the
      // small print stops short instead of running underneath the number.
      const floor = cy + ph - (p.figure ? 62 : 26)

      // the lines people read, as real type
      g.textAlign = 'left'
      g.font = '11px Helvetica, Arial, sans-serif'
      g.fillStyle = '#222222'
      let y = cy + headerH + 18
      p.lines?.forEach((l) => {
        if (y > floor) return
        g.fillText(l, cx + 10, y)
        y += 15
      })

      // then the small print, as ruled lines
      y += p.lines ? 2 : -6
      for (let k = 0; k < p.density; k++) {
        if (y > floor) break
        g.fillStyle = '#8b8b8b'
        g.fillRect(cx + 10, y, (pw - 24) * (0.55 + Math.random() * 0.42), 3.4)
        y += 13
      }

      // the bit everyone actually looks at
      if (p.figure) {
        g.fillStyle = p.color
        g.textAlign = 'center'
        g.font = 'bold 30px Helvetica, Arial, sans-serif'
        g.fillText(p.figure.big, cx + pw / 2, cy + ph - 30)
        g.font = '10px Helvetica, Arial, sans-serif'
        g.fillStyle = '#555555'
        g.fillText(p.figure.caption, cx + pw / 2, cy + ph - 15)
      }

      // A green cross on the first aid panel and a running-to-the-point
      // arrow sign on the assembly panel: the two symbols people look for.
      if (p.title === 'FIRST AID') {
        const s = 46
        const fx = cx + pw / 2 - s / 2
        const fy = cy + ph - s - 14
        g.fillStyle = p.color
        g.fillRect(fx, fy, s, s)
        g.fillStyle = '#ffffff'
        g.fillRect(fx + s * 0.38, fy + s * 0.15, s * 0.24, s * 0.7)
        g.fillRect(fx + s * 0.15, fy + s * 0.38, s * 0.7, s * 0.24)
      }
      if (p.title === 'FIRE ASSEMBLY POINT') {
        // Four arrows closing on a dot: a generic "gather here," drawn for
        // this poster rather than traced from any standard sign.
        const s = 60
        const ax = cx + pw / 2
        const ay = cy + ph - s / 2 - 12
        g.fillStyle = p.color
        g.fillRect(ax - s / 2, ay - s / 2, s, s)
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.arc(ax, ay, 6, 0, Math.PI * 2)
        g.fill()
        for (let k = 0; k < 4; k++) {
          g.save()
          g.translate(ax, ay)
          g.rotate((k * Math.PI) / 2)
          g.fillRect(-2, -s / 2 + 6, 4, 10)
          g.beginPath()
          g.moveTo(-6, -s / 2 + 15)
          g.lineTo(6, -s / 2 + 15)
          g.lineTo(0, -s / 2 + 22)
          g.closePath()
          g.fill()
          g.restore()
        }
      }
      if (p.title.startsWith("EMPLOYER'S")) {
        // a little certificate with a seal, which is what this panel is
        // really saying: the paper exists, and it is in date
        const cw = pw - 50
        const chh = 44
        const ccx = cx + 25
        const ccy = cy + ph - chh - 16
        g.strokeStyle = p.color
        g.lineWidth = 1.5
        g.strokeRect(ccx, ccy, cw, chh)
        g.fillStyle = '#9a9a9a'
        g.fillRect(ccx + 8, ccy + 10, cw * 0.55, 3)
        g.fillRect(ccx + 8, ccy + 20, cw * 0.45, 3)
        g.fillRect(ccx + 8, ccy + 30, cw * 0.5, 3)
        g.fillStyle = '#b8860b'
        g.beginPath()
        g.arc(ccx + cw - 18, ccy + chh / 2, 11, 0, Math.PI * 2)
        g.fill()
      }
    })

    // footer
    g.fillStyle = '#555555'
    g.textAlign = 'left'
    g.font = '11px Helvetica, Arial, sans-serif'
    g.fillText('Rates from April 2026  ·  Facilities, Parliament of Inaccessible Island', 16, h - 14)
    g.textAlign = 'right'
    g.fillText('Do not remove or deface', w - 16, h - 14)
  }),
)

/**
 * A single notice, typeset like the official ones around it.
 *
 * Same header bar, same all-caps, same "post conspicuously" register — which
 * is what makes an unofficial one funny rather than obviously fake.
 */
export function noticeTex(opts: {
  header: string
  headerColor?: string
  lines: string[]
  /** The one line that gets set big. */
  emphasis?: string
  footer?: string
}) {
  return canvasTex(440, 570, (g, w, h) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#111111'
    g.lineWidth = 3
    g.strokeRect(10, 10, w - 20, h - 20)

    g.fillStyle = opts.headerColor ?? '#0d3b66'
    g.fillRect(10, 10, w - 20, 62)
    g.fillStyle = '#ffffff'
    g.textAlign = 'center'
    g.font = 'bold 27px Helvetica, Arial, sans-serif'
    g.fillText(opts.header, w / 2, 51)

    let y = 118
    if (opts.emphasis) {
      g.fillStyle = '#111111'
      g.font = 'bold 30px Helvetica, Arial, sans-serif'
      // wrap the emphasis line
      const words = opts.emphasis.split(' ')
      let line = ''
      const lines: string[] = []
      words.forEach((word) => {
        const next = line ? line + ' ' + word : word
        if (g.measureText(next).width > w - 60) {
          lines.push(line)
          line = word
        } else line = next
      })
      lines.push(line)
      lines.forEach((l) => {
        g.fillText(l, w / 2, y)
        y += 38
      })
      y += 18
    }

    g.fillStyle = '#333333'
    g.font = '17px Helvetica, Arial, sans-serif'
    opts.lines.forEach((l) => {
      g.fillText(l, w / 2, y)
      y += 26
    })

    if (opts.footer) {
      g.fillStyle = '#8a1c1c'
      g.font = 'bold 14px Helvetica, Arial, sans-serif'
      g.fillText(opts.footer, w / 2, h - 32)
    }
  })
}
