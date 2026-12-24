import { CanvasTexture, Color, MeshStandardMaterial, ShaderChunk, SRGBColorSpace, type Texture } from 'three'

/** Engraving that replaces the lettering of the original model. */
export function createCartridgeLogo() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024; canvas.height = 160
  const context = canvas.getContext('2d')!
  context.font = 'italic 600 105px Arial, sans-serif'; context.textAlign = 'center'
  context.fillStyle = '#ffffff'; context.fillText('Andrde', 496, 119)
  context.font = '500 32px Arial, sans-serif'; context.fillText('™', 690, 53)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

type CartridgeFinish = {
  /** Texture of the plain grey cartridge. */
  plainMap?: Texture | null
  logo: Texture
  art: Texture
  glint: { value: number }
  /** Plastic colour. Left out, the cartridge keeps the grey of the model. */
  shell?: string
}

/** The Game Boy cartridge used across the site: worn plastic, engraved logo and artwork set into the label. */
export function createCartridgeMaterial(material: MeshStandardMaterial, { plainMap, logo, art, glint, shell }: CartridgeFinish) {
  const result = material.clone()
  if (plainMap) result.map = plainMap
  result.onBeforeCompile = (shader) => {
    shader.uniforms.cartridgeLogo = { value: logo }
    shader.uniforms.cartridgeArt = { value: art }
    shader.uniforms.cartridgeGlint = glint
    if (shell) shader.uniforms.cartridgeShell = { value: new Color(shell) }
    shader.fragmentShader = `uniform sampler2D cartridgeLogo;
      uniform sampler2D cartridgeArt;
      uniform float cartridgeGlint;
      ${shell ? 'uniform vec3 cartridgeShell;' : ''}
      float cartCleanup(vec2 uv) {
        return smoothstep(.065, .08, uv.x) * (1.0 - smoothstep(.38, .40, uv.x)) * smoothstep(.415, .42, uv.y) * (1.0 - smoothstep(.465, .47, uv.y));
      }
      vec4 cleanCartSample(sampler2D source, vec2 uv) {
        vec4 original = texture2D(source, uv);
        vec2 cleanUv = vec2(uv.x, .457 + (uv.y - .42) * .08);
        return mix(original, texture2D(source, cleanUv), cartCleanup(uv));
      }\n` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sampledDiffuseColor = cleanCartSample(map, vMapUv);
        sampledDiffuseColor.rgb *= 1.0 + cartCleanup(vMapUv) * .06;
        if (vMapUv.x > .08 && vMapUv.x < .38 && vMapUv.y > .42 && vMapUv.y < .465) {
          vec4 mark = texture2D(cartridgeLogo, vec2((vMapUv.x - .08) / .30, (vMapUv.y - .42) / .045));
          sampledDiffuseColor.rgb *= 1.0 - mark.a * .12;
        }
        ${shell ? 'sampledDiffuseColor.rgb = cartridgeShell * dot(sampledDiffuseColor.rgb, vec3(.2126, .7152, .0722)) / .18;' : ''}
        if (vMapUv.x > .004 && vMapUv.x < .325 && vMapUv.y > .53 && vMapUv.y < .845) {
          vec2 labelUv = vec2((vMapUv.x - .004) / .321, (vMapUv.y - .53) / .315);
          vec2 artworkUv = vec2(mix(.12, .87, labelUv.x), mix(.14, .88, labelUv.y));
          sampledDiffuseColor.rgb = texture2D(cartridgeArt, artworkUv).rgb;
          float band = 1.0 - smoothstep(0.0, .12, abs(labelUv.x + labelUv.y * .18 - mix(-.2, 1.2, cartridgeGlint)));
          float glintFade = smoothstep(.05, .2, cartridgeGlint) * (1.0 - smoothstep(.8, .95, cartridgeGlint));
          sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(1.0), band * glintFade * .12);
        }
        diffuseColor *= sampledDiffuseColor;
      #endif
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
      ${ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'cleanCartSample(normalMap, vNormalMapUv)').replace('mapN.xy *= normalScale;', `
        mapN.xy *= normalScale;
        if (vNormalMapUv.x > .08 && vNormalMapUv.x < .38 && vNormalMapUv.y > .42 && vNormalMapUv.y < .465) {
          vec2 markUv = vec2((vNormalMapUv.x - .08) / .30, (vNormalMapUv.y - .42) / .045);
          float left = texture2D(cartridgeLogo, markUv - vec2(.003, 0.)).a;
          float right = texture2D(cartridgeLogo, markUv + vec2(.003, 0.)).a;
          float down = texture2D(cartridgeLogo, markUv - vec2(0., .018)).a;
          float up = texture2D(cartridgeLogo, markUv + vec2(0., .018)).a;
          mapN.xy += vec2(left - right, down - up) * .4;
        }
      `)}
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', ShaderChunk.aomap_fragment.replaceAll('texture2D( aoMap, vAoMapUv )', 'cleanCartSample(aoMap, vAoMapUv)'))
    shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', ShaderChunk.roughnessmap_fragment.replaceAll('texture2D( roughnessMap, vRoughnessMapUv )', 'cleanCartSample(roughnessMap, vRoughnessMapUv)'))
    shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>', ShaderChunk.metalnessmap_fragment.replaceAll('texture2D( metalnessMap, vMetalnessMapUv )', 'cleanCartSample(metalnessMap, vMetalnessMapUv)'))
  }
  return result
}
