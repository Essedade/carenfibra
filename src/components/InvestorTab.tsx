import { RevenueCostChart } from './RevenueCostChart'
import { SliderField } from './SliderField'
import {
  formatEuro,
  formatEuroPerTon,
  formatMultiple,
  formatNumber,
  formatPercent,
  formatTonnesYear,
} from '../lib/format'
import {
  EQUITY_THRESHOLD,
  INVESTOR_DEFAULTS,
  PLAN_REVENUE_2029,
  computeInvestor,
  defaultIrpefEnabled,
  type InvestorInputs,
} from '../lib/model'

type InvestorTabProps = {
  inputs: InvestorInputs
  onChange: (next: InvestorInputs) => void
}

export function InvestorTab({ inputs, onChange }: InvestorTabProps) {
  const results = computeInvestor(inputs)
  const equityHigh = results.equityShare >= EQUITY_THRESHOLD

  function patch(partial: Partial<InvestorInputs>) {
    onChange({ ...inputs, ...partial })
  }

  function reset() {
    onChange({
      ...INVESTOR_DEFAULTS,
      irpefEnabled: defaultIrpefEnabled(
        INVESTOR_DEFAULTS.investment,
        INVESTOR_DEFAULTS.preMoney,
      ),
    })
  }

  const statusLabel = results.aboveBreakEven ? 'Sopra pareggio' : 'Sotto pareggio'
  const deltaLabel =
    results.tonnesVsBreakEven === null
      ? 'Margine di contribuzione insufficiente'
      : results.tonnesVsBreakEven >= 0
        ? `+${formatNumber(results.tonnesVsBreakEven)} t sopra il pareggio`
        : `${formatNumber(results.tonnesVsBreakEven)} t rispetto al pareggio`

  return (
    <div className="tab-panel" data-testid="tab-investor">
      <section className="intro-card">
        <p className="eyebrow">Scenario B · asset-light conto terzi</p>
        <h2>Simulatore Investitore / Partner</h2>
        <p>
          Stima ricavi, margine operativo lordo, pareggio e valore della quota
          sulla base del piano 2027–2029.
        </p>
      </section>

      <div className="layout-grid">
        <section className="card controls-card">
          <div className="card-head">
            <h3>Parametri di piano</h3>
            <button type="button" className="reset-button" onClick={reset}>
              Ripristina valori di piano
            </button>
          </div>

          <SliderField
            id="tonnes"
            label="Tonnellate GFRP/anno"
            value={inputs.tonnes}
            min={200}
            max={2500}
            step={1}
            display={formatTonnesYear(inputs.tonnes)}
            onChange={(tonnes) => patch({ tonnes })}
          />
          <SliderField
            id="gate-fee"
            label="Gate fee conferimento"
            value={inputs.gateFee}
            min={300}
            max={600}
            step={5}
            display={formatEuroPerTon(inputs.gateFee)}
            onChange={(gateFee) => patch({ gateFee })}
          />
          <SliderField
            id="recycled-revenue"
            label="Ricavo aggregato riciclato"
            value={inputs.recycledRevenue}
            min={10}
            max={30}
            step={1}
            display={formatEuroPerTon(inputs.recycledRevenue)}
            onChange={(recycledRevenue) => patch({ recycledRevenue })}
          />
          <SliderField
            id="investment"
            label="Investimento partner"
            value={inputs.investment}
            min={50_000}
            max={250_000}
            step={5_000}
            display={formatEuro(inputs.investment)}
            helper="3 tranche: 30.000 € / 35.000 € / 35.000 €"
            onChange={(investment) => patch({ investment })}
          />
          <SliderField
            id="pre-money"
            label="Valutazione pre-money"
            value={inputs.preMoney}
            min={150_000}
            max={1_000_000}
            step={10_000}
            display={formatEuro(inputs.preMoney)}
            digits={0}
            suffix="€"
            editable
            onChange={(preMoney) => patch({ preMoney })}
          />
          <SliderField
            id="exit-multiple"
            label="Multiplo exit su MOL"
            value={inputs.exitMultiple}
            min={4}
            max={7}
            step={0.5}
            display={formatMultiple(inputs.exitMultiple, 1)}
            onChange={(exitMultiple) => patch({ exitMultiple })}
          />

          <div className="toggle-block">
            <label className="toggle">
              <input
                type="checkbox"
                checked={inputs.irpefEnabled}
                onChange={(event) => patch({ irpefEnabled: event.target.checked })}
              />
              <span>Detrazione IRPEF 65% de minimis</span>
            </label>
            {inputs.irpefEnabled ? (
              <p className="fiscal-note">
                L’incentivo IRPEF del 65% de minimis è previsto per gli
                investimenti in startup innovative. Idoneità e massimali
                richiedono una verifica fiscale professionale.
              </p>
            ) : null}
            {equityHigh ? (
              <p className="fiscal-note gentle">
                Con una quota pari o superiore al 25% conviene verificare i
                limiti di idoneità della detrazione.
              </p>
            ) : null}
          </div>
        </section>

        <section className="results-stack">
          <div className="kpi-grid">
            <article className="kpi-card">
              <p>Ricavi annui stimati</p>
              <strong data-testid="kpi-revenue">{formatEuro(results.annualRevenue)}</strong>
              <span>Rif. piano 2029: ~{formatEuro(PLAN_REVENUE_2029)}</span>
            </article>
            <article className="kpi-card accent">
              <p>MOL stimato</p>
              <strong data-testid="kpi-mol">{formatEuro(results.mol)}</strong>
              <span data-testid="kpi-margin">
                Margine {formatPercent(results.molMargin * 100, 1)}
              </span>
            </article>
            <article className="kpi-card">
              <p>Break-even operativo</p>
              <strong data-testid="kpi-breakeven">
                {results.breakEvenTonnes === null
                  ? 'n.d.'
                  : formatTonnesYear(results.breakEvenTonnes)}
              </strong>
              <span
                className={`status-badge ${results.aboveBreakEven ? 'positive' : 'alert'}`}
                data-testid="kpi-status"
              >
                {statusLabel}
              </span>
              <span>{deltaLabel}</span>
            </article>
            <article className="kpi-card">
              <p>Quota societaria partner</p>
              <strong data-testid="kpi-equity">
                {formatPercent(results.equityShare * 100, 2)}
              </strong>
              <span>
                Post-money {formatEuro(inputs.preMoney + inputs.investment)}
              </span>
            </article>
            <article className="kpi-card accent">
              <p>Esposizione netta partner</p>
              <strong data-testid="kpi-exposure">{formatEuro(results.netExposure)}</strong>
              <span>
                {inputs.irpefEnabled
                  ? 'Dopo detrazione IRPEF 65%'
                  : 'Investimento lordo'}
              </span>
            </article>
            <article className="kpi-card">
              <p>Valore stimato quota all’exit</p>
              <strong data-testid="kpi-exit">{formatEuro(results.exitStakeValue)}</strong>
              <span data-testid="kpi-multiple">
                Multiplo netto {formatMultiple(results.netMultiple, 2)}
              </span>
              {results.molPositive ? null : (
                <span>Con MOL pari o inferiore a zero il valore di exit stimato è nullo.</span>
              )}
            </article>
          </div>

          <RevenueCostChart
            tonnes={inputs.tonnes}
            unitRevenue={results.unitRevenue}
            mol={results.mol}
            breakEvenTonnes={results.breakEvenTonnes}
          />

          <aside className="card funding-card">
            <h3>Fabbisogno Scenario B</h3>
            <p className="funding-total">
              Fabbisogno complessivo Scenario B:{' '}
              <strong>140.000 €</strong>
            </p>
            <ul>
              <li>
                <span>Partner</span>
                <strong>100.000 €</strong>
                <em>3 tranche: 30.000 € / 35.000 € / 35.000 €</em>
              </li>
              <li>
                <span>Bando Toscana Az. 1.1.3</span>
                <strong>15.000 €</strong>
              </li>
              <li>
                <span>Finanziamento MCC 2028</span>
                <strong>25.000 €</strong>
              </li>
            </ul>
            <p className="royalty-note">
              Alternativa Royalty 5%: <strong>27.560 €</strong> stimati nel
              biennio 2028–2029.
            </p>
          </aside>
        </section>
      </div>
    </div>
  )
}
