import { createBillboardAtlas, createCar, createCity, createHelicopter, Geometry } from './geometry'
import { cameraMatrix, clamp, lerp3, mix, smooth } from './math'
import type { Vec3 } from './math'
import { introPose, sampleCamera, sampleIntro } from './camera'
import { meshFragment, meshVertex, postFragment, screenVertex, skyFragment } from './shaders'

export type WorldInput = {
  progress: number
  reduced: boolean
  driving: boolean
  throttle: number
  steer: number
  pointer: [number, number]
  replay: number
}

export type Telemetry = {
  speed: number
  x: number
  z: number
  velocity: number
  camera: Vec3
}

type Program = {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
  attributes: Record<string, number>
}

export function createWorld(canvas: HTMLCanvasElement, input: WorldInput, onTelemetry: (data: Telemetry) => void) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })
  if (!gl) {
    canvas.dataset.engineError = 'WebGL unavailable'
    return null
  }
  const buffers: WebGLBuffer[] = [], programs: WebGLProgram[] = [], textures: WebGLTexture[] = []
  const shaders: WebGLShader[] = []

  function program(vertex: string, fragment: string, uniforms: string[], attributes: string[]): Program {
    const compile = (type: number, source: string) => {
      const shader = gl!.createShader(type)!
      shaders.push(shader)
      gl!.shaderSource(shader, source)
      gl!.compileShader(shader)
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(shader) || 'Shader compilation failed')
      return shader
    }
    const result = gl!.createProgram()!
    programs.push(result)
    gl!.attachShader(result, compile(gl!.VERTEX_SHADER, vertex))
    gl!.attachShader(result, compile(gl!.FRAGMENT_SHADER, fragment))
    gl!.linkProgram(result)
    if (!gl!.getProgramParameter(result, gl!.LINK_STATUS)) throw new Error(gl!.getProgramInfoLog(result) || 'Shader linking failed')
    return {
      program: result,
      uniforms: Object.fromEntries(uniforms.map(name => [name, gl!.getUniformLocation(result, name)])),
      attributes: Object.fromEntries(attributes.map(name => [name, gl!.getAttribLocation(result, name)])),
    }
  }

  let mesh: Program, sky: Program, post: Program
  try {
    const derivatives = gl.getExtension('OES_standard_derivatives')
    const fragment = derivatives ? `#extension GL_OES_standard_derivatives : enable\n#define FILTER_FACADES\n${meshFragment}` : meshFragment
    mesh = program(meshVertex, fragment, ['uMatrix', 'uModel', 'uTime', 'uCamera', 'uNight', 'uAtlas', 'uTint'], ['aPosition', 'aNormal', 'aColor', 'aMaterial', 'aUv'])
    sky = program(screenVertex, skyFragment, ['uRight', 'uUp', 'uForward', 'uAspect', 'uFov', 'uTime', 'uNight'], ['aPosition'])
    post = program(screenVertex, postFragment, ['uScene', 'uResolution', 'uVelocity', 'uTime'], ['aPosition'])
  } catch (error) {
    canvas.dataset.engineError = error instanceof Error ? error.message : 'Renderer unavailable'
    programs.forEach(value => gl.deleteProgram(value))
    shaders.forEach(value => gl.deleteShader(value))
    return null
  }

  function upload(data: number[]) {
    const buffer = gl!.createBuffer()!
    buffers.push(buffer)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer)
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW)
    return { buffer, count: data.length / 12 }
  }
  const city = upload(createCity().data)
  const car = upload(createCar().data)
  const helicopter = upload(createHelicopter().data)
  const rotorGeometry = new Geometry()
  rotorGeometry.box(0, 2.25, 0, 12, .04, .18, [.11, .12, .18])
  rotorGeometry.box(0, 2.25, 0, .18, .04, 12, [.11, .12, .18])
  const rotor = upload(rotorGeometry.data)
  const quad = gl.createBuffer()!
  buffers.push(quad)
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)

  function texture() {
    const result = gl!.createTexture()!
    textures.push(result)
    gl!.bindTexture(gl!.TEXTURE_2D, result)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    return result
  }
  const atlas = texture()
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([21, 19, 34, 255]))
  const image = new Image()
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic')
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    dirty = true
  }
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(createBillboardAtlas())}`
  const sceneTexture = texture()
  const framebuffer = gl.createFramebuffer()!
  const depth = gl.createRenderbuffer()!
  let width = 0, height = 0
  let quality = 1
  let dirty = true, destroyed = false, frame = 0
  let smoothedProgress = input.progress, previousProgress = input.progress
  let previousTime = performance.now(), worldTime = 0, introStart = previousTime
  let lastReplay = input.replay, lastTelemetry = 0, slowFrames = 0, fastFrames = 0
  const qualityWarmup = previousTime
  let wasDriving = false, driveX = 0, driveZ = 100, driveSpeed = 0, driveYaw = 0
  let currentCamera = introPose.position
  let currentTarget = introPose.target
  let currentFov = introPose.fov, currentRoll = introPose.roll
  let lastReduced = input.reduced

  const resize = () => { dirty = true }
  window.addEventListener('resize', resize, { passive: true })
  const onVisibility = () => {
    if (!document.hidden) {
      previousTime = performance.now()
      if (!frame) frame = requestAnimationFrame(render)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  function bindGeometry(geometry: { buffer: WebGLBuffer }) {
    gl!.bindBuffer(gl!.ARRAY_BUFFER, geometry.buffer)
    const stride = 48
    const attributes: [string, number, number][] = [['aPosition', 3, 0], ['aNormal', 3, 12], ['aColor', 3, 24], ['aMaterial', 1, 36], ['aUv', 2, 40]]
    for (const [name, size, offset] of attributes) {
      const location = mesh.attributes[name]
      if (location < 0) continue
      gl!.enableVertexAttribArray(location)
      gl!.vertexAttribPointer(location, size, gl!.FLOAT, false, stride, offset)
    }
  }
  function bindQuad(shader: Program) {
    for (const location of Object.values(mesh.attributes)) if (location >= 0) gl!.disableVertexAttribArray(location)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, quad)
    gl!.enableVertexAttribArray(shader.attributes.aPosition)
    gl!.vertexAttribPointer(shader.attributes.aPosition, 2, gl!.FLOAT, false, 0, 0)
  }

  function render(now: number) {
    frame = 0
    if (destroyed || document.hidden || gl!.isContextLost()) return
    const rawDt = (now - previousTime) / 1000
    const dt = Math.min(.08, rawDt)
    previousTime = now
    if (!input.reduced) worldTime += dt
    if (input.replay !== lastReplay) {
      lastReplay = input.replay
      introStart = now
      currentCamera = introPose.position
      currentTarget = introPose.target
    }
    const progressChanged = Math.abs(smoothedProgress - input.progress) > .00003
    smoothedProgress = input.reduced ? input.progress : mix(smoothedProgress, input.progress, 1 - Math.exp(-dt * 9))
    const velocity = clamp(Math.abs(smoothedProgress - previousProgress) / Math.max(dt, .001) * 5)
    previousProgress = smoothedProgress
    const shouldRender = dirty || !input.reduced || progressChanged || lastReduced !== input.reduced || wasDriving !== input.driving
    lastReduced = input.reduced
    if (!shouldRender) {
      frame = requestAnimationFrame(render)
      return
    }
    const mobile = canvas.clientWidth < 760
    const pixelBudget = mobile ? 1_800_000 : 4_000_000
    const maxDensity = Math.sqrt(pixelBudget / Math.max(1, canvas.clientWidth * canvas.clientHeight))
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2, maxDensity) * (input.reduced ? 1 : quality)
    canvas.dataset.renderScale = dpr.toFixed(2)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (w !== width || h !== height || dirty) {
      width = w; height = h
      canvas.width = w; canvas.height = h
      gl!.bindTexture(gl!.TEXTURE_2D, sceneTexture)
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, w, h, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null)
      gl!.bindRenderbuffer(gl!.RENDERBUFFER, depth)
      gl!.renderbufferStorage(gl!.RENDERBUFFER, gl!.DEPTH_COMPONENT16, w, h)
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer)
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, sceneTexture, 0)
      gl!.framebufferRenderbuffer(gl!.FRAMEBUFFER, gl!.DEPTH_ATTACHMENT, gl!.RENDERBUFFER, depth)
      dirty = false
    }
    if (!input.reduced && now - qualityWarmup > 8000 && rawDt < .3) {
      slowFrames = rawDt > .04 ? slowFrames + 1 : Math.max(0, slowFrames - 2)
      fastFrames = rawDt < .023 ? fastFrames + 1 : 0
      if (slowFrames > 180) { quality = Math.max(mobile ? .75 : .8, quality - .1); slowFrames = 0 }
      if (fastFrames > 300) { quality = Math.min(1, quality + .05); fastFrames = 0 }
    }

    const pose = sampleCamera(smoothedProgress)
    let targetPosition = pose.position, targetLook = pose.target
    let targetFov = pose.fov, targetRoll = pose.roll
    if (input.driving) {
      if (!wasDriving) { driveX = 0; driveZ = 100; driveSpeed = 0; driveYaw = 0 }
      driveSpeed = clamp(driveSpeed + (input.throttle * 26 - driveSpeed * .3) * dt, -13, 60)
      driveYaw = mix(driveYaw, -input.steer * .22, 1 - Math.exp(-dt * 6))
      driveX = clamp(driveX + input.steer * Math.abs(driveSpeed) * .23 * dt, -9, 9)
      driveZ -= driveSpeed * dt
      if (driveZ < -900) driveZ = 240
      if (driveZ > 260) driveZ = -880
      targetPosition = [driveX + driveYaw * 6, 3.8 + Math.abs(driveSpeed) * .012, driveZ + 10.5]
      targetLook = [driveX - driveYaw * 15, 1.3, driveZ - 30]
      targetFov = (66 + Math.abs(driveSpeed) * .26) * Math.PI / 180
      targetRoll = -input.steer * Math.min(.035, Math.abs(driveSpeed) * .001)
    } else if (!input.reduced && smoothedProgress < .008) {
      const intro = sampleIntro((now - introStart) / 6200)
      targetPosition = intro.position
      targetLook = intro.target
      targetFov = intro.fov
      targetRoll = intro.roll
    }
    wasDriving = input.driving
    const damping = input.reduced ? 1 : 1 - Math.exp(-dt * (input.driving ? 5 : 8))
    const previousCamera = currentCamera
    currentCamera = lerp3(currentCamera, targetPosition, damping)
    const cameraSpeed = Math.hypot(...currentCamera.map((value, i) => value - previousCamera[i])) / Math.max(dt, .001)
    currentTarget = lerp3(currentTarget, targetLook, damping)
    currentFov = mix(currentFov, targetFov, damping)
    currentRoll = mix(currentRoll, targetRoll, damping)
    const camera: Vec3 = [...currentCamera]
    const target: Vec3 = [...currentTarget]
    if (!input.reduced && !input.driving) {
      camera[0] += Math.sin(worldTime * .4) * 1.1 + input.pointer[0] * 2
      camera[1] += Math.cos(worldTime * .5) * .3 + input.pointer[1] * .6
      target[0] += input.pointer[0] * 4
      target[1] -= input.pointer[1] * 2
    }
    const night = .25 + smooth(clamp(smoothedProgress * 1.9)) * .55
    const cameraData = cameraMatrix(camera, target, width / height, currentFov, currentRoll)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer)
    gl!.viewport(0, 0, width, height)
    gl!.disable(gl!.DEPTH_TEST)
    gl!.useProgram(sky.program)
    bindQuad(sky)
    gl!.uniform3fv(sky.uniforms.uRight, cameraData.right)
    gl!.uniform3fv(sky.uniforms.uUp, cameraData.up)
    gl!.uniform3fv(sky.uniforms.uForward, cameraData.forward)
    gl!.uniform1f(sky.uniforms.uAspect, width / height)
    gl!.uniform1f(sky.uniforms.uFov, currentFov)
    gl!.uniform1f(sky.uniforms.uTime, worldTime)
    gl!.uniform1f(sky.uniforms.uNight, night)
    gl!.drawArrays(gl!.TRIANGLES, 0, 6)
    gl!.enable(gl!.DEPTH_TEST)
    gl!.clear(gl!.DEPTH_BUFFER_BIT)
    gl!.useProgram(mesh.program)
    gl!.uniformMatrix4fv(mesh.uniforms.uMatrix, false, cameraData.matrix)
    gl!.uniform3fv(mesh.uniforms.uCamera, camera)
    gl!.uniform1f(mesh.uniforms.uTime, worldTime)
    gl!.uniform1f(mesh.uniforms.uNight, night)
    gl!.uniform3f(mesh.uniforms.uTint, 1, 1, 1)
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, atlas)
    gl!.uniform1i(mesh.uniforms.uAtlas, 0)
    gl!.uniform4f(mesh.uniforms.uModel, 0, 0, 0, 0)
    bindGeometry(city)
    gl!.drawArrays(gl!.TRIANGLES, 0, city.count)
    bindGeometry(car)
    const playerZ = input.driving ? driveZ : 90 - smoothedProgress * 700 - Math.sin(worldTime * .13) * 13
    gl!.uniform4f(mesh.uniforms.uModel, input.driving ? driveX : -3.2, .03, playerZ, input.driving ? driveYaw : 0)
    gl!.drawArrays(gl!.TRIANGLES, 0, car.count)
    for (let i = 0; i < 18; i++) {
      const direction = i % 2 ? 1 : -1
      const z = ((i * 73 + worldTime * (8 + i % 4 * 2) * direction + 2400) % 1200) - 960
      gl!.uniform4f(mesh.uniforms.uModel, direction * 3.4, .03, z, direction > 0 ? Math.PI : 0)
      gl!.uniform3f(mesh.uniforms.uTint, i % 3 === 0 ? .43 : 1, i % 3 === 1 ? .65 : .9, 1)
      gl!.drawArrays(gl!.TRIANGLES, 0, car.count)
    }
    gl!.uniform3f(mesh.uniforms.uTint, 1, 1, 1)
    const heliX = Math.sin(worldTime * .045) * 135, heliZ = -300 + Math.cos(worldTime * .045) * 135
    gl!.uniform4f(mesh.uniforms.uModel, heliX, 65, heliZ, worldTime * .045)
    bindGeometry(helicopter)
    gl!.drawArrays(gl!.TRIANGLES, 0, helicopter.count)
    gl!.uniform4f(mesh.uniforms.uModel, heliX, 65, heliZ, worldTime * 24)
    bindGeometry(rotor)
    gl!.drawArrays(gl!.TRIANGLES, 0, rotor.count)
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.disable(gl!.DEPTH_TEST)
    gl!.useProgram(post.program)
    bindQuad(post)
    gl!.bindTexture(gl!.TEXTURE_2D, sceneTexture)
    gl!.uniform1i(post.uniforms.uScene, 0)
    gl!.uniform2f(post.uniforms.uResolution, width, height)
    const speedEffect = input.reduced ? 0 : Math.max(velocity, input.driving ? Math.abs(driveSpeed) / 85 : Math.min(.6, cameraSpeed / 200))
    gl!.uniform1f(post.uniforms.uVelocity, speedEffect)
    gl!.uniform1f(post.uniforms.uTime, worldTime)
    gl!.drawArrays(gl!.TRIANGLES, 0, 6)
    if (input.reduced || now - lastTelemetry > 90) {
      onTelemetry({ speed: input.reduced ? 0 : input.driving ? Math.abs(driveSpeed) * 3.6 : Math.min(399, cameraSpeed * 1.4 + 24), x: input.driving ? driveX : camera[0], z: input.driving ? driveZ : camera[2], velocity: speedEffect, camera })
      lastTelemetry = now
    }
    canvas.dataset.camera = camera.map(value => value.toFixed(1)).join(',')
    canvas.dataset.progress = smoothedProgress.toFixed(4)
    canvas.dataset.worldTime = worldTime.toFixed(3)
    canvas.dataset.vehicle = `${driveX.toFixed(2)},${driveZ.toFixed(2)}`
    frame = requestAnimationFrame(render)
  }
  frame = requestAnimationFrame(render)

  return {
    destroy() {
      destroyed = true
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      image.onload = null
      buffers.forEach(value => gl.deleteBuffer(value))
      textures.forEach(value => gl.deleteTexture(value))
      programs.forEach(value => gl.deleteProgram(value))
      shaders.forEach(value => gl.deleteShader(value))
      gl.deleteFramebuffer(framebuffer)
      gl.deleteRenderbuffer(depth)
    },
  }
}
