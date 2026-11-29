/**
 * Procedural banknote-grade blue stipple-wave texture and guilloche security geometry
 * shared between the interactive CertificateCard and landscape A4 PDF export.
 */

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

/**
 * Generates crisp stippled 3D wave ridges in deep midnight-blue, cobalt, and sky-cyan,
 * echoing currency intaglio shading against a dark obsidian field.
 */
export function renderBlueStippleWaveCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): void {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const image = ctx.createImageData(width, height)
  const data = image.data

  const ridges = [
    { base: 0.56, a1: 0.13, f1: 3.1, p1: 0.35, a2: 0.045, f2: 6.4, p2: 1.1, spread: 0.13, intensity: 1.0 },
    { base: 0.72, a1: 0.11, f1: 2.6, p1: 1.55, a2: 0.038, f2: 5.3, p2: -0.4, spread: 0.14, intensity: 0.88 },
    { base: 0.87, a1: 0.08, f1: 3.4, p1: -0.8, a2: 0.025, f2: 7.1, p2: 0.7, spread: 0.12, intensity: 0.72 },
  ] as const

  for (let y = 0; y < height; y++) {
    const ny = y / height

    for (let x = 0; x < width; x++) {
      const nx = x / width

      // Deep midnight-navy to obsidian gradient base
      let r = 4 + nx * 5 + ny * 4
      let g = 9 + nx * 12 + ny * 10
      let b = 26 + nx * 32 + ny * 24

      let totalStipple = 0
      let totalGlow = 0

      for (let k = 0; k < ridges.length; k++) {
        const ridge = ridges[k]
        const center =
          ridge.base -
          ridge.a1 * Math.sin(nx * ridge.f1 + ridge.p1) -
          ridge.a2 * Math.cos(nx * ridge.f2 + ridge.p2)

        const dy = ny - center
        // Asymmetric dune shading: sharper illuminated top crest, textured trailing slope
        const sigma = dy < 0 ? ridge.spread * 0.42 : ridge.spread * 1.18
        const normD = dy / sigma
        const envelope = Math.exp(-normD * normD * 1.65)

        if (envelope > 0.015) {
          const crestBoost = dy >= -ridge.spread * 0.14 && dy <= ridge.spread * 0.22 ? 1.25 : 0.85
          const lateralShimmer =
            0.78 +
            0.22 *
              Math.sin(nx * 8.5 + k * 2.1 + Math.sin(nx * 3.0) * 1.4)
          const level = clamp01(envelope * crestBoost * lateralShimmer * ridge.intensity)

          totalGlow = Math.max(totalGlow, level * 0.65)
          totalStipple = Math.max(totalStipple, level)
        }
      }

      // Apply soft cobalt subsurface glow
      r += totalGlow * 14
      g += totalGlow * 54
      b += totalGlow * 145

      // Deterministic spatial hash for organic micro-dot stipple grain
      let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635
      h = Math.imul(h ^ (h >>> 13), 1274126177)
      const rand = ((h ^ (h >>> 16)) >>> 0) / 4294967295

      // Crisp stipple dots concentrated on lit crests
      const dotThreshold = totalStipple * 0.92
      if (rand < dotThreshold) {
        const strength = clamp01((dotThreshold - rand) / Math.max(dotThreshold, 0.001))
        const highlight = Math.pow(totalStipple, 1.35)
        r += 22 + highlight * 118 * strength
        g += 78 + highlight * 135 * strength
        b += 165 + highlight * 90 * strength
      }

      // Subtle corner vignette for contrast behind left-side typography
      const vignette = clamp01(1 - (1 - nx) * 0.28 * (1 - ny * 0.5))

      const idx = (y * width + x) * 4
      data[idx] = Math.min(255, r * vignette)
      data[idx + 1] = Math.min(255, g * vignette)
      data[idx + 2] = Math.min(255, b * vignette)
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
}

/**
 * Generates an intricate spirograph / hypotrochoid SVG path string
 * replicating official currency rosette seals.
 */
export function buildGuillocheRosettePath(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  petals = 18,
  steps = 360
): string {
  const parts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const wave =
      Math.cos(petals * t) * 0.5 + Math.cos(petals * 2 * t) * 0.2
    const radius = innerRadius + (outerRadius - innerRadius) * (0.5 + wave * 0.5)
    const x = cx + Math.cos(t) * radius
    const y = cy + Math.sin(t) * radius
    parts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
  }
  parts.push("Z")
  return parts.join(" ")
}

/**
 * Generates overlapping banknote-style sine wave SVG paths spanning `width x height`.
 */
export function buildGuillocheWavePaths(
  width: number,
  height: number,
  lineCount = 14
): string[] {
  const paths: string[] = []
  const stepX = 24
  for (let i = 0; i < lineCount; i++) {
    const phase = (i / lineCount) * Math.PI * 2
    const amp = height * (0.09 + (i % 3) * 0.03)
    const baseY = height * (0.28 + (i / lineCount) * 0.52)
    const segments: string[] = []

    for (let x = 0; x <= width; x += stepX) {
      const nx = x / width
      const y =
        baseY +
        Math.sin(nx * Math.PI * 3.5 + phase) * amp +
        Math.cos(nx * Math.PI * 7 - phase * 0.5) * (amp * 0.35)
      segments.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`)
    }
    paths.push(segments.join(" "))
  }
  return paths
}

/**
 * Draws currency-grade guilloche waves, rosette seal, corner registration marks,
 * and microprint border text directly onto a 2D canvas (used for A4 PDF generation).
 */
export function drawSecurityOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  code: string
): void {
  // 1. Overlapping banknote harmonic waves
  ctx.save()
  ctx.strokeStyle = "rgba(147, 197, 253, 0.11)"
  ctx.lineWidth = 1.25
  const waveCount = 18
  for (let i = 0; i < waveCount; i++) {
    const phase = (i / waveCount) * Math.PI * 2
    const amp = height * (0.075 + (i % 3) * 0.025)
    const baseY = height * (0.36 + (i / waveCount) * 0.48)
    ctx.beginPath()
    for (let x = 0; x <= width; x += 16) {
      const nx = x / width
      const y =
        baseY +
        Math.sin(nx * Math.PI * 3.6 + phase) * amp +
        Math.cos(nx * Math.PI * 7.2 - phase * 0.6) * (amp * 0.32)
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()

  // 2. Precision guilloche security rosette behind the right credential seal zone
  const sealCx = width - 290
  const sealCy = 310
  ctx.save()
  for (const [outer, inner, petals, alpha] of [
    [138, 102, 24, 0.22],
    [114, 82, 18, 0.16],
    [88, 62, 12, 0.2],
  ] as const) {
    ctx.strokeStyle = `rgba(147, 197, 253, ${alpha})`
    ctx.lineWidth = 1.3
    ctx.beginPath()
    for (let i = 0; i <= 360; i++) {
      const t = (i / 360) * Math.PI * 2
      const w = Math.cos(petals * t) * 0.5 + Math.cos(petals * 2 * t) * 0.2
      const r = inner + (outer - inner) * (0.5 + w * 0.5)
      const px = sealCx + Math.cos(t) * r
      const py = sealCy + Math.sin(t) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.stroke()
  }

  ctx.strokeStyle = "rgba(191, 219, 254, 0.35)"
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(sealCx, sealCy, 54, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = "rgba(191, 219, 254, 0.72)"
  ctx.font = "700 18px monospace"
  ctx.textAlign = "center"
  ctx.fillText("TINDY", sealCx, sealCy + 6)
  ctx.textAlign = "left"
  ctx.restore()

  // 3. Banknote double security frame & corner calibration ticks
  ctx.save()
  ctx.strokeStyle = "rgba(147, 197, 253, 0.26)"
  ctx.lineWidth = 2
  ctx.strokeRect(44, 44, width - 88, height - 88)

  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)"
  ctx.lineWidth = 1.25
  ctx.strokeRect(62, 62, width - 124, height - 124)

  // Corner L-brackets
  const corners = [
    [62, 62, 1, 1],
    [width - 62, 62, -1, 1],
    [62, height - 62, 1, -1],
    [width - 62, height - 62, -1, -1],
  ] as const
  ctx.strokeStyle = "rgba(186, 230, 253, 0.85)"
  ctx.lineWidth = 3
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath()
    ctx.moveTo(cx, cy + dy * 36)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + dx * 36, cy)
    ctx.stroke()
  }

  // 4. Microprint anti-counterfeit text border strip
  const micro = `TINDY • ${code} • `
  ctx.fillStyle = "rgba(147, 197, 253, 0.34)"
  ctx.font = "500 11px monospace"
  const repeated = micro.repeat(12)
  ctx.save()
  ctx.beginPath()
  ctx.rect(74, 46, width - 148, 16)
  ctx.clip()
  ctx.fillText(repeated, 76, 57)
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.rect(74, height - 60, width - 148, 16)
  ctx.clip()
  ctx.fillText(repeated, 76, height - 48)
  ctx.restore()

  ctx.restore()
}
