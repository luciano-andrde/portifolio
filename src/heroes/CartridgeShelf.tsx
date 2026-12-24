import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { Box3, CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3, type PerspectiveCamera } from 'three'
import { createCartridgeLogo, createCartridgeMaterial } from '../gb-cartridge'

export type CartridgeDesign = {
  number: string
  shell: string
  /** Text colour of the flat version shown while the 3D loads. */
  ink: string
  /** Part of the hero illustration printed on the label: x, y and side, in image pixels. */
  scene: [number, number, number]
}

const labelSize = 1024
const restX = .1
const restY = -.3

function loadImage(source: string) {
  const image = new Image()
  image.src = source
  return image.decode().then(() => image)
}

/** Label artwork. The cartridge material shows the area from 12% to 87% across and 12% to 86% down. */
function paintLabel(art: CanvasImageSource, { number, scene: [sceneX, sceneY, side] }: CartridgeDesign) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = labelSize
  const context = canvas.getContext('2d')!
  context.fillStyle = '#0f1a14'
  context.fillRect(0, 0, labelSize, labelSize)
  const border = 10
  context.translate(.12 * labelSize + border, .12 * labelSize + border)
  const width = .75 * labelSize - border * 2
  const height = .74 * labelSize - border * 2
  const caption = height * .22
  context.imageSmoothingEnabled = false
  context.drawImage(art, sceneX, sceneY, side, side * (height - caption) / width, 0, 0, width, height - caption)
  context.fillStyle = '#c6dc9c'
  context.fillRect(0, height - caption, width, caption)
  context.fillStyle = '#0f1a14'
  context.textBaseline = 'middle'
  context.font = '132px "Jersey 20", monospace'
  context.fillText(number, 40, height - caption / 2)
  context.textAlign = 'right'
  context.font = '84px "Jersey 20", monospace'
  context.fillText('Em breve', width - 40, height - caption / 2)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function Cartridge({ model, height, slot, index, started }: { model: Group, height: number, slot: HTMLElement, index: number, started: boolean }) {
  const group = useRef<Group>(null)
  const { invalidate, gl, size } = useThree()
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const target = useRef({ x: restX, y: restY, lift: 0, spin: reduced ? 0 : -Math.PI * 2 })
  const current = useRef({ ...target.current })

  const place = useMemo(() => {
    const canvas = gl.domElement.getBoundingClientRect()
    const box = slot.getBoundingClientRect()
    return {
      x: box.left + box.width / 2 - canvas.left - size.width / 2,
      y: size.height / 2 - (box.top + box.height / 2 - canvas.top),
      scale: box.height * .9 / height,
    }
  }, [gl, size, slot, height])

  // Each cartridge makes one turn into place the first time the shelf is seen.
  useEffect(() => {
    if (!started) return
    const timer = setTimeout(() => { target.current.spin = 0; invalidate() }, reduced ? 0 : index * 110)
    return () => clearTimeout(timer)
  }, [started, index, reduced, invalidate])

  useEffect(() => {
    if (reduced) return
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const box = slot.getBoundingClientRect()
      target.current.y = ((event.clientX - box.left) / box.width - .5) * 1.3
      target.current.x = ((event.clientY - box.top) / box.height - .5) * .7
      target.current.lift = 1
      invalidate()
    }
    const leave = () => { Object.assign(target.current, { x: restX, y: restY, lift: 0 }); invalidate() }
    const turn = () => { target.current.spin += Math.PI * 2; invalidate() }
    slot.addEventListener('pointermove', move)
    slot.addEventListener('pointerleave', leave)
    slot.addEventListener('click', turn)
    return () => {
      slot.removeEventListener('pointermove', move)
      slot.removeEventListener('pointerleave', leave)
      slot.removeEventListener('click', turn)
    }
  }, [slot, reduced, invalidate])

  useFrame((_, delta) => {
    const now = current.current
    const goal = target.current
    const time = Math.min(delta, .05)
    let distance = 0
    for (const key of ['x', 'y', 'lift', 'spin'] as const) {
      const step = goal[key] - now[key]
      now[key] += step * (1 - Math.exp(-(key === 'spin' ? 4 : 9) * time))
      distance += Math.abs(step)
    }
    group.current!.rotation.set(now.x, now.y + now.spin, 0)
    group.current!.position.set(place.x, place.y + now.lift * 10, 0)
    group.current!.scale.setScalar(place.scale * (1 + now.lift * .04))
    if (distance > .002) invalidate()
  })

  return <group ref={group}>{/* It sits back to front inside the console. */}<group rotation-y={Math.PI}><primitive object={model} /></group></group>
}

