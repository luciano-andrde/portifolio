import { Suspense, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector3 } from 'three'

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

export default function MiniBoyModel({ front = false }: { front?: boolean }) {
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
  return <Canvas frameloop="demand" camera={{ position: [0, 0, 10], fov: front ? 40.5 : 35 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} fallback={<div className="mini-model-fallback" />}>
    <ambientLight intensity={1.8} />
    <directionalLight position={[4, 6, 8]} intensity={3} />
    <Suspense fallback={null}><group rotation={front ? [0, 0, 0] : [0.04, -0.3, 0.12]}><group scale={32}><ConsoleModel /></group><mesh position={[-.56, -.05, .58]}><planeGeometry args={[1.45, .3]} /><meshBasicMaterial map={logo} transparent depthWrite={false} /></mesh></group></Suspense>
  </Canvas>
}
