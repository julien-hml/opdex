import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { usePreferences } from "@/hooks/use-preferences"
import { renderListImage } from "@/lib/list-image/draw"
import { LIST_IMAGE_SECTIONS } from "@/lib/list-image/types"
import { meQuery } from "@/lib/queries/me"
import {
  type ListImageOptions,
  collectListImageContent,
} from "./collect-content"

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[^\w-]+/gu, "-")
    .replace(/-+/gu, "-")
    .replace(/^-|-$/gu, "")
    .toLowerCase()

export type ListImage =
  | { status: "idle" | "generating" | "error"; url: null; fileName: string }
  | { status: "ready"; url: string; fileName: string }

// Renders the list image for the options (again when they change, cached per
// Options) as a PNG data URL for the preview and the download.
export const useListImage = (
  { lang, setCode, theme, sections }: ListImageOptions,
  enabled: boolean,
): ListImage => {
  const { t } = useTranslation()
  const { locale } = usePreferences()
  const queryClient = useQueryClient()
  // Chosen sections in the image order: a stable part of the query key.
  const chosen = LIST_IMAGE_SECTIONS.filter((section) =>
    sections.includes(section),
  )
  const query = useQuery({
    queryKey: ["listImage", lang, setCode, theme, chosen, locale],
    queryFn: async () =>
      (
        await renderListImage(
          await collectListImageContent(
            { queryClient, t, locale },
            { lang, setCode, theme, sections: chosen },
          ),
        )
      ).toDataURL("image/png"),
    enabled: enabled && chosen.length > 0,
    staleTime: 60_000,
    retry: false,
  })
  const fileName = `opdex-${slug(
    queryClient.getQueryData(meQuery.queryKey)?.name ?? "list",
  )}-${slug(setCode ?? "all")}-${lang}-${theme}.png`

  if (query.data) {
    return { status: "ready", url: query.data, fileName }
  }

  if (query.isError) {
    return { status: "error", url: null, fileName }
  }

  return {
    status: query.isFetching ? "generating" : "idle",
    url: null,
    fileName,
  }
}
