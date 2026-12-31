/**
 * Rebuilds public/models/office-woman.glb from the golf course's woman, in
 * her office clothes.
 *
 * The golf game started from this same avatar and gave her a better body: a
 * real face (shaped lips, smaller eyes with catchlights, finer brows), hair in
 * strands cut to just past her shoulders, slimmer shoulders, arms and legs,
 * all skinned to an armature whose bones carry the same names, rest poses and
 * units as the joints here. This script takes that body and dresses her for
 * work again:
 *
 *  - her body, face, hair, watch and necklace come from the golf model
 *  - her teal tank top stays on as the shell under the jacket
 *  - the skirt, the slippers and the underwear come off
 *  - the trouser suit, the lapels, the heels, the belt buckle and the badge
 *    come from the old office model, hung on the bones of the same names
 *  - her bare feet come off, since the heels bring their own insteps
 *  - every triangle that hangs off her neck or head goes into its own mesh,
 *    flagged `userData.head`, so the first-person camera can skip it the way
 *    it skipped the rigid head before
 *
 * Both inputs are committed in scripts/avatar-src/, so a fresh clone can
 * re-run this:
 *  - office-woman-suit.glb: the original rigid model (`pnpm build:avatar`,
 *    then copied there), which the suit comes from
 *  - golf-woman.glb.gz: `pnpm export:woman` in the golf repo, gzipped
 *    (lossless; meshopt's quantizing broke the bake), which the body comes from
 * Pass another path as the first argument to use a different copy.
 *
 *   pnpm dress:avatar
 *
 * The output is then compressed with meshopt by the same script
 * (gltf-transform), since the golf body is about thirty times the vertices
 * of the old one.
 */
import fs from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'

globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf
      this.onloadend?.()
    })
  }
}

const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js')

const HERE = dirname(fileURLToPath(import.meta.url))
const SOURCE = resolve(process.argv[2] ?? resolve(HERE, 'avatar-src/golf-woman.glb.gz'))
/** The suit's source: the original office model, kept as it was, since OUT overwrites it. */
const OFFICE = resolve(HERE, 'avatar-src/office-woman-suit.glb')
const OUT = resolve(HERE, '../public/models/office-woman.glb')

/**
 * The jacket's front, in feet: it buttons at `button`, opens in a V from
 * there to `top`, its half-width going from v[0] to v[1], and its hem is at
 * `hem`. Measured off the old model.
 */
const JACKET = { button: 3.72, top: 4.72, v: [0.19, 0.23], hem: 3.0 }
/** Golf layers that do not come to the office. */
const DROP = new Set(['Skirt_skirt', 'Shoes_slipper', 'Panties_briefs', 'Bra_bra'])
/** Office materials that come across: the suit, the shoes and what is pinned to it. */
const SUIT = new Set(['trouser', 'blazer', 'lapel', 'shoe', 'badge'])

const load = (path) =>
  new Promise((ok, fail) => {
    const raw = fs.readFileSync(path)
    const b = path.endsWith('.gz') ? gunzipSync(raw) : raw
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', ok, fail)
  })

const golf = await load(SOURCE)
const office = await load(OFFICE)

/*
  The golf model's root is scaled down to the golfers and turned to face +Z.
  Undo both, so she is back in feet facing -Z, and bind the skin again at
  that pose (the rest pose: no action has been applied).
*/
const woman = golf.scene.getObjectByName('Woman')
woman.scale.setScalar(1)
woman.quaternion.identity()
golf.scene.updateMatrixWorld(true)

const skinned = []
golf.scene.traverse((o) => {
  if (o.isSkinnedMesh) skinned.push(o)
})
const skeleton = skinned[0].skeleton
skeleton.calculateInverses()
for (const m of skinned) {
  m.skeleton = skeleton
  m.bind(skeleton, m.matrixWorld.clone())
}

const rig = golf.scene.getObjectByName('OfficeWoman')
const bone = (name) => {
  const b = rig.getObjectByName(name)
  if (!b) throw new Error(`no bone ${name}`)
  return b
}

/** Every bone from the neck up: what the first-person camera never draws. */
const headBones = new Set()
bone('Neck').traverse((o) => headBones.add(skeleton.bones.indexOf(o)))
/** The bones the heels hang on: her bare feet come off. */
const footBones = new Set([skeleton.bones.indexOf(bone('Ankle_L')), skeleton.bones.indexOf(bone('Ankle_R'))])
/**
 * The bones the jacket's sleeves hang on. Her bare arms and the top's
 * armholes are slimmer than a sleeve but not everywhere inside one, and
 * nothing under a sleeve is ever seen, so they come off.
 */
const sleeveBones = new Set(['Shoulder_L', 'Shoulder_R', 'Elbow_L', 'Elbow_R'].map((n) => skeleton.bones.indexOf(bone(n))))

/** Which bone pulls hardest on each vertex. */
function dominant(geo) {
  const si = geo.attributes.skinIndex
  const sw = geo.attributes.skinWeight
  const out = new Int32Array(si.count)
  for (let i = 0; i < si.count; i++) {
    let best = 0
    for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k
    out[i] = si.getComponent(i, best)
  }
  return out
}

/** A copy of the geometry holding only the triangles `keep` says yes to. */
function subset(geo, keep) {
  const index = geo.index ? geo.index.array : [...Array(geo.attributes.position.count).keys()]
  const tris = []
  for (let t = 0; t < index.length; t += 3) {
    if (keep(index[t], index[t + 1], index[t + 2])) tris.push(index[t], index[t + 1], index[t + 2])
  }
  if (!tris.length) return null
  const g = geo.clone()
  g.setIndex(tris)
  return g
}

