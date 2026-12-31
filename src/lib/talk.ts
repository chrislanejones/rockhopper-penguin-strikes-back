import { office } from '../state/store'

/** One line on the strip. No `who` is narration. */
interface Line {
  who?: 'you' | 'him'
  text: string
}

/**
 * What the two of them say in the car, one exchange a ride, in turn. It goes
 * along the bottom of the screen on the same strip everything else she says
 * does, a line at a time, with who is talking in front of it.
 */
const TALKS: Line[][] = [
  [
    { text: 'He does not look up from the panel. Nobody does, in here.' },
    { who: 'you', text: 'Thirty seconds of your time?' },
    { who: 'him', text: 'I have until fourteen.' },
    { who: 'you', text: 'This car does not go to fourteen.' },
    { who: 'him', text: 'Then take a minute.' },
    { who: 'you', text: 'I find keys. I open safes. I make the gala by six-thirty.' },
    { who: 'him', text: 'Put that on a card. Nobody on 23 makes the gala.' },
  ],
  [
    { text: 'Same man. Same finger on 14.' },
    { who: 'you', text: 'They say the Thames is high this week.' },
    { who: 'him', text: 'Only below the bridge.' },
    { who: 'you', text: 'So you are my contact.' },
    { who: 'him', text: 'I am waiting for fourteen.' },
    { who: 'you', text: 'Nothing goes to fourteen.' },
    { who: 'him', text: 'Then I am your contact.' },
  ],
  [
    { text: 'He has not moved an inch since the last ride.' },
    { who: 'you', text: "Settle something. The men's room on 23." },
    { who: 'him', text: 'Do not go in there.' },
    { who: 'you', text: 'Too late.' },
    { who: 'him', text: 'Then you know why I ride the lift all day.' },
    { who: 'you', text: 'Waiting for fourteen?' },
    { who: 'him', text: 'Fourteen has a lock on the door. And soap.' },
  ],
]

/** The next exchange. Moves on once one has started, so a step in and straight out does not use one up. */
let talk = 0

/** How long a line stays up: long enough to read it twice. */
const readFor = (text: string) => Math.min(5200, Math.max(2400, 1300 + text.length * 55))
/** The strip goes down between lines, so a new speaker reads as a new line. */
const GAP = 350
/** A beat after she steps in before anyone talks. */
const LEAD = 900

/** What stops the exchange on the strip, while one is. */
let current: (() => void) | null = null

/**
 * Start the next exchange on the strip. Returns what stops it: the timers
 * go, and the line that is up comes down, so a pressed button or a step out
 * of the car ends the conversation mid-sentence, the way it would.
 *
 * There is only ever one exchange going. Two things start them — stepping
 * into the car (LiftControl.tsx) and Space on him (Passenger.tsx) — so a new
 * one stops the old, and what this returns stops whichever one is running,
 * not just the one it started. That way LiftControl's step-out stops a
 * conversation Space began, too.
 *
 * `still` is asked before each line: when it says no, the exchange stops
 * there. Space on him can start one while LiftControl is holding no stop
 * (she rode in, so never stepped in), and this is how that one still ends
 * when she leaves. `lead` is the beat before the first line.
 */
export function startTalk(still: () => boolean = () => true, lead = LEAD): () => void {
  stopTalk()
  const lines = TALKS[talk % TALKS.length]
  const timers: ReturnType<typeof setTimeout>[] = []
  let said = ''
  let at = lead
  const stop = () => {
    timers.forEach(clearTimeout)
    if (said) office().clearHint(said)
    if (current === stop) current = null
  }
  for (const l of lines) {
    const ms = readFor(l.text)
    timers.push(
      setTimeout(() => {
        if (!still()) return stop()
        if (!said) talk++
        said = l.text
        office().showHint(l.text, ms, l.who)
      }, at),
    )
    at += ms + GAP
  }
  // the last line is down: nothing is being said any more
  timers.push(
    setTimeout(() => {
      if (current === stop) current = null
    }, at),
  )
  current = stop
  return stopTalk
}

/** Stop whatever exchange is going, if one is. */
export function stopTalk() {
  current?.()
}

/** Whether an exchange is going, its opening beat included. */
export const talking = () => current !== null
