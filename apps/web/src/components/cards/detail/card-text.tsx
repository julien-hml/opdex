import type { CardDetail } from "@opdex/api"
import { useTranslation } from "react-i18next"

const Section = ({ title, children }: { title: string; children: string }) => (
  <section>
    <h3 className="mb-1 text-[10px] font-black tracking-[0.18em] text-white/60 uppercase">
      {title}
    </h3>
    <p className="text-sm leading-relaxed whitespace-pre-line">{children}</p>
  </section>
)

// Types, effect and trigger in the selected card language.
export const CardText = ({
  localization,
}: {
  localization: CardDetail["localization"]
}) => {
  const { t } = useTranslation()

  if (!localization) {
    return null
  }

  return (
    <>
      {localization.types.length > 0 ? (
        <Section title={t("detail.types")}>
          {localization.types.join(" / ")}
        </Section>
      ) : null}
      {localization.effect ? (
        <Section title={t("detail.effect")}>{localization.effect}</Section>
      ) : null}
      {localization.trigger ? (
        <Section title={t("detail.trigger")}>{localization.trigger}</Section>
      ) : null}
    </>
  )
}
