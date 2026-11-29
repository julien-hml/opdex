import { useQuery } from "@tanstack/react-query"
import { CheckIcon, PlusIcon } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import type { CardLanguage } from "@/lib/cards"
import { printQuantitiesQuery, useSetQuantity } from "@/lib/queries/collection"

// One more copy of the print, when the scan did not add it. Disabled until
// The copies owned are loaded, so the add never overwrites them.
export const AddCopyButton = ({
  printId,
  lang,
}: {
  printId: string
  lang: CardLanguage
}) => {
  const { t } = useTranslation()
  const { isSuccess } = useQuery(printQuantitiesQuery(printId))
  const change = useSetQuantity({ printId, lang })
  const [added, setAdded] = useState(false)

  return (
    <Button
      disabled={!isSuccess || added}
      onClick={() => {
        change(1)
        setAdded(true)
      }}
      data-testid="scan-add"
    >
      {added ? <CheckIcon /> : <PlusIcon />}
      {t(added ? "scan.addedOne" : "scan.add")}
    </Button>
  )
}
