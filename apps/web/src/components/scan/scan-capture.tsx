import { CameraIcon, LoaderCircleIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

type ScanCaptureProps = {
  onPhoto: (file: File) => void
  pending: boolean
}

// Phones open the back camera; computers pick a photo file.
export const ScanCapture = ({ onPhoto, pending }: ScanCaptureProps) => {
  const { t } = useTranslation()

  return (
    <label
      className={cn(
        "bg-primary text-primary-foreground flex cursor-pointer items-center justify-center gap-3 rounded-2xl px-6 py-5 text-lg font-black uppercase italic shadow-lg transition hover:brightness-110 focus-within:ring-ring focus-within:ring-2",
        pending && "pointer-events-none opacity-70",
      )}
    >
      {pending ? (
        <LoaderCircleIcon className="size-6 animate-spin" />
      ) : (
        <CameraIcon className="size-6" />
      )}
      {t(pending ? "scan.reading" : "scan.take")}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        disabled={pending}
        data-testid="scan-input"
        onChange={(event) => {
          const file = event.target.files?.[0]

          // The same photo can be picked again.
          event.target.value = ""

          if (file) {
            onPhoto(file)
          }
        }}
      />
    </label>
  )
}
