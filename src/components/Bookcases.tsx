import { useMemo } from 'react'
import * as THREE from 'three'
import { M, mat } from '../scene/materials'
import { HALF } from '../scene/constants'
import { canvasTex, type DrawFn } from '../lib/canvasTex'
import { Box, Collider } from './props/primitives'

/** Against the south wall of the wing, west of the on-call board. */
const SZ = HALF - 0.75
const CW = 2.3
const CH = 6.6
const CD = 1.2
const SHELVES = 5
/** Where the run of three cases sits. It stops where the whiteboard begins. */
const XS = [22.4, 24.8, 27.2]

type SpineKind = 'blue' | 'code' | 'acts' | 'annual' | 'binder' | 'misc'

/** Three of Tristan da Cunha's founding families, each with its own annual. */
const FAMILIES = [
  { name: 'GLASS', cloth: '#1d3557', ink: '#e9d8a6' },
  { name: 'GREEN', cloth: '#2d5a3d', ink: '#f1e3b8' },
  { name: 'LAVARELLO', cloth: '#6b2233', ink: '#f3dcc0' },
] as const

/**
 * Book spines, drawn to type.
 *
 * The reference shelf is what a Parliament office actually keeps: Blue
 * Books, the Code of the Island, Acts of Parliament, the family annuals, and a
 * run of policy binders.
 */
function spineDraw(kind: SpineKind, n: number): DrawFn {
  return (g, w, h) => {
    if (kind === 'blue') {
      g.fillStyle = '#16386e'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#d4b45a'
      g.fillRect(4, 14, w - 8, 3)
      g.fillRect(4, h - 26, w - 8, 3)
      g.save()
      g.translate(w / 2, h / 2)
      g.rotate(-Math.PI / 2)
      g.textAlign = 'center'
      g.fillStyle = '#e8d9a8'
      g.font = 'bold 17px serif'
      g.fillText('ISLAND', -24, -4)
      g.font = 'bold 14px serif'
      g.fillText('BLUE BOOK  ' + n, -24, 14)
      g.restore()
      g.strokeStyle = '#d4b45a'
      g.lineWidth = 2
      g.strokeRect(6, 32, w - 12, h - 70)
    } else if (kind === 'code') {
      g.fillStyle = '#7a1c1c'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#d8c07a'
      g.fillRect(0, 40, w, 26)
      g.fillRect(0, h - 90, w, 20)
      g.save()
      g.translate(w / 2, h / 2)
      g.rotate(-Math.PI / 2)
      g.textAlign = 'center'
      g.fillStyle = '#f2e6bf'
      g.font = 'bold 15px serif'
      g.fillText('CODE OF THE ISLAND', 10, 5)
      g.fillStyle = '#3a1010'
      g.font = 'bold 16px serif'
      g.fillText('VOL ' + n, 118, -42)
      g.restore()
    } else if (kind === 'acts') {
      g.fillStyle = '#123d2a'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#cbb26a'
      g.fillRect(5, 20, w - 10, 2)
      g.fillRect(5, h - 30, w - 10, 2)
      g.save()
      g.translate(w / 2, h / 2)
      g.rotate(-Math.PI / 2)
      g.textAlign = 'center'
      g.fillStyle = '#e6dcb8'
      g.font = 'bold 13px serif'
      g.fillText('ACTS OF PARLIAMENT', 0, -2)
      g.font = '12px serif'
      g.fillText(String(1990 + n), 0, 16)
      g.restore()
    } else if (kind === 'annual') {
      // n runs family by family: Glass, Green, Lavarello, then the next year
      const f = FAMILIES[n % FAMILIES.length]
      g.fillStyle = f.cloth
      g.fillRect(0, 0, w, h)
      g.fillStyle = f.ink
      g.fillRect(4, 12, w - 8, 3)
      g.fillRect(4, h - 18, w - 8, 3)
      g.save()
      g.translate(w / 2, h / 2)
      g.rotate(-Math.PI / 2)
      g.textAlign = 'center'
      g.font = `bold ${f.name.length > 6 ? 14 : 17}px Georgia, serif`
      g.fillText(f.name, -16, -6)
      g.font = '11px Georgia, serif'
      g.fillText('FAMILY ANNUAL  ' + (2024 + Math.floor(n / FAMILIES.length)), -16, 12)
      g.restore()
    } else if (kind === 'binder') {
      const cols = ['#2b4a7a', '#6b6b6b', '#7a4a2b', '#3f5f3f']
      g.fillStyle = cols[n % 4]
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      g.fillRect(6, 26, w - 12, 54)
      g.fillStyle = '#222'
      g.font = '9px sans-serif'
      g.textAlign = 'center'
      g.save()
      g.translate(w / 2, 54)
      g.rotate(-Math.PI / 2)
      g.fillText(['PII POLICY', 'SEC-530', 'IT STANDARDS', 'PII ARCH'][n % 4], 0, 3)
      g.restore()
      g.fillStyle = 'rgba(0,0,0,.25)'
      g.fillRect(0, h - 40, w, 6)
    } else {
      g.fillStyle = ['#3a3f4a', '#5c4433', '#2f4739', '#4a3550', '#6a5a3a'][n % 5]
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(255,255,255,.75)'
      g.save()
      g.translate(w / 2, h / 2)
      g.rotate(-Math.PI / 2)
      g.textAlign = 'center'
      g.font = '11px serif'
      g.fillText(
        [
          'ISLAND BUDGET',
          'ADMIN CODE',
          'APA HANDBOOK',
          'FOIA GUIDE',
          'PROCUREMENT MANUAL',
        ][n % 5],
        0,
        3,
      )
      g.restore()
    }
  }
}

