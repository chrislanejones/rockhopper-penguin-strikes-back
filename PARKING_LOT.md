# Parking lot

Adjacent problems noticed during a session, parked here rather than put in
the diff.

## Performance (from the 2026-08-29 frame-rate session)

- **Skyline as instances.** `City.tsx` is ~130 towers, each with its own
  window texture and two materials — about 330 draw calls and 260 materials
  for the view out of the glass. One `<Instances>` for the bodies (window UVs
  from the instance scale in a small `onBeforeCompile`, haze fade as instance
  colour) and three more for roofs, antennas and cones would make it ~5.
- **No occlusion culling.** Looking south from mid-suite draws ~2,600 calls,
  because everything behind the partitions is inside the frustum. The
  remaining big lever is merging static geometry per material (books, binders,
  partitions, desks). It cuts against the one-mesh-per-thing JSX style, so it
  wants a decision, not a quiet refactor.
- **Book spines** are ~184 separate 64×128/64×256 textures and materials.
  A single atlas would drop them to one material.
- **`Box` casts shadows by default.** 587 casters go into the sun's map;
  most are under a ceiling the sun does not pass. Either a casting slab over
  the suite (and the room gets darker, as the Lighting comment intends) or
  `cast={false}` on the small stuff.

## B2 (from the 2026-08-29/30 session)

- **Ride the lift to B1 in a real browser.** The three-stop cycle (call opens, car buttons choose,
  y jumps to 8 at the flip) is Node-verified for the walk model only; the state machine and the
  serve-gated doors have never been exercised live.
- **Walk the inset box stair in a real browser.** Node-verified heights (again after the
  2026-08-31 reversal), colliders reviewed by construction, but the in-browser walk never
  completed (hidden-tab freeze). Either arm, **lobby end**: a 4 ft doorway in the wall at the
  stair's foot, boxes climbing toward the stage.
- **Arched niches under the boxes** (the Carolina has them) — decorative only.
- **Plan doc** `docs/plans/b2-theatre.md` describes the first layout; the built one differs
  (dinner tables, U balcony, stepped boxes). Rewrite or retire.

## Elevator and broadcast (from the 2026-09-03 session)

- **Light the 14 button.** The other passenger's finger is on it; the puck could stay lit orange
  as if he pressed and the car ignored him. Small change in `CarButton` (Elevator.tsx).
- **Space on the passenger, live.** His three lines use the speaker's `useOpenable` pattern but
  were never fired from a real browser — the automation tab refuses pointer lock.
- **The side TVs face the house only.** From the boards you cannot see yourself on them; the
  confidence monitor over the mezzanine doors is what the speaker sees. Fine, but noted.

## People (from the 2026-09-18 session)

- **Her body draws until her first reach.** `registerRig` ends with `shown = false` but never turns
  the body materials' colour writes off, and `show()` returns early when nothing changed — so from
  boot, looking down shows her chest and jacket, and that stops after the first reach/carry ends.
  Either a nice accident or a bug; it wants a decision, not a quiet fix (`lib/avatar.ts`).
- **The studio's badge is blank.** `/studio.html` loads the GLB without `registerRig`, so the IITS
  badge is never painted there. Export `badgeTex` or paint it in the studio.
- **Her hair is rigid.** The fall and the two front locks hang off `Head`, so they swing with the
  look pitch: look down at a mirror and the back of her hair lifts off her jacket. Same as before
  the rebuild, more noticeable now that the hair is longer.
- **The men share a body below the neck** (`people/parts.tsx`: legs, oxfords, badge, fingers). A
  third standing man would want the torso strips (`strip()` in Passenger/Speaker) pulled out too.

## Docs (from the 2026-09-18 session)

- **README is a month behind.** Only the avatar section and the tree were fixed today. Still wrong:
  "the button does nothing" (the lift runs to B1/B2), Space also jumps, Storage 2301 dimensions,
  "Seven image files" (13 now; table and totals stale), Layout tree missing b2/, state/, studio/.
- **US-English sweep.** README (labour, colour, randomised), this file (colour), and
  `docs/plans/b2-theatre.md` (centre). The new people code was swept on the day.
- **No `engines` field.** `pnpm build:avatar` needs Node >= 22.18 (ADR-002); package.json does not say so.

## The watch (from the 09-21-2026 session)

- **British spellings came in with the watch PR.** `coloured` in `Watch.tsx`, `styles.css` and
  the README's watch section. House rule is US English; fix them in one pass, not piecemeal.
- **Start card still says "time, calendar, every key"** for the arrow keys. True, but the watch
  has four pages now. Naming all four wrapped the row onto a second line, so it was left alone.
  (2026-09-21: now "time, keys, lift camera", which fits on one line.)

## Watch rendezvous page (from the 2026-09-21 session)

- **Ride hints may sit under the blackout.** `.blackout` comes after `.hint` in `Hud.tsx`, so a
  line shown as the car goes dark ("Going down. The theatre is being built on the way…") could be
  covered for the whole ride. Not checked in a browser.
- **Her department disagrees with itself.** Her badge says Fiscal Services, Suite 2310; the car
  directory says 23 is Web Services; the watch says Suite 2300. The new dialogue names neither.
- **Space on him in person still gets the old three lines.** The conversation only runs through
  the watch. Running the same exchanges when she presses Space on him in the car is a small follow-up.


