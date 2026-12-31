# Parking lot

Adjacent problems noticed during a session, parked here rather than put in
the diff. Cleared on 12-31-2026: everything that could be done without a
real browser, a real image or a decision from Chris is gone from this list.

## Needs a decision

- **No occlusion culling.** Looking south from mid-suite draws ~2,600 calls,
  because everything behind the partitions is inside the frustum. The big
  lever left is merging static geometry per material (binders, partitions,
  desks). It cuts against the one-mesh-per-thing JSX style, so it wants a
  decision, not a quiet refactor. The bookcases are already merged (1130 →
  598 draws from the bookcase view).
- **`Box` casts shadows by default.** 587 casters go into the sun's map;
  most are under a ceiling the sun does not pass. Either a casting slab over
  the suite (and the room gets darker, as the Lighting comment intends) or
  `cast={false}` on the small stuff. Both change how the room looks.
- **No cap rail on any of the wainscot.** The knee wall on the lobby's west
  has a laminate cap; none of the other runs do. Chris has not said whether
  he wants one.
- **"WEB OFFICE" signs** (`signage.ts` twice, `lobby.ts` once) predate the
  department being settled as Web Services, Suite 2300. They read fine, so
  they were left.

## Needs a real browser

The automation tab refuses pointer lock and Chrome on the Windows side cannot
reach the WSL dev server, so these have only been checked headless.

- **Ride the lift to B1 and B2.** The three-stop cycle is Node-verified for
  the walk model only; the state machine and the serve-gated doors have never
  been exercised live.
- **Walk the inset box stair.** Node-verified heights, colliders reviewed by
  construction, but the in-browser walk never completed.
- **Space on the passenger, and the watch conversation.** Both now run the
  same `lib/talk.ts` exchange; neither has been fired by a real key press.
- **The island props** from the 09-24-2026 session: the Walkie-Talkie, the
  Gatekeeper, the 1817 page on the B2 mezzanine (0.57 ft taller than the
  frame it replaced, so check ceiling clearance), the Oliva and albatross
  mosaics, the loneliest-house print, the Happy Feet cover, the biscuit tins,
  the kettle, the coffee notice, the 1961 stamp, the Queen Mary's Peak model,
  the family annuals and the rubber rail. Also check nothing floats where
  the ideas bin and the Greenville poster were.

## Needs real images or information

- **Drawn placeholders** (`src/textures/island.ts`): the island and
  Parliament flags, the agency sign, the IITS banner.
- **Bob and Clapp** were reported somewhere in the scene but are not in the
  code, docs, images or either branch. Probably an old deploy; no URL yet.

## Investigative

- **The brass lift indicator has a scalloped top edge** that crawls as you
  walk (23 and B1). Ruled out on 09-27-2026: the sun, shadow bias and map
  size, the door header, the jamb head, all four ceiling planes and the
  readout Panel. It is the brass box's own top face against whatever is at
  y = 7.99. Dropping the box to 7.62 hides most of it, not all.
- **Stepped blocks of light on the lift-bay piers.** Not the sun; the bay's
  point lights cast no shadow, so probably real geometry corners under a
  shadowless light. Not yet chased.
- **The wall calendar's month heading runs into the year** ("SEPTEMBER2026")
  at its current font size. Seen in the 12-31-2026 poster check.

## Own sessions

- **Major upgrades.** Still behind: `three` / `@types/three` 0.175 → 0.188,
  `vite` 6 → 8, `@vitejs/plugin-react` 4 → 6, `typescript` 5 → 7. Each wants
  a walk-through of the suite afterward (three changes lighting and color
  defaults between minors).
- **RecordsBay binder spines** are 10 materials; the same atlas treatment the
  bookcases got would make them one.
- **Arched niches under the B2 boxes** (the Carolina has them). Decorative.

## Avatar notes

- **The first-person chest view is limited by where the eye sits.** Looking
  down shows the neck lid, the V-neck and the bust tops, foreshortened. More
  would mean reshaping the bust or neckline in the bake, or moving the eye
  forward.
- **The men share a body below the neck** (`people/parts.tsx`). Only matters
  if a third standing man is added: pull the torso strips (`strip()` in
  Passenger/Speaker) out too.
- **`gltf-transform` skips quantizing `WEIGHTS_0`** ("out of [0,1] range")
  since the hair reweight. Harmless, the weights just stay float. Worth a
  look if the model size ever matters.

## Kept on purpose

- **Sun shadow bias** in `Lighting.tsx` (`-0.0004` / normalBias `0.06`) is a
  real latent fix but did not cause any reported artifact. Drop it if unwanted.
- **The side TVs in B2 face the house only**; the speaker sees himself on the
  confidence monitor over the mezzanine doors.
