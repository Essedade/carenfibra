import { useEffect, useMemo, useState } from 'react'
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

type ChartLayout = {
  width: number
  height: number
  pad: { top: number; right: number; bottom: number; left: number }
  axisFont: number
  labelFont: number
  xTicks: number[]
}

const DESKTOP_LAYOUT: ChartLayout = {
  width: 760,
  height: 340,
  pad: { top: 36, right: 22, bottom: 48, left: 80 },
  axisFont: 12,
  labelFont: 12,
  xTicks: [200, 850, 1500, 2500],
}

const MOBILE_LAYOUT: ChartLayout = {
  width: 360,
  height: 420,
  pad: { top: 52, right: 22, bottom: 58, left: 58 },
  axisFont: 13,
  labelFont: 13,
  xTicks: [200, 1350, 2500],
}

function formatAxisEuro(value: number): string {
  if (value >= 1_000_000) {
    return `${formatNumber(value / 1_000_000, 2)} mln`
  }
  if (value >= 1000) {
    return `${formatNumber(Math.round(value / 1000))} mila`
  }
  return formatNumber(Math.round(value))
}

function useMobileChart(): boolean {
  const [mobile, setMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 479px)').matches
      : false,
  )

  useEffect(() => {
    const media = window.matchMedia('(max-width: 479px)')
    const sync = () => setMobile(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return mobile
}

function clampLabelX(x: number, width: number, inset: number): number {
  return Math.min(width - inset, Math.max(inset, x))
}

export function RevenueCostChart({
  tonnes,
  unitRevenue,
  mol,
  breakEvenTonnes,
}: RevenueCostChartProps) {
  const mobile = useMobileChart()
  const layout = mobile ? MOBILE_LAYOUT : DESKTOP_LAYOUT
  const { width, height, pad } = layout

  const xScale = (value: number) => {
    const inner = width - pad.left - pad.right
    return pad.left + ((value - TONNES_MIN) / (TONNES_MAX - TONNES_MIN)) * inner
  }

  const yScale = (value: number, yMax: number) => {
    const inner = height - pad.top - pad.bottom
    return pad.top + inner - (value / yMax) * inner
  }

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

    return {
      yMax,
      revenuePath,
      costPath,
      shadePoints: shadePoints.join(' '),
      currentRevenue,
      yTicks: [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * yMax),
      showShade: right - left > 1,
      profitShade: tonnes >= (breakEvenTonnes ?? Number.POSITIVE_INFINITY),
    }
  }, [tonnes, unitRevenue, breakEvenTonnes, mobile])

  const currentX = xScale(tonnes)
  const breakEvenX =
    breakEvenTonnes === null
      ? null
      : xScale(Math.min(Math.max(breakEvenTonnes, TONNES_MIN), TONNES_MAX))
  const revenueY = yScale(chart.currentRevenue, chart.yMax)
  const molOnLeft = currentX > width * 0.58
  const molLabelX = molOnLeft ? currentX - 8 : currentX + 8
  const molLabelY = Math.max(revenueY - 14, pad.top + 18)
  const breakEvenLabelX =
    breakEvenX === null ? 0 : clampLabelX(breakEvenX, width, mobile ? 78 : 86)

  return (
    <figure className="chart-card">
      <figcaption>
        <h3>Ricavi vs costi totali</h3>
        <p>Andamento sul volume da 200 a 2.500 t/anno</p>
      </figcaption>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Grafico ricavi e costi totali rispetto alle tonnellate annue"
        data-chart-layout={mobile ? 'mobile' : 'desktop'}
      >
        {chart.yTicks.map((tick) => {
          const y = yScale(tick, chart.yMax)
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                className="chart-grid"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                className="chart-axis"
                textAnchor="end"
                fontSize={layout.axisFont}
              >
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
              y1={pad.top}
              y2={height - pad.bottom}
              className="chart-marker break-even"
            />
            <circle
              cx={breakEvenX}
              cy={yScale(breakEvenTonnes * unitRevenue, chart.yMax)}
              r={mobile ? 5 : 5.5}
              className="chart-dot break-even"
            />
            <text
              x={breakEvenLabelX}
              y={pad.top - 14}
              className="chart-label"
              textAnchor="middle"
              fontSize={layout.labelFont}
            >
              Pareggio {formatTonnesYear(breakEvenTonnes)}
            </text>
          </g>
        ) : null}

        <g>
          <line
            x1={currentX}
            x2={currentX}
            y1={pad.top}
            y2={height - pad.bottom}
            className="chart-marker current"
          />
          <circle
            cx={currentX}
            cy={revenueY}
            r={mobile ? 5 : 5.5}
            className="chart-dot current"
          />
          <text
            x={molLabelX}
            y={molLabelY}
            className="chart-mol"
            textAnchor={molOnLeft ? 'end' : 'start'}
            fontSize={layout.labelFont}
          >
            MOL {formatEuro(mol)}
          </text>
        </g>

        {layout.xTicks.map((tick, index) => {
          const isFirst = index === 0
          const isLast = index === layout.xTicks.length - 1
          return (
            <text
              key={tick}
              x={xScale(tick)}
              y={height - 24}
              className="chart-axis"
              textAnchor={isFirst ? 'start' : isLast ? 'end' : 'middle'}
              fontSize={layout.axisFont}
            >
              {formatNumber(tick)}
            </text>
          )
        })}
        <text
          x={(pad.left + width - pad.right) / 2}
          y={height - 8}
          className="chart-axis-title"
          textAnchor="middle"
          fontSize={mobile ? 13 : 11}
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