/** One spine's cell in the atlas, and the margin of smeared edge around it. */
const SPINE_W = 64
const SPINE_H = 256
const GUTTER = 4
const CELL_W = SPINE_W + GUTTER * 2
const CELL_H = SPINE_H + GUTTER * 2
const ATLAS_COLS = 16

/**
 * Every distinct spine painted onto one canvas.
 *
 * A texture per spine meant a material per spine, and the shelves had about
 * eighty of them. One sheet lets every book share a single material, so the
 * whole run can be one mesh. Each cell is first painted stretched over its
 * gutter and then exactly over the middle, so the smaller mip levels blur a
 * book's own edge color into the gap rather than its neighbour's.
 */
function spineAtlas(spines: Array<[SpineKind, number]>) {
  const rows = Math.ceil(spines.length / ATLAS_COLS)
  const W = ATLAS_COLS * CELL_W
  const H = rows * CELL_H
  const cell = document.createElement('canvas')
  cell.width = SPINE_W
  cell.height = SPINE_H
  const cg = cell.getContext('2d')!
  const tex = canvasTex(W, H, (g) => {
    spines.forEach(([kind, n], i) => {
      cg.setTransform(1, 0, 0, 1, 0, 0)
      cg.clearRect(0, 0, SPINE_W, SPINE_H)
      spineDraw(kind, n)(cg, SPINE_W, SPINE_H)
      const x = (i % ATLAS_COLS) * CELL_W
      const y = Math.floor(i / ATLAS_COLS) * CELL_H
      g.drawImage(cell, x, y, CELL_W, CELL_H)
      g.drawImage(cell, x + GUTTER, y + GUTTER)
    })
  })
  /** Where spine i's own pixels sit, in UV space (canvas textures flip Y). */
  const rect = (i: number) => {
    const x = (i % ATLAS_COLS) * CELL_W + GUTTER
    const y = Math.floor(i / ATLAS_COLS) * CELL_H + GUTTER
    return { u0: x / W, u1: (x + SPINE_W) / W, v0: 1 - (y + SPINE_H) / H, v1: 1 - y / H }
  }
  return { tex, rect }
}