/*
  Her hair hangs off her head bone, so it swings with the look pitch: look
  down at a mirror and the back of it lifts off her jacket. From her ears
  down, hand it over to her spine a little at a time, so the ends stay on
  her shoulders while the crown still turns with her head.
*/
{
  const hair = skinned.find((m) => m.name === 'Hair_hair')
  const headAt = skeleton.bones.indexOf(bone('Head'))
  const spineAt = skeleton.bones.indexOf(bone('Spine'))
  const ears = new THREE.Vector3().setFromMatrixPosition(bone('Head').matrixWorld).y - 0.15
  const p = hair.geometry.attributes.position
  const si = hair.geometry.attributes.skinIndex
  const sw = hair.geometry.attributes.skinWeight
  for (let i = 0; i < p.count; i++) {
    const w = THREE.MathUtils.smoothstep(ears - p.getY(i), 0, 0.45)
    if (w <= 0) continue
    si.setXYZW(i, headAt, spineAt, 0, 0)
    sw.setXYZW(i, 1 - w, w, 0, 0)
  }
  si.needsUpdate = true
  sw.needsUpdate = true
}

for (const m of skinned) {
  if (DROP.has(m.name)) {
    m.removeFromParent()
    continue
  }
  // her tank top stays teal: the shell under the jacket
  if (m.material.name === 'tank') m.name = 'Top_shell'
  const lead = dominant(m.geometry)
  const isBody = m.name === 'Body_skin'
  // The necklace goes with the head too: from inside her head it is a gold
  // ring right under the camera, framing her neck instead of her chest. So
  // does all of her hair: its lower half now rides her spine, and from inside
  // her head those strands showed as brown stripes across her shoulders.
  const jewelry = m.name === 'Jewelry_gold' || m.name === 'Hair_hair'
  const head = (a, b, c) => jewelry || (headBones.has(lead[a]) && headBones.has(lead[b]) && headBones.has(lead[c]))
  const under = m.name === 'Body_skin' || m.name === 'Top_shell'
  const foot = (a, b, c) =>
    (isBody && (footBones.has(lead[a]) || footBones.has(lead[b]) || footBones.has(lead[c]))) ||
    (under && sleeveBones.has(lead[a]) && sleeveBones.has(lead[b]) && sleeveBones.has(lead[c]))

  // Behind the jacket's front panels: outside the open V, and below where
  // it buttons. Her top and chest are fuller there than the jacket was cut
  // for, and none of it shows when it stays inside.
  const pos = m.geometry.attributes.position
  const panel = (i) => {
    const x = Math.abs(pos.getX(i))
    const y = pos.getY(i)
    const z = pos.getZ(i)
    if (z > 0.02 || y > JACKET.top || y < JACKET.hem) return false
    if (y < JACKET.button) return true
    // the V opens from the button up to the collar
    const k = (y - JACKET.button) / (JACKET.top - JACKET.button)
    return x > JACKET.v[0] + (JACKET.v[1] - JACKET.v[0]) * k
  }
  const hidden = (a, b, c) => under && panel(a) && panel(b) && panel(c)
  const top = subset(m.geometry, (a, b, c) => head(a, b, c) && !foot(a, b, c) && !hidden(a, b, c))
  const rest = subset(m.geometry, (a, b, c) => !head(a, b, c) && !foot(a, b, c) && !hidden(a, b, c))
  if (top) {
    const h = new THREE.SkinnedMesh(top, m.material)
    h.name = `${m.name}_head`
    h.userData.head = true
    m.parent.add(h)
    h.bind(skeleton, m.bindMatrix.clone())
  }
  if (rest) {
    m.geometry = rest
  } else {
    m.removeFromParent()
  }
}

/* The suit: each office part onto the bone its joint had the same name as. */
const parts = []
office.scene.traverse((o) => {
  if (!o.isMesh) return
  const mat = o.material.name
  const on = o.parent?.name ?? ''
  const buckle = mat === 'steel' && on === 'Hips'
  const instep = mat === 'skin' && /^Ankle_/.test(on)
  if (SUIT.has(mat) || buckle || instep) parts.push([o, on])
})
const tan = skinned.find((m) => m.name === 'Body_skin').material.clone()
tan.vertexColors = false
for (const [o, on] of parts) {
  const copy = o.clone()
  if (o.material.name === 'skin') copy.material = tan
  bone(on).add(copy)
}

/*
  The lid over her neck. The neck goes with the head, which the first-person
  camera never draws, and the body under it is open at the top, so looking
  down from inside her head showed the inside of her jacket. The old model
  had a solid chest there. This is that again: a disc of skin across her
  neck at its base, sized from her own skin at that height, facing up so it
  only ever shows from inside her head.
*/
{
  const body = skinned.find((m) => m.name === 'Body_skin')
  const neck = new THREE.Vector3().setFromMatrixPosition(bone('Neck').matrixWorld)
  const y = neck.y + 0.04
  const p = body.geometry.attributes.position
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getY(i) - y) > 0.03 || Math.hypot(p.getX(i) - neck.x, p.getZ(i) - neck.z) > 0.3) continue
    x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i))
    z0 = Math.min(z0, p.getZ(i)); z1 = Math.max(z1, p.getZ(i))
  }
  const lid = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), tan)
  lid.name = 'NeckLid'
  lid.scale.set(((x1 - x0) / 2) * 1.02, 1, ((z1 - z0) / 2) * 1.02)
  const spine = bone('Spine')
  lid.position.copy(spine.worldToLocal(new THREE.Vector3((x0 + x1) / 2, y, (z0 + z1) / 2)))
  spine.add(lid)
}

const glb = await new GLTFExporter().parseAsync(golf.scene, { binary: true })
fs.writeFileSync(OUT, Buffer.from(glb))
console.log(`wrote ${OUT}: ${(glb.byteLength / 1024) | 0} KB before compression`)
