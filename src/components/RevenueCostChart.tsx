import { useMemo } from 'react'
import {
  FIXED_ANNUAL_COST,
  TONNES_MAX,
  TONNES_MIN,
  VARIABLE_COST_PER_TON,
} from '../lib/model'
import {
  formatEuro,
  formatNumber,
  formatTonnesYear,
} from '../lib/format'

type RevenueCostChartProps = {
  tonnes: number
  unitRevenue: number
  mol: number
  breakEvenTonnes: number | null
}

const WIDTH = 760
const HEIGHT = 340
const PAD = { top: 36, right: 22, bottom: 48, left: 80 }

function formatAxisEuro(value: number): string {
  if (value >= 1_000_000) {
    return `${formatNumber(value / 1_000_000, 2)} mln`
  }
  if (value >= 1000) {
    return `${formatNumber(Math.round(value / 1000))} mila`
  }
  return formatNumber(Math.round(value))
}

function xScale(tonnes: number): number {
  const inner = WIDTH - PAD.left - PAD.right
  return PAD.left + ((tonnes - TONNES_MIN) / (TONNES_MAX - TONNES_MIN)) * inner
}

function yScale(value: number, yMax: number): number {
  const inner = HEIGHT - PAD.top - PAD.bottom
  return PAD.top + inner - (value / yMax) * inner
}

