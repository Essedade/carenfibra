import { SliderField } from './SliderField'
import {
  formatEuro,
  formatEuroPerTon,
  formatNumber,
  formatPercent,
  formatTonnes,
  formatTonnesYear,
} from '../lib/format'
import { YARD_DEFAULTS, computeYard, type YardInputs } from '../lib/model'

type YardTabProps = {
  inputs: YardInputs
  onChange: (next: YardInputs) => void
}

function savingDetailLabel(
  annualSaving: number,
  savingPercent: number,
  savingPerHull: number,
): string {
  if (annualSaving > 0) {
    return `Risparmio ${formatPercent(savingPercent, 1)} · ${formatEuro(savingPerHull)}/scafo`
  }
  if (annualSaving < 0) {
    return `Differenza +${formatPercent(Math.abs(savingPercent), 1)} · ${formatEuro(Math.abs(savingPerHull))}/scafo`
  }
  return 'Nessun risparmio'
}

export function YardTab({ inputs, onChange }: YardTabProps) {
  const results = computeYard(inputs)
  const maxCost = Math.max(
    results.landfillAnnualCost,
    results.conferimentoAnnualCost,
    1,
  )

  function patch(partial: Partial<YardInputs>) {
    onChange({ ...inputs, ...partial })
  }

  return (
    <div className="tab-panel" data-testid="tab-yard">
      <section className="intro-card">
        <p className="eyebrow">Cantiere nautico</p>
        <h2>Simulatore Cantiere & Impatto Ambientale</h2>
        <p>
          Confronto tra il costo di discarica tradizionale e il conferimento
          CARENAFIBRA, con le tonnellate di GFRP sottratte allo smaltimento.
        </p>
      </section>

      <div className="layout-grid">
        <section className="card controls-card">
          <div className="card-head">
            <h3>Parametri di cantiere</h3>
            <button
              type="button"
              className="reset-button"
              onClick={() => onChange({ ...YARD_DEFAULTS })}
            >
              Ripristina valori di piano
            </button>
          </div>

          <SliderField
            id="hulls"
            label="Scafi gestiti/anno"
            value={inputs.hulls}
            min={1}
            max={100}
            step={1}
            display={formatNumber(inputs.hulls)}
            onChange={(hulls) => patch({ hulls })}
          />
          <SliderField
            id="avg-weight"
            label="Peso medio per scafo"
            value={inputs.avgWeight}
            min={0.5}
            max={10}
            step={0.1}
            display={`${formatNumber(inputs.avgWeight, 1)} t/scafo`}
            onChange={(avgWeight) => patch({ avgWeight })}
          />
          <SliderField
            id="landfill-cost"
            label="Costo attuale discarica"
            value={inputs.landfillCost}
            min={350}
            max={900}
            step={10}
            display={formatEuroPerTon(inputs.landfillCost)}
            onChange={(landfillCost) => patch({ landfillCost })}
          />
          <SliderField
            id="conferimento"
            label="Conferimento CARENAFIBRA"
            value={inputs.conferimento}
            min={300}
            max={600}
            step={5}
            display={formatEuroPerTon(inputs.conferimento)}
            helper="Valore di piano: 420 €/t"
            onChange={(conferimento) => patch({ conferimento })}
          />
        </section>

        <section className="results-stack">
          <div className="kpi-grid yard-kpis">
            <article className="kpi-card">
              <p>Tonnellate sottratte alla discarica</p>
              <strong data-testid="kpi-diverted">
                {formatTonnesYear(results.tonnesDiverted, 1)}
              </strong>
              <span>
                {formatNumber(inputs.hulls)} scafi × {formatTonnes(inputs.avgWeight, 1)}
              </span>
            </article>
            <article className="kpi-card accent">
              <p>Risparmio annuo stimato per il cantiere</p>
              <strong data-testid="kpi-saving">{formatEuro(results.annualSaving)}/anno</strong>
              <span data-testid="kpi-saving-detail">
                {savingDetailLabel(results.annualSaving, results.savingPercent, results.savingPerHull)}
              </span>
            </article>
          </div>

          <section className="card compare-card">
            <h3>Confronto costi annui</h3>
            <div className="bar-row">
              <div className="bar-meta">
                <span>Discarica tradizionale</span>
                <strong data-testid="bar-landfill">
                  {formatEuro(results.landfillAnnualCost)}
                </strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill landfill"
                  style={{
                    width: `${(results.landfillAnnualCost / maxCost) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="bar-row">
              <div className="bar-meta">
                <span>Conferimento CARENAFIBRA</span>
                <strong data-testid="bar-conferimento">
                  {formatEuro(results.conferimentoAnnualCost)}
                </strong>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill conferimento"
                  style={{
                    width: `${(results.conferimentoAnnualCost / maxCost) * 100}%`,
                  }}
                />
              </div>
            </div>
          </section>
        </section>
      </div>

      <section className="context-grid">
        <article className="card context-card">
          <strong>23.100–30.800 t/anno</strong>
          <p>Vetroresina (GFRP) a fine vita stimata nell’Unione Europea</p>
          <span>Fonte: EBI Roadmap 03/2024</span>
        </article>
        <article className="card context-card">
          <strong>1.155–2.310 t/anno</strong>
          <p>Stima del flusso annuo di GFRP nautico a fine vita in Italia</p>
        </article>
        <article className="card context-card">
          <strong>3.079 barche/anno</strong>
          <p>
            Scafi già gestiti in Francia dalla filiera APER su 35 centri di
            smantellamento
          </p>
        </article>
      </section>
    </div>
  )
}
