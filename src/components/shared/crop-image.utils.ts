import { translate } from "@/lib/i18n"

export interface CropAreaPixels {
  x: number
  y: number
  width: number
  height: number
}

export interface CropImageOptions {
  rotation?: number
  maxWidth?: number
  maxHeight?: number
  maxOutputBytes?: number
  fileName?: string
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", () =>
      reject(new Error(translate("crop.loadError")))
    )
    image.setAttribute("crossOrigin", "anonymous")
    image.src = src
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality)
  })
}

function getRotatedBounds(width: number, height: number, rotationDeg: number) {
  const rad = (rotationDeg * Math.PI) / 180
  return {
    width: Math.abs(Math.cos(rad) * width) + Math.abs(Math.sin(rad) * height),
    height: Math.abs(Math.sin(rad) * width) + Math.abs(Math.cos(rad) * height),
  }
}

export async function cropImageToFile(
  imageSrc: string,
  croppedAreaPixels: CropAreaPixels,
  options: CropImageOptions = {}
): Promise<File> {
  const {
    rotation = 0,
    maxWidth = 1280,
    maxHeight = 720,
    maxOutputBytes = 5 * 1024 * 1024,
    fileName = "cropped-image",
  } = options

  const image = await loadImage(imageSrc)
  const rotCanvas = document.createElement("canvas")
  const rotCtx = rotCanvas.getContext("2d")
  if (!rotCtx) {
    throw new Error("Canvas 2D context is unavailable")
  }

  const rotBounds = getRotatedBounds(
    image.naturalWidth,
    image.naturalHeight,
    rotation
  )
  rotCanvas.width = Math.max(1, Math.round(rotBounds.width))
  rotCanvas.height = Math.max(1, Math.round(rotBounds.height))

  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2)
  rotCtx.rotate((rotation * Math.PI) / 180)
  rotCtx.translate(-image.naturalWidth / 2, -image.naturalHeight / 2)
  rotCtx.drawImage(image, 0, 0)

  const scaleDown = Math.min(
    1,
    maxWidth / Math.max(1, croppedAreaPixels.width),
    maxHeight / Math.max(1, croppedAreaPixels.height)
  )

  const targetWidth = Math.max(
    1,
    Math.round(croppedAreaPixels.width * scaleDown)
  )
  const targetHeight = Math.max(
    1,
    Math.round(croppedAreaPixels.height * scaleDown)
  )

  const outCanvas = document.createElement("canvas")
  outCanvas.width = targetWidth
  outCanvas.height = targetHeight

  const outCtx = outCanvas.getContext("2d")
  if (!outCtx) {
    throw new Error("Canvas 2D context is unavailable")
  }

  outCtx.imageSmoothingEnabled = true
  outCtx.imageSmoothingQuality = "high"
  outCtx.drawImage(
    rotCanvas,
    Math.round(croppedAreaPixels.x),
    Math.round(croppedAreaPixels.y),
    Math.round(croppedAreaPixels.width),
    Math.round(croppedAreaPixels.height),
    0,
    0,
    targetWidth,
    targetHeight
  )

  const qualities = [0.92, 0.85, 0.75, 0.65]
  let blob: Blob | null = null

  for (const q of qualities) {
    const candidate = await canvasToBlob(outCanvas, "image/webp", q)
    if (!candidate) break
    blob = candidate
    if (candidate.size <= maxOutputBytes) break
  }

  if (!blob) {
    for (const q of qualities) {
      const candidate = await canvasToBlob(outCanvas, "image/jpeg", q)
      if (!candidate) break
      blob = candidate
      if (candidate.size <= maxOutputBytes) break
    }
  }

  if (!blob) {
    throw new Error(translate("crop.generateError"))
  }

  const baseName = fileName.replace(/\.[^.]+$/, "") || "image"
  const ext = blob.type === "image/jpeg" ? "jpg" : "webp"
  return new File([blob], `${baseName}.${ext}`, { type: blob.type })
}
