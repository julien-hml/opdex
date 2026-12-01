import { useColorScheme } from "nativewind"
import { useState } from "react"
import { Segmented } from "./segmented"

const SCHEMES = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const

type Scheme = (typeof SCHEMES)[number]["value"]

export const ThemePicker = () => {
  const nativewind = useColorScheme()
  const [scheme, setScheme] = useState<Scheme>("system")

  return (
    <Segmented
      options={SCHEMES}
      value={scheme}
      onChange={(next) => {
        setScheme(next)
        nativewind.setColorScheme(next)
      }}
    />
  )
}