export function RevenueCostChart({
  tonnes,
  unitRevenue,
  mol,
  breakEvenTonnes,
}: RevenueCostChartProps) {
  const chart = useMemo(() => {
    const samples = 48
    const points: { t: number; revenue: number; cost: number }[] = []
    for (let i = 0; i <= samples; i += 1) {
      const t = TONNES_MIN + ((TONNES_MAX - TONNES_MIN) * i) / samples
      points.push({
        t,
        revenue: t * unitRevenue,
        cost: FIXED_ANNUAL_COST + t * VARIABLE_COST_PER_TON,
      })
    }

    const currentRevenue = tonnes * unitRevenue
    const currentCost = FIXED_ANNUAL_COST + tonnes * VARIABLE_COST_PER_TON
    const yMax =
      Math.max(
        TONNES_MAX * unitRevenue,
        FIXED_ANNUAL_COST + TONNES_MAX * VARIABLE_COST_PER_TON,
        currentRevenue,
        currentCost,
        1,
      ) * 1.08

    const revenuePath = points
      .map((point, index) => {
        const command = index === 0 ? 'M' : 'L'
        return `${command}${xScale(point.t).toFixed(2)} ${yScale(point.revenue, yMax).toFixed(2)}`
      })
      .join(' ')

    const costPath = points
      .map((point, index) => {
        const command = index === 0 ? 'M' : 'L'
        return `${command}${xScale(point.t).toFixed(2)} ${yScale(point.cost, yMax).toFixed(2)}`
      })
      .join(' ')

    const shadeFrom = breakEvenTonnes ?? TONNES_MIN
    const shadeStart = Math.min(Math.max(shadeFrom, TONNES_MIN), TONNES_MAX)
    const shadeEnd = Math.min(Math.max(tonnes, TONNES_MIN), TONNES_MAX)
    const left = Math.min(shadeStart, shadeEnd)
    const right = Math.max(shadeStart, shadeEnd)
    const shadePoints: string[] = []
    const shadeSteps = 24
    for (let i = 0; i <= shadeSteps; i += 1) {
      const t = left + ((right - left) * i) / shadeSteps
      shadePoints.push(
        `${xScale(t).toFixed(2)},${yScale(t * unitRevenue, yMax).toFixed(2)}`,
      )
    }
    for (let i = shadeSteps; i >= 0; i -= 1) {
      const t = left + ((right - left) * i) / shadeSteps
      shadePoints.push(
        `${xScale(t).toFixed(2)},${yScale(FIXED_ANNUAL_COST + t * VARIABLE_COST_PER_TON, yMax).toFixed(2)}`,
      )
    }

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * yMax)
    const xTicks = [200, 850, 1500, 2500]

    return {
      yMax,
      revenuePath,
      costPath,
      shadePoints: shadePoints.join(' '),
      currentRevenue,
      currentCost,
      yTicks,
      xTicks,
      showShade: right - left > 1,
      profitShade: tonnes >= (breakEvenTonnes ?? Number.POSITIVE_INFINITY),
    }
  }, [tonnes, unitRevenue, breakEvenTonnes])

  const currentX = xScale(tonnes)
  const breakEvenX =
    breakEvenTonnes === null
      ? null
      : xScale(Math.min(Math.max(breakEvenTonnes, TONNES_MIN), TONNES_MAX))

  return (
    <figure className="chart-card">
      <figcaption>
        <h3>Ricavi vs costi totali</h3>
        <p>Andamento sul volume da 200 a 2.500 t/anno</p>
      </figcaption>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Grafico ricavi e costi totali rispetto alle tonnellate annue"
      >
        {chart.yTicks.map((tick) => {
          const y = yScale(tick, chart.yMax)
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y}
                y2={y}
                className="chart-grid"
              />
              <text x={PAD.left - 10} y={y + 4} className="chart-axis" textAnchor="end">
                {formatAxisEuro(tick)}
              </text>
            </g>
          )
        })}

        {chart.showShade ? (
          <polygon
            points={chart.shadePoints}
            className={chart.profitShade ? 'chart-shade profit' : 'chart-shade loss'}
          />
        ) : null}

        <path d={chart.costPath} className="chart-line costs" />
        <path d={chart.revenuePath} className="chart-line revenue" />

        {breakEvenX !== null && breakEvenTonnes !== null ? (
          <g>
            <line
              x1={breakEvenX}
              x2={breakEvenX}
              y1={PAD.top}
              y2={HEIGHT - PAD.bottom}
              className="chart-marker break-even"
            />
            <circle
              cx={breakEvenX}
              cy={yScale(breakEvenTonnes * unitRevenue, chart.yMax)}
              r="5.5"
              className="chart-dot break-even"
            />
            <text
              x={breakEvenX}
              y={PAD.top - 8}
              className="chart-label"
              textAnchor="middle"
            >
              Pareggio {formatTonnesYear(breakEvenTonnes)}
            </text>
          </g>
        ) : null}

        <g>
          <line
            x1={currentX}
            x2={currentX}
            y1={PAD.top}
            y2={HEIGHT - PAD.bottom}
            className="chart-marker current"
          />
          <circle
            cx={currentX}
            cy={yScale(chart.currentRevenue, chart.yMax)}
            r="5.5"
            className="chart-dot current"
          />
          <text
            x={currentX > WIDTH * 0.62 ? currentX - 10 : currentX + 10}
            y={Math.max(yScale(chart.currentRevenue, chart.yMax) - 12, PAD.top + 16)}
            className="chart-mol"
            textAnchor={currentX > WIDTH * 0.62 ? 'end' : 'start'}
          >
            MOL {formatEuro(mol)}
          </text>
        </g>

        {chart.xTicks.map((tick) => (
          <text
            key={tick}
            x={xScale(tick)}
            y={HEIGHT - 18}
            className="chart-axis"
            textAnchor="middle"
          >
            {formatNumber(tick)}
          </text>
        ))}
        <text
          x={(PAD.left + WIDTH - PAD.right) / 2}
          y={HEIGHT - 4}
          className="chart-axis-title"
          textAnchor="middle"
        >
          Tonnellate GFRP/anno
        </text>
      </svg>
      <ul className="chart-legend">
        <li>
          <span className="swatch revenue" /> Ricavi
        </li>
        <li>
          <span className="swatch costs" /> Costi totali
        </li>
        <li>
          <span className="swatch current" /> Volume simulato {formatTonnesYear(tonnes)}
        </li>
        <li>
          <span className="swatch break-even" /> Break-even operativo
        </li>
      </ul>
    </figure>
  )
}
