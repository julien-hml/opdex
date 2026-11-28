import type { QueryClient } from "@tanstack/react-query"
import type { TFunction } from "i18next"
import type { Locale } from "@/i18n/locales"
import { type CardLanguage, cardImageSrc, pickSetName } from "@/lib/cards"
import { type SourceCard, buildListImageBlocks } from "@/lib/list-image/content"
import type {
  ListImageContent,
  ListImageSection,
  ListImageTheme,
} from "@/lib/list-image/types"
import {
  type CollectionView,
  collectionCardsQuery,
  collectionSummaryQuery,
} from "@/lib/queries/collection"
import { meQuery } from "@/lib/queries/me"
import { setsQuery } from "@/lib/queries/sets"

const VIEW_OF: Record<ListImageSection, CollectionView> = {
  wanted: "wanted",
  duplicates: "duplicates",
  collection: "cards",
}

export type ListImageOptions = {
  lang: CardLanguage
  // One set, or every set of the collection.
  setCode: string | null
  theme: ListImageTheme
  sections: ListImageSection[]
}

type Context = { queryClient: QueryClient; t: TFunction; locale: Locale }

const kickerKey = (sections: ListImageSection[]) => {
  if (sections.length === 1 && sections[0] === "wanted") {
    return "listImage.kickerWanted"
  }

  return sections.includes("duplicates")
    ? "listImage.kickerTrade"
    : "listImage.kickerCollection"
}

// Cards of each chosen section, with the image URL the canvas loads.
const fetchSections = async (
  { queryClient }: Context,
  { lang, sections }: ListImageOptions,
) => {
  const cards: Record<ListImageSection, SourceCard[]> = {
    wanted: [],
    duplicates: [],
    collection: [],
  }

  await Promise.all(
    sections.map(async (section) => {
      const list = await queryClient.fetchQuery(
        collectionCardsQuery(lang, VIEW_OF[section]),
      )

      cards[section] = list.map((card) => ({
        ...card,
        imageSrc: cardImageSrc(card),
      }))
    }),
  )

  return cards
}

// Owned / total of the set, or of every set.
const fetchProgress = async (
  { queryClient, locale, t }: Context,
  { lang, setCode }: ListImageOptions,
) => {
  const [summary, sets] = await Promise.all([
    queryClient.fetchQuery(collectionSummaryQuery(lang)),
    queryClient.fetchQuery(setsQuery),
  ])

  if (!setCode) {
    return {
      scope: t("listImage.allSets"),
      owned: summary.unique,
      total: summary.sets.reduce((acc, entry) => acc + entry.total, 0),
    }
  }

  const set = summary.sets.find((entry) => entry.code === setCode)
  const name = pickSetName(
    sets.find((s) => s.code === setCode)?.names ?? {},
    locale,
  )

  return {
    scope: name ? `${setCode} · ${name}` : setCode,
    owned: set?.owned ?? 0,
    total: set?.total ?? 0,
  }
}

// Everything the canvas draws, from the cached (or fetched) collection data.
export const collectListImageContent = async (
  context: Context,
  options: ListImageOptions,
): Promise<ListImageContent> => {
  const { t } = context
  const [me, progress, cards] = await Promise.all([
    context.queryClient.fetchQuery(meQuery),
    fetchProgress(context, options),
    fetchSections(context, options),
  ])

  return {
    theme: options.theme,
    kicker: t(kickerKey(options.sections)),
    user: { name: me?.name ?? "", avatarSrc: me?.image ?? null },
    scope: progress.scope,
    language: t(`cardLanguages.${options.lang}`),
    owned: progress.owned,
    total: progress.total,
    totalLabel: t("listImage.total", { count: progress.total }),
    blocks: buildListImageBlocks({
      sections: options.sections,
      setCode: options.setCode,
      cards,
      titles: {
        wanted: t("listImage.sections.wanted"),
        duplicates: t("listImage.sections.duplicates"),
        collection: t("listImage.sections.collection"),
      },
      counts: {
        wanted: (count) => t("listImage.counts.cards", { count }),
        duplicates: (count) => t("listImage.counts.duplicates", { count }),
        collection: (count) => t("listImage.counts.cards", { count }),
      },
    }),
    footer: window.location.host,
    emptyLabel: t("listImage.empty"),
  }
}