/** Plain arrays that collect vertices for one merged mesh, then become its geometry. */
function meshBuilder(withUv: boolean) {
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  return {
    pos,
    nor,
    uv,
    idx,
    build() {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
      if (withUv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      return g
    },
  }
}

interface Book {
  x: number
  y: number
  w: number
  h: number
  leaning: boolean
  /** Which cell of the spine atlas it wears. */
  spine: number
}

/** What goes on which shelf of which case. */
function shelfPlan(caseIndex: number, rowIndex: number): [SpineKind, number, number, boolean] {
  if (caseIndex === 0) {
    if (rowIndex < 3) return ['blue', 8, 1994 + rowIndex * 16, false]
    if (rowIndex === 3) return ['acts', 7, rowIndex * 3, true]
    return ['annual', 6, 0, false]
  }
  if (caseIndex === 1) return ['code', rowIndex < 4 ? 8 : 6, 1 + rowIndex * 8, rowIndex === 4]
  if (rowIndex < 2) return ['binder', 5, rowIndex, false]
  if (rowIndex === 2) return ['misc', 7, rowIndex, true]
  return ['acts', 7, rowIndex * 4, false]
}

/** Open-front carcass. A solid box would hide the books. */
function Bookcase({ x }: { x: number }) {
  const caseMat = useMemo(() => M(0x6d5030, { roughness: 0.75 }), [])
  const backMat = useMemo(() => M(0x4d3a24, { roughness: 0.9 }), [])
  const shelfMat = useMemo(() => M(0x7d5c38), [])
  const trimMat = useMemo(() => M(0x5a4227), [])
  const shelfY = useMemo(
    () => Array.from({ length: SHELVES }, (_, i) => 0.6 + i * ((CH - 1.0) / SHELVES)),
    [],
  )

  return (
    <>
      <Box size={[0.09, CH, CD]} material={caseMat} position={[x - CW / 2, CH / 2, SZ]} cast={false} />
      <Box size={[0.09, CH, CD]} material={caseMat} position={[x + CW / 2, CH / 2, SZ]} cast={false} />
      <Box size={[CW, 0.1, CD]} material={caseMat} position={[x, CH - 0.05, SZ]} cast={false} />
      <Box size={[CW, 0.1, CD]} material={caseMat} position={[x, 0.55, SZ]} cast={false} />
      <Box size={[CW - 0.1, CH - 0.3, 0.06]} material={backMat} position={[x, CH / 2, SZ + CD / 2 - 0.05]} cast={false} />
      {shelfY.map((y) => (
        <Box key={y} size={[CW - 0.16, 0.09, CD - 0.1]} material={shelfMat} position={[x, y, SZ]} cast={false} />
      ))}
      <Box size={[CW + 0.16, 0.16, CD + 0.12]} material={trimMat} position={[x, CH + 0.06, SZ]} cast={false} />
      <Box size={[CW + 0.08, 0.4, CD + 0.06]} material={trimMat} position={[x, 0.2, SZ]} cast={false} />
      <Collider minX={x - CW / 2 - 0.1} maxX={x + CW / 2 + 0.1} minZ={SZ - CD / 2} maxZ={SZ + CD / 2} />
    </>
  )
}

/**
 * The reference run in the wing: three cases of Parliament books, a Blue
 * Book left open on top, and a step stool nobody puts back.
 */
export function Bookcases() {
  const page = mat.page
  const shelfY = useMemo(
    () => Array.from({ length: SHELVES }, (_, i) => 0.6 + i * ((CH - 1.0) / SHELVES)),
    [],
  )

  /*
    Clear height between one shelf and the next.

    Books used to be up to 1.35 ft on a 1.12 ft shelf pitch, so the tall ones
    grew straight through the shelf above them. Nothing is taller than the
    hole it stands in now.
  */
  const CLEAR = (CH - 1.0) / SHELVES - 0.09 - 0.05

  /*
    Every book on every shelf as two merged meshes: the page-colored top,
    bottom, back and sides in one, the spines in the other.

    A six-material box is six draw calls, and a hundred books of them was
    over five hundred draws for one corner of the wing. Baked into world
    space and sharing the atlas, the whole reference run is two. Nothing on
    the shelves moves, so there is nothing an individual mesh would buy.
  */
  const { pages, spines, spineMat } = useMemo(() => {
    const atlasCells: Array<[SpineKind, number]> = []
    /** Many spines repeat (the same volume on two shelves), so cells are shared. */
    const cellOf = new Map<string, number>()
    const books: Book[] = []
    XS.forEach((x, ci) => {
      shelfY.forEach((y, ri) => {
        const [kind, count, startN, lean] = shelfPlan(ci, ri)
        let off = -CW / 2 + 0.2
        for (let i = 0; i < count; i++) {
          const bw =
            kind === 'code' || kind === 'blue'
              ? 0.26 + Math.random() * 0.06
              : 0.2 + Math.random() * 0.14
          const bh = Math.min(
            CLEAR,
            kind === 'binder' ? 1.35 : 1.05 + Math.random() * 0.18,
          )
          if (off + bw > CW / 2 - 0.2) break
          const k = kind + (startN + i)
          let spine = cellOf.get(k)
          if (spine === undefined) {
            spine = atlasCells.length
            atlasCells.push([kind, startN + i])
            cellOf.set(k, spine)
          }
          books.push({
            x: x + off + bw / 2,
            y: y + bh / 2 + 0.09,
            w: bw,
            h: bh,
            leaning: lean && i === count - 1,
            spine,
          })
          off += bw + 0.012
        }
      })
    })

    const { tex, rect } = spineAtlas(atlasCells)
    const pageMesh = meshBuilder(false)
    const spineMesh = meshBuilder(true)
    const m = new THREE.Matrix4()
    const turn = new THREE.Matrix4()
    const lift = new THREE.Matrix4()

    for (const b of books) {
      // The leaner tips about its bottom edge, not its middle. Rotating the
      // box in place swung its foot out through the shelf and its head
      // through the book beside it.
      m.makeTranslation(b.x + b.w / 2, b.y - b.h / 2, SZ - 0.14)
      turn.makeRotationZ(b.leaning ? -0.2 : 0)
      lift.makeTranslation(-b.w / 2, b.h / 2, 0)
      m.multiply(turn).multiply(lift)

      const box = new THREE.BoxGeometry(b.w, b.h, CD - 0.36).applyMatrix4(m)
      const P = box.attributes.position.array
      const N = box.attributes.normal.array
      const U = box.attributes.uv.array
      const I = box.index!.array
      const r = rect(b.spine)

      // BoxGeometry builds its faces in order (+x, -x, +y, -y, +z, -z), four
      // vertices and six indices each. The sixth, facing into the room, is
      // the spine; the other five are pages and board.
      for (let face = 0; face < 6; face++) {
        const isSpine = face === 5
        const out = isSpine ? spineMesh : pageMesh
        const base = out.pos.length / 3
        for (let v = face * 4; v < face * 4 + 4; v++) {
          out.pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])
          out.nor.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2])
          if (isSpine) {
            out.uv.push(
              r.u0 + U[v * 2] * (r.u1 - r.u0),
              r.v0 + U[v * 2 + 1] * (r.v1 - r.v0),
            )
          }
        }
        for (let j = face * 6; j < face * 6 + 6; j++) out.idx.push(base + I[j] - face * 4)
      }
      box.dispose()
    }

    return {
      pages: pageMesh.build(),
      spines: spineMesh.build(),
      spineMat: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shelfY])

  const openBookMat = useMemo(() => {
    const pageTex = canvasTex(200, 140, (g, w, h) => {
      g.fillStyle = '#f4efe0'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#d8d2c0'
      g.fillRect(w / 2 - 1, 0, 2, h)
      g.fillStyle = '#555'
      for (let y = 14; y < h - 8; y += 9) {
        g.fillRect(12, y, w / 2 - 26, 3)
        g.fillRect(w / 2 + 12, y, w / 2 - 26, 3)
      }
      g.fillStyle = '#16386e'
      g.fillRect(12, 8, 60, 4)
    })
    const cream = M(0xf0ead8)
    const cover = M(0x16386e)
    const spread = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9 })
    return [cream, cream, spread, cream, cover, cream]
  }, [])

  const stoolTop = useMemo(() => M(0x8a8f96, { roughness: 0.5 }), [])

  return (
    <>
      {XS.map((x) => (
        <Bookcase key={x} x={x} />
      ))}

      {/*
        No shadows from the books: they fall inside the case, where the case
        already is.
      */}
      <mesh name="books-pages" geometry={pages} material={page} />
      <mesh name="books-spines" geometry={spines} material={spineMat} />

      {/* a Blue Book left open on top of the middle case */}
      <mesh position={[XS[1], CH + 0.22, SZ - 0.05]} rotation={[0, 0.12, 0]} material={openBookMat}>
        <boxGeometry args={[1.7, 0.12, CD - 0.3]} />
      </mesh>

      {/* step stool at the end of the run */}
      <group position={[XS[0] - 2.1, 0, SZ - 0.4]}>
        <mesh position={[0, 1.15, 0]} material={stoolTop}>
          <boxGeometry args={[1.3, 0.12, 1.0]} />
        </mesh>
        <mesh position={[0, 0.6, -0.5]} material={stoolTop}>
          <boxGeometry args={[1.3, 0.12, 0.7]} />
        </mesh>
        {(
          [
            [-0.55, -0.75],
            [0.55, -0.75],
            [-0.55, 0.35],
            [0.55, 0.35],
          ] as const
        ).map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.58, lz]} material={mat.steel}>
            <boxGeometry args={[0.08, 1.15, 0.08]} />
          </mesh>
        ))}
      </group>
      <Collider minX={XS[0] - 2.8} maxX={XS[0] - 1.4} minZ={SZ - 1.4} maxZ={SZ + 0.2} />
    </>
  )
}