function Shelf({ designs, slots, started, onReady }: Props & { started: boolean }) {
  const { scene } = useGLTF('/models/console-otimizado.glb')
  const { camera, size, invalidate } = useThree()
  const [models, setModels] = useState<Group[]>([])
  const { base, height, plainMap } = useMemo(() => {
    scene.updateMatrixWorld(true)
    const base = new Group()
    let plainMap: MeshStandardMaterial['map'] = null
    scene.traverse(object => {
      if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
      if (object.material.name === 'Cartridge_2') plainMap = object.material.map
      // The cartridge in the console: shell and circuit board.
      if (object.material.name !== 'Cartridge') return
      const part = new Mesh(object.geometry, object.material)
      part.name = object.name
      object.matrixWorld.decompose(part.position, part.quaternion, part.scale)
      base.add(part)
    })
    const bounds = new Box3().setFromObject(base)
    const center = bounds.getCenter(new Vector3())
    for (const part of base.children) part.position.sub(center)
    return { base, height: bounds.getSize(new Vector3()).y, plainMap }
  }, [scene])

  // One unit is one CSS pixel at the shelf, seen from far enough to keep the side cartridges undistorted.
  useEffect(() => {
    const view = camera as PerspectiveCamera
    const distance = Math.max(size.width, size.height) * 5
    view.position.set(0, 0, distance)
    view.fov = 2 * Math.atan(size.height / 2 / distance) * 180 / Math.PI
    view.near = distance / 2
    view.far = distance * 2
    view.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])

  useEffect(() => {
    let cancelled = false
    const disposables: { dispose: () => void }[] = []
    Promise.all([loadImage('/images/mini-boy-night.webp'), document.fonts.load('84px "Jersey 20"').catch(() => [])]).then(([illustration]) => {
      if (cancelled) return
      const logo = createCartridgeLogo()
      disposables.push(logo)
      setModels(designs.map(design => {
        const model = base.clone(true)
        const shell = model.getObjectByName('cartridge_low_Cartridge_0') as Mesh
        const art = paintLabel(illustration, design)
        const material = createCartridgeMaterial(shell.material as MeshStandardMaterial, { plainMap, logo, art, glint: { value: 0 }, shell: design.shell })
        shell.material = material
        disposables.push(art, material)
        return model
      }))
      onReady()
    }, () => { /* The flat cartridges stay on screen. */ })
    return () => {
      cancelled = true
      for (const item of disposables) item.dispose()
    }
  }, [designs, base, plainMap, onReady])

  return models.map((model, index) => <Cartridge key={designs[index].number} model={model} height={height} slot={slots[index]} index={index} started={started} />)
}

type Props = { designs: CartridgeDesign[], slots: HTMLElement[], onReady: () => void }

export default function CartridgeShelf(props: Props) {
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      setStarted(true)
      observer.disconnect()
    }, { threshold: .4 })
    for (const slot of props.slots) observer.observe(slot)
    return () => observer.disconnect()
  }, [props.slots])

  return <Canvas style={{ pointerEvents: 'none' }} frameloop="demand" dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
    {/* Same light as the console intro. */}
    <ambientLight intensity={.65} />
    <directionalLight position={[4, 7, 6]} intensity={1.3} />
    <directionalLight position={[-5, 2, 3]} intensity={.45} />
    <Environment resolution={128}><color attach="background" args={['#000000']} /><Lightformer intensity={2} position={[0, 4, 5]} scale={[8, 4, 1]} /><Lightformer intensity={1} position={[-5, 0, 3]} scale={[4, 6, 1]} /></Environment>
    <Suspense fallback={null}><Shelf {...props} started={started} /></Suspense>
  </Canvas>
}
