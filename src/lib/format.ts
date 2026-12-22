function groupThousands(integerPart: string): string {
  return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function formatNumber(value: number, digits = 0): string {
  const sign = value < 0 ? '-' : ''
  const absolute = Math.abs(value)
  const fixed = absolute.toFixed(digits)
  const [integerPart, fractionPart] = fixed.split('.')
  const grouped = groupThousands(integerPart ?? '0')
  if (digits > 0 && fractionPart !== undefined) {
    return `${sign}${grouped},${fractionPart}`
  }
  return `${sign}${grouped}`
}

export function formatEuro(value: number, digits = 0): string {
  const rounded =
    digits === 0 ? Math.round(value) : Number(value.toFixed(digits))
  return `${formatNumber(rounded, digits)} €`
}

export function formatEuroPerTon(value: number, digits = 0): string {
  return `${formatNumber(value, digits)} €/t`
}

export function formatPercent(value: number, digits = 1): string {
  return `${formatNumber(value, digits)}%`
}

export function formatTonnes(value: number, digits = 0): string {
  return `${formatNumber(value, digits)} t`
}

export function formatTonnesYear(value: number, digits = 0): string {
  return `${formatNumber(value, digits)} t/anno`
}

export function formatMultiple(value: number, digits = 2): string {
  return `${formatNumber(value, digits)}×`
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function snapToStep(value: number, min: number, step: number): number {
  const snapped = Math.round((value - min) / step) * step + min
  const decimals = String(step).includes('.')
    ? (String(step).split('.')[1]?.length ?? 0)
    : 0
  return Number(snapped.toFixed(decimals))
}