## Island version (from the 09-24-2026 session)

Main is now the Parliament of Inaccessible Island's London office; the
Virginia version lives on the private `state-of-va` branch. The public repo is
`rockhopper-penguin-strikes-back`, synced from main by `git archive`.

- **Walk it in a real browser.** Nothing added this session has been seen
  live: Chrome on the Windows side could not reach the WSL dev server. Check
  the Walkie-Talkie from the window, the Gatekeeper in the lift lobby, the
  1817 page on the B2 mezzanine (0.57 ft taller than the frame it replaced —
  ceiling clearance), the Oliva and albatross mosaics, the loneliest-house
  print in storage, the torn Happy Feet cover, the biscuit tins, the kettle,
  the coffee notice, the 1961 stamp, the Queen Mary's Peak model, the family
  annuals, and the rubber rail. Also check nothing floats where the ideas bin
  and the Greenville poster were.
- **Labor-law poster** is still a US federal-and-state poster in dollars
  (OSHA, FMLA, USERRA). For London it wants redoing as a UK workplace poster.
- **The British food cart** has its new plate but is still the Conestoga
  wagon model.
- **Drawn placeholders waiting for real images** (`src/textures/island.ts`):
  the island and Parliament flags, the agency sign, the IITS banner.
- **The wall calendar sits inside the splashback.** It is at x = RX0 + 0.03,
  y 5.2, z 6.4, which is within the splashback box (x 0–0.4, y 5–7) over the
  counter. Pre-existing; not touched.
- **"Dept. of General Services"** on the soda machine's out-of-order strip is
  also Virginia's agency name. Left in as generic.
- **Bob and Clapp** were reported somewhere in the scene but are not in the
  code, docs, images or either branch. Probably an old deploy; no URL yet.

## Lift-bay artifacts (from the 09-27-2026 session)

Chris reported six. Four were found and fixed; these are what is left, with
what has already been ruled out so the next session does not repeat it. All of
it was measured in a headless Chrome driving the app through the `__player` /
`__r3f` hooks, one shot per variant — including B2, which the probe warms by
calling `setB2('building')` and then `setFloor('b2')`.

- **The brass floor indicator has a scalloped top edge** that crawls as you
  walk. Ruled out: the sun (identical with the sun's intensity at 0, and with
  `castShadow` off), shadow bias and map size, the door header, the jamb head,
  all four ceiling planes, and the readout Panel (the edge is still ragged
  with the Panel hidden). It is the brass box's own top face against whatever
  is at y = 7.99. Dropping the box to 7.62 hides most of it but does not clear
  it, so that change was not kept. Seen on 23 and B1; the B2 mouth now hangs
  at 7.25 and is clear of it.
- **Stepped blocks of light on the lift-bay piers.** Also not the sun — the
  difference between sun-on and sun-off is 27k pixels and none of them are on
  that pier. The point lights in the bay cast no shadow at all, so this is
  more likely real geometry corners reading oddly under a shadowless light
  than a renderer bug. Not yet chased.
- **The wainscot still stops at the lift on B2's flanks.** The face of the
  shaft block is banded now, but B2's lift is a free-standing block and its
  two sides and back still have no base. Upstairs the bay is an alcove so
  there are no other faces to do.
- **No cap rail on any of the wainscot.** The knee wall on the lobby's west
  has a laminate cap; none of the other runs do, so the band ends in a bare
  line where brown meets white. Chris has not said whether he wants one.
- **Sun shadow bias** is now set in `Lighting.tsx` (`-0.0004` / normalBias
  `0.06`). It was added while chasing the above and it is a real latent fix —
  the map had none — but it is NOT what caused any of the reported artifacts.
  It changes about 8k pixels around the left door jamb. Drop it if unwanted.
- **The small white dot** in three of the screenshots is the HUD crosshair
  (`.crosshair`, a 6 px white circle in `styles.css`), not a scene object.
- **The old hero image** `docs/img/rockhopper-penguin-strikes-back.webp` is no
  longer referenced anywhere — the README now opens on the four-view shot of
  the island build. Keep it or bin it.

## Dependencies and deploy (from the 12-31-2026 GitHub Pages session)

- **Major upgrades skipped.** `pnpm update` only moved packages inside their
  ranges. Still behind: `three` / `@types/three` 0.175 → 0.188, `vite`
  6 → 8, `@vitejs/plugin-react` 4 → 6, `typescript` 5 → 7. Each wants its own
  session and a walk-through of the suite afterward (three changes lighting
  and color defaults between minors).

## Avatar and blaster (from the 12-31-2026 golf-body session)

- **The first-person chest view is limited by where the eye sits.** Looking
  down shows the neck lid, the V-neck and the bust tops, but foreshortened.
  More would mean reshaping the bust or neckline in the bake, or moving the
  eye forward.
- **ADR-003 is a draft.** Accept it, and decide whether ADR-002 item 3 gets
  a pointer to it or is marked superseded.
- **`@gltf-transform/cli` comes from `pnpm dlx`**, unpinned beyond 4.x. Pin
  it as a devDependency if a 4.x release ever changes the bake's output.
- **`assets-src/` still holds the old loose copies** of the two bake inputs;
  the committed ones are in `scripts/avatar-src/`. Bin them when convenient.
