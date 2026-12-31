import { forwardRef, useMemo } from 'react'
import * as THREE from 'three'
import { M } from '../../scene/materials'

/**
 * The foam blaster's body: a molded shell, not a stack of boxes.
 *
 * Its frame is the one the Pickable holds it by: +X down the barrel, +Y up,
 * the pistol grip below the origin with its middle at about (-0.2, -0.3).
 * Feet, like everything else. The shell is a side profile extruded and
 * beveled, so its edges round over the way molded plastic does; the drum,
 * the barrel shroud, the rail and the slide are hung on it.
 *
 * `muzzle` is forwarded to the bore at the barrel's end, where darts leave.
 */

/** How thick the shell is, side to side, before its bevel. */
const DEPTH = 0.12
const BEVEL = 0.035
/** The barrel's axis: where the shroud, the drum and the muzzle line up. */
const AXIS_Y = 0.05

function shellShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.62, -0.04)
  s.quadraticCurveTo(-0.68, 0.14, -0.5, 0.19)
  s.lineTo(0.3, 0.19)
  s.quadraticCurveTo(0.47, 0.19, 0.5, 0.08)
  s.lineTo(0.5, -0.05)
  s.lineTo(0.12, -0.07)
  // the trigger guard, round the front and under
  s.lineTo(0.1, -0.29)
  s.quadraticCurveTo(0.08, -0.36, 0.0, -0.36)
  s.lineTo(-0.12, -0.36)
  // the pistol grip, raked back
  s.lineTo(-0.2, -0.56)
  s.quadraticCurveTo(-0.24, -0.62, -0.33, -0.6)
  s.quadraticCurveTo(-0.38, -0.58, -0.36, -0.52)
  s.lineTo(-0.29, -0.08)
  s.lineTo(-0.58, -0.08)
  s.quadraticCurveTo(-0.62, -0.08, -0.62, -0.04)

  const guard = new THREE.Path()
  guard.moveTo(0.05, -0.1)
  guard.lineTo(-0.15, -0.1)
  guard.lineTo(-0.1, -0.31)
  guard.lineTo(-0.01, -0.31)
  guard.quadraticCurveTo(0.04, -0.31, 0.05, -0.27)
  guard.lineTo(0.05, -0.1)
  s.holes.push(guard)
  return s
}

/** The swept accent panel along each side of the upper body. */
function accentShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.5, 0.0)
  s.lineTo(0.18, 0.0)
  s.lineTo(0.34, 0.14)
  s.lineTo(-0.44, 0.14)
  s.quadraticCurveTo(-0.53, 0.14, -0.5, 0.0)
  return s
}

/** The rubbery panel on each side of the grip. */
function gripShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.27, -0.14)
  s.lineTo(-0.17, -0.14)
  s.lineTo(-0.22, -0.52)
  s.quadraticCurveTo(-0.26, -0.56, -0.31, -0.54)
  s.lineTo(-0.27, -0.14)
  return s
}

function triggerShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.01, -0.11)
  s.quadraticCurveTo(0.02, -0.2, -0.04, -0.26)
  s.lineTo(-0.07, -0.25)
  s.quadraticCurveTo(-0.03, -0.19, -0.05, -0.11)
  s.lineTo(-0.01, -0.11)
  return s
}

