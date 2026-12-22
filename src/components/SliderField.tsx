import { clamp, formatNumber, snapToStep } from '../lib/format'

type SliderFieldProps = {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  helper?: string
  digits?: number
  suffix?: string
  editable?: boolean
  onChange: (value: number) => void
}

export function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  helper,
  digits = 0,
  suffix,
  editable = false,
  onChange,
}: SliderFieldProps) {
  const percent = ((value - min) / (max - min)) * 100

  function commitNumeric(raw: string) {
    const normalized = raw.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')
    const parsed = Number(normalized)
    if (!Number.isFinite(parsed)) return
    const snapped = snapToStep(clamp(parsed, min, max), min, step)
    onChange(clamp(snapped, min, max))
  }

  return (
    <div className="slider-field">
      <div className="slider-head">
        <label htmlFor={id}>{label}</label>
        {editable ? (
          <div className="numeric-readout">
            <input
              id={`${id}-input`}
              className="numeric-input"
              inputMode="decimal"
              aria-label={`${label}, valore numerico`}
              defaultValue={formatNumber(value, digits)}
              key={`${id}-${value}`}
              onBlur={(event) => commitNumeric(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  commitNumeric((event.target as HTMLInputElement).value)
                  ;(event.target as HTMLInputElement).blur()
                }
              }}
            />
            {suffix ? <span className="numeric-suffix">{suffix}</span> : null}
          </div>
        ) : (
          <output className="slider-value" htmlFor={id}>
            {display}
          </output>
        )}
      </div>
      <input
        id={id}
        className="slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        style={{ ['--pct' as string]: `${percent}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {helper ? <p className="slider-helper">{helper}</p> : null}
    </div>
  )
}
