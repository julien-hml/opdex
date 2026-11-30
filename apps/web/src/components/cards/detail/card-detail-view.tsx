import type { CardDetail } from "@opdex/api"
import { useTranslation } from "react-i18next"
import {
  CARD_LANGUAGES,
  CARD_LANGUAGE_CODES,
  type CardLanguage,
  RARITY_SHORT,
  cardImageSrc,
} from "@/lib/cards"
import { isFoil } from "@/lib/tilt"
import { cn } from "@/lib/utils"
import { CollectionControls } from "../../collection/collection-controls"
import { cardTransitionName } from "../card-grid"
import { HoloCard } from "../holo-card"
import { CardPrice } from "./card-price"
import { CardPrints } from "./card-prints"
import { CardStats } from "./card-stats"
import { CardText } from "./card-text"
import { PriceHistoryChart } from "./price-history-chart"

type LanguageSwitchProps = {
  card: CardDetail
  language: CardLanguage
  onChange: (language: CardLanguage) => void
}

const LanguageSwitch = ({ card, language, onChange }: LanguageSwitchProps) => {
  const { t } = useTranslation()

  return (
    <div className="flex gap-1" role="group" aria-label={t("cards.language")}>
      {CARD_LANGUAGES.map((lang) => (
        <button
          key={lang}
          type="button"
          disabled={!card.languages.includes(lang)}
          onClick={() => onChange(lang)}
          data-testid={`detail-language-${lang}`}
          aria-pressed={lang === language}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-black transition-colors disabled:opacity-30",
            lang === language
              ? "bg-white text-black"
              : "bg-white/10 hover:bg-white/20",
          )}
        >
          {CARD_LANGUAGE_CODES[lang]}
        </button>
      ))}
    </div>
  )
}

type CardDetailViewProps = {
  card: CardDetail
  language: CardLanguage
  onLanguageChange: (language: CardLanguage) => void
}

export const CardDetailView = ({
  card,
  language,
  onLanguageChange,
}: CardDetailViewProps) => {
  const text = card.localization

  return (
    <div className="grid w-full items-center gap-6 md:gap-8 md:grid-cols-[1fr_minmax(0,400px)]">
      <div className="flex min-w-0 flex-col gap-5">
        <p className="text-primary text-xs font-black tracking-[0.2em] uppercase">
          {text?.setCode ?? card.setCode} · {card.officialId.replace("_", " ")}{" "}
          · {RARITY_SHORT[card.rarity] ?? card.rarity}
        </p>
        <h2
          className="font-heading text-4xl leading-none font-black uppercase italic sm:text-5xl"
          data-testid="card-detail-name"
        >
          {text?.name ?? card.code}
        </h2>
        <LanguageSwitch
          card={card}
          language={language}
          onChange={onLanguageChange}
        />
        <CardStats card={card} />
        <div className="grid gap-3 lg:grid-cols-2">
          <CardPrice card={card} />
          <CollectionControls card={card} />
        </div>
        <PriceHistoryChart printId={card.printId} language={card.language} />
        <CardText localization={text} />
        <CardPrints card={card} />
      </div>
      {text ? (
        <HoloCard
          foil={isFoil(card)}
          // Phones: a smaller card above the text, so it is seen first.
          className="order-first mx-auto w-full max-w-60 shadow-2xl shadow-black/60 md:order-none md:max-w-[400px]"
        >
          <img
            src={cardImageSrc(text)}
            alt={text.name}
            className="w-full rounded-[inherit]"
            style={{ viewTransitionName: cardTransitionName(card.printId) }}
            data-testid="card-detail-image"
          />
        </HoloCard>
      ) : null}
    </div>
  )
}
