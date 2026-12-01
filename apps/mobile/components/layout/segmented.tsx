import { Text } from "@/components/ui/text"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type SegmentedProps<TValue extends string> = {
  options: readonly { value: TValue; label: string; disabled?: boolean }[]
  value?: TValue
  onChange: (value: TValue) => void
}

// A single choice among a few options (RNR toggle group, outline).
export const Segmented = <TValue extends string>({
  options,
  value,
  onChange,
}: SegmentedProps<TValue>) => (
  <ToggleGroup
    type="single"
    variant="outline"
    size="sm"
    value={value}
    onValueChange={(next) => {
      if (next) {
        onChange(next as TValue)
      }
    }}
  >
    {options.map((option, index) => (
      <ToggleGroupItem
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        isFirst={index === 0}
        isLast={index === options.length - 1}
        aria-label={option.label}
      >
        <Text>{option.label}</Text>
      </ToggleGroupItem>
    ))}
  </ToggleGroup>
)
