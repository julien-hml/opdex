import { TriangleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"

// A scan that found no card: what went wrong and how to retry.
export const ScanMessage = ({ children }: { children: ReactNode }) => (
  <p
    className="bg-card flex items-start gap-3 rounded-2xl border p-5 font-semibold"
    role="alert"
    data-testid="scan-message"
  >
    <TriangleAlertIcon className="text-primary mt-0.5 size-5 shrink-0" />
    {children}
  </p>
)
