import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3, type Group } from 'three'
import { drawLcd, LCD_HEIGHT, LCD_WIDTH, type LcdScreen } from './mini-boy-lcd'

function ConsoleModel() {
  const { scene } = useGLTF('/models/console-otimizado.glb')
  const { model, center } = useMemo(() => {
    const clone = scene.clone()
    clone.traverse(object => {
      if (!(object instanceof Mesh)) return
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      if (materials.some(material => material.name.startsWith('Cartridge'))) object.visible = false
      const updated = materials.map(material => {
        if (material.name !== 'Main' || !(material instanceof MeshStandardMaterial)) return material
        const body = material.clone()
        body.onBeforeCompile = shader => {
          shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
            #ifdef USE_MAP
              vec2 bodyUv = vMapUv;
              if (bodyUv.x > .08 && bodyUv.x < .32 && bodyUv.y > .355 && bodyUv.y < .39) {
                bodyUv.x = .35 + (bodyUv.x - .08) * .4;
                bodyUv.y -= .05;
              }
              if (bodyUv.x > .60 && bodyUv.x < .72 && bodyUv.y > .73 && bodyUv.y < .90) {
                bodyUv.x = .35 + (bodyUv.x - .60) * .5;
                bodyUv.y = .30 + (bodyUv.y - .73) * .2;
              }
              diffuseColor *= texture2D(map, bodyUv);
            #endif
          `)
        }
        return body
      })
      object.material = Array.isArray(object.material) ? updated : updated[0]
    })
    const body = clone.getObjectByName('base_low_Main_0') ?? clone
    return { model: clone, center: new Box3().setFromObject(body).getCenter(new Vector3()) }
  }, [scene])
  return <primitive object={model} position={[-center.x, -center.y, -center.z]} />
}

// The LCD boots once (the name drops into place), then mirrors whatever the menu is pointing at.
function Lcd({ screen }: { screen: LcdScreen }) {
  const invalidate = useThree(state => state.invalidate)
  const booted = useRef(false)
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = LCD_WIDTH; canvas.height = LCD_HEIGHT
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace
    return map
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => {
    const context = (texture.image as HTMLCanvasElement).getContext('2d')!
    const skipBoot = booted.current || screen !== 'title' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let start = 0
    let cancelled = false
    const draw = (drop: number) => {
      drawLcd(context, screen, drop)
      texture.needsUpdate = true
      if (drop === 1) booted.current = true
      invalidate()
    }
    const step = (time: number) => {
      start ||= time
      const drop = Math.min((time - start) / 1400, 1)
      draw(drop)
      if (drop < 1) frame = requestAnimationFrame(step)
    }
    const run = () => {
      if (cancelled) return
      if (skipBoot) draw(1)
      else frame = requestAnimationFrame(step)
    }
    document.fonts.load('96px "Jersey 20"').then(run, run)
    return () => { cancelled = true; cancelAnimationFrame(frame) }
  }, [screen, texture, invalidate])
  return <mesh position={[0, .86, .6]}><planeGeometry args={[1.3, 1.17]} /><meshBasicMaterial map={texture} transparent depthWrite={false} /></mesh>
}

// Leans the console slightly toward the pointer. Renders only while it is still catching up.
function Tilt({ children, rotation }: { children: ReactNode, rotation: [number, number, number] }) {
  const group = useRef<Group>(null)
  const target = useRef({ x: 0, y: 0 })
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const move = (event: PointerEvent) => {
      if (window.scrollY > window.innerHeight) return
      target.current = { x: (event.clientY / window.innerHeight - .5) * .22, y: (event.clientX / window.innerWidth - .5) * .5 }
      invalidate()
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [invalidate])
  useFrame((_, delta) => {
    const current = group.current!.rotation
    const x = rotation[0] + target.current.x
    const y = rotation[1] + target.current.y
    const amount = 1 - Math.exp(-6 * Math.min(delta, .05))
    current.x += (x - current.x) * amount
    current.y += (y - current.y) * amount
    if (Math.abs(x - current.x) + Math.abs(y - current.y) > .001) invalidate()
  })
  return <group ref={group} rotation={rotation}>{children}</group>
}

const heroRotation: [number, number, number] = [.04, -.3, .12]

export default function MiniBoyModel({ front = false, screen = 'title' }: { front?: boolean, screen?: LcdScreen }) {
  const logo = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 720; canvas.height = 150
    const context = canvas.getContext('2d')!
    context.fillStyle = '#343c86'; context.font = 'italic 500 120px Arial, sans-serif'
    context.fillText('Andrde', 8, 115)
    const width = context.measureText('Andrde').width
    context.font = '500 35px Arial, sans-serif'; context.fillText('™', width + 22, 48)
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace
    return texture
  }, [])
  useEffect(() => () => logo.dispose(), [logo])
  const body = <><group scale={32}><ConsoleModel /></group><mesh position={[-.56, -.05, .58]}><planeGeometry args={[1.45, .3]} /><meshBasicMaterial map={logo} transparent depthWrite={false} /></mesh></>
  return <Canvas frameloop="demand" camera={{ position: [0, 0, 10], fov: front ? 40.5 : 35 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} fallback={<div className="mini-model-fallback" />}>
    <ambientLight intensity={1.8} />
    <directionalLight position={[4, 6, 8]} intensity={3} />
    <Suspense fallback={null}>{front ? body : <Tilt rotation={heroRotation}>{body}<Lcd screen={screen} /></Tilt>}</Suspense>
  </Canvas>
}
