import { useState } from "react"
import { RotateCcw, RotateCw, Undo2, ZoomIn, ZoomOut } from "lucide-react"
import Cropper, { type Area, type Point } from "react-easy-crop"
import "react-easy-crop/react-easy-crop.css"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTranslation } from "@/hooks/use-translation"
import { cropImageToFile, type CropAreaPixels } from "./crop-image.utils"

interface ImageCropDialogProps {
  open: boolean
  imageSrc: string | null
  fileName?: string
  title?: string
  description?: string
  aspect: number
  cropShape?: "rect" | "round"
  maxWidth?: number
  maxHeight?: number
  maxOutputBytes?: number
  onOpenChange: (open: boolean) => void
  onConfirm: (file: File) => void
}

export function ImageCropDialog({
  open,
  imageSrc,
  fileName,
  title,
  description,
  aspect,
  cropShape = "round",
  maxWidth = 512,
  maxHeight = 512,
  maxOutputBytes = 3 * 1024 * 1024,
  onOpenChange,
  onConfirm,
}: ImageCropDialogProps) {
  const { t } = useTranslation()
  const resolvedTitle = title ?? t("crop.defaultTitle")
  const resolvedDescription = description ?? t("crop.defaultDesc")
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CropAreaPixels | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleReset = () => {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
  }

  const handleApply = async () => {
    if (!imageSrc || !croppedAreaPixels) return
    try {
      setProcessing(true)
      const file = await cropImageToFile(imageSrc, croppedAreaPixels, {
        rotation,
        maxWidth,
        maxHeight,
        maxOutputBytes,
        fileName,
      })
      onConfirm(file)
      onOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("crop.error"))
    } finally {
      setProcessing(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{resolvedTitle}</DialogTitle>
          <DialogDescription>{resolvedDescription}</DialogDescription>
        </DialogHeader>

        {imageSrc && (
          <div key={imageSrc} className="space-y-4">
            <div className="relative h-80 w-full overflow-hidden rounded-xl bg-muted">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={aspect}
                cropShape={cropShape}
                showGrid
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_area: Area, pixels: Area) =>
                  setCroppedAreaPixels(pixels)
                }
              />
            </div>

            <div className="flex items-center gap-3">
              <ZoomOut className="size-4 shrink-0 text-muted-foreground" />
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label={t("crop.zoomAria")}
                className="h-2 w-full cursor-pointer accent-primary"
              />
              <ZoomIn className="size-4 shrink-0 text-muted-foreground" />
              <span className="w-11 text-right text-xs text-muted-foreground tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                >
                  <RotateCcw className="size-4" />
                  −90°
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                >
                  <RotateCw className="size-4" />
                  +90°
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
              >
                <Undo2 className="size-4" />
                {t("common.reset")}
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            isLoading={processing}
            onClick={() => void handleApply()}
          >
            {t("common.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