const extrude = (shape: THREE.Shape, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

export const BlasterModel = forwardRef<THREE.Mesh>(function BlasterModel(_, muzzle) {
  const parts = useMemo(() => {
    const shell = M(0x1f5fd6, { roughness: 0.38 })
    const orange = M(0xff6a13, { roughness: 0.42 })
    const charcoal = M(0x2a2d33, { roughness: 0.75 })
    const steel = M(0x9aa1a9, { roughness: 0.35, metalness: 0.4 })
    const smoke = new THREE.MeshStandardMaterial({
      color: 0x9fc9ff,
      roughness: 0.15,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
    const bore = M(0x0d0e10, { roughness: 1 })
    const fiber = new THREE.MeshStandardMaterial({ color: 0xff3d00, emissive: 0xff3d00, emissiveIntensity: 1.6 })
    const side = DEPTH / 2 + BEVEL
    return {
      shell,
      orange,
      charcoal,
      steel,
      smoke,
      bore,
      fiber,
      side,
      body: extrude(shellShape(), DEPTH, BEVEL),
      accent: extrude(accentShape(), 0.012, 0.004),
      grip: extrude(gripShape(), 0.012, 0.004),
      trigger: extrude(triggerShape(), 0.045, 0.006),
    }
  }, [])
  const { shell, orange, charcoal, steel, smoke, bore, fiber, side } = parts

  /** The darts in the drum: six round its axis, their orange tips toward the barrel. */
  const loaded = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2
    return [Math.cos(a) * 0.1, Math.sin(a) * 0.1] as const
  })

  return (
    <group>
      <mesh geometry={parts.body} material={shell} />

      {/* accent panels and grip panels, one each side */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={parts.accent} material={orange} position={[0, 0, s * (side + 0.004)]} />
          <mesh geometry={parts.grip} material={charcoal} position={[0, 0, s * (side + 0.004)]} />
          {/* the drum's release button */}
          <mesh position={[-0.05, 0.08, s * (side + 0.012)]} rotation={[Math.PI / 2, 0, 0]} material={charcoal}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 14]} />
          </mesh>
        </group>
      ))}

      <mesh geometry={parts.trigger} material={orange} />

      {/* the drum: smoked plastic round the barrel's axis, the darts showing through */}
      <group position={[0.28, AXIS_Y, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={smoke}>
          <cylinderGeometry args={[0.16, 0.16, 0.26, 24]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={charcoal}>
          <cylinderGeometry args={[0.04, 0.04, 0.28, 12]} />
        </mesh>
        {loaded.map(([y, z], i) => (
          <group key={i} position={[0, y, z]} rotation={[0, 0, -Math.PI / 2]}>
            <mesh material={shell}>
              <cylinderGeometry args={[0.026, 0.026, 0.2, 8]} />
            </mesh>
            <mesh position={[0, 0.11, 0]} material={orange}>
              <sphereGeometry args={[0.027, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* the barrel shroud, its vents, and the muzzle */}
      <mesh position={[0.72, AXIS_Y, 0]} rotation={[0, 0, Math.PI / 2]} material={orange}>
        <cylinderGeometry args={[0.072, 0.08, 0.44, 18]} />
      </mesh>
      {[0.6, 0.68, 0.76].map((x) => (
        <mesh key={x} position={[x, AXIS_Y, 0]} rotation={[0, 0, Math.PI / 2]} material={charcoal}>
          <cylinderGeometry args={[0.079, 0.079, 0.022, 18]} />
        </mesh>
      ))}
      <mesh position={[0.97, AXIS_Y, 0]} rotation={[0, 0, Math.PI / 2]} material={shell}>
        <cylinderGeometry args={[0.09, 0.075, 0.08, 18]} />
      </mesh>
      <mesh ref={muzzle} position={[1.012, AXIS_Y, 0]} rotation={[0, 0, Math.PI / 2]} material={bore}>
        <cylinderGeometry args={[0.036, 0.036, 0.01, 14]} />
      </mesh>

      {/* the rail on top, notched, with a fiber sight at its front */}
      <mesh position={[0.0, 0.232, 0]} material={charcoal}>
        <boxGeometry args={[0.56, 0.026, 0.07]} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[-0.24 + i * 0.08, 0.252, 0]} material={charcoal}>
          <boxGeometry args={[0.03, 0.018, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0.36, 0.25, 0]} material={charcoal}>
        <boxGeometry args={[0.06, 0.07, 0.05]} />
      </mesh>
      <mesh position={[0.36, 0.29, 0]} material={fiber}>
        <sphereGeometry args={[0.012, 8, 6]} />
      </mesh>

      {/* the priming slide at the back, ridged where the hand pulls it */}
      <mesh position={[-0.46, 0.2, 0]} material={steel}>
        <boxGeometry args={[0.24, 0.05, 0.16]} />
      </mesh>
      {[-0.54, -0.5, -0.46].map((x) => (
        <mesh key={x} position={[x, 0.23, 0]} material={charcoal}>
          <boxGeometry args={[0.016, 0.02, 0.17]} />
        </mesh>
      ))}

      {/* the end cap */}
      <mesh position={[-0.64, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} material={orange}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
      </mesh>
    </group>
  )
})
