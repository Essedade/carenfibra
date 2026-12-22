import { useState } from 'react'
import { InvestorTab } from './components/InvestorTab'
import { Monogram } from './components/Monogram'
import { YardTab } from './components/YardTab'
import {
  INVESTOR_DEFAULTS,
  YARD_DEFAULTS,
  defaultIrpefEnabled,
  type InvestorInputs,
  type YardInputs,
} from './lib/model'

type TabId = 'investor' | 'yard'

export default function App() {
  const [tab, setTab] = useState<TabId>('investor')
  const [investor, setInvestor] = useState<InvestorInputs>({
    ...INVESTOR_DEFAULTS,
    irpefEnabled: defaultIrpefEnabled(
      INVESTOR_DEFAULTS.investment,
      INVESTOR_DEFAULTS.preMoney,
    ),
  })
  const [yard, setYard] = useState<YardInputs>({ ...YARD_DEFAULTS })

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-block">
            <p className="brand-kicker">Simulatore dimostrativo riservato</p>
            <h1>CARENAFIBRA</h1>
            <p className="brand-subtitle">
              Recupero industriale di scafi in vetroresina (GFRP) a fine vita
            </p>
          </div>
          <nav className="tab-switcher" aria-label="Sezioni del simulatore">
            <button
              type="button"
              className={tab === 'investor' ? 'active' : ''}
              aria-pressed={tab === 'investor'}
              onClick={() => setTab('investor')}
            >
              Simulatore Investitore / Partner
            </button>
            <button
              type="button"
              className={tab === 'yard' ? 'active' : ''}
              aria-pressed={tab === 'yard'}
              onClick={() => setTab('yard')}
            >
              Simulatore Cantiere & Impatto Ambientale
            </button>
          </nav>
        </div>
      </header>

      <main className="site-main">
        {tab === 'investor' ? (
          <InvestorTab inputs={investor} onChange={setInvestor} />
        ) : (
          <YardTab inputs={yard} onChange={setYard} />
        )}
      </main>

      <footer className="site-footer">
        <Monogram size={40} />
        <p>
          Simulatore dimostrativo riservato basato su stime di piano 2027–2029
          (Scenario B asset-light). I valori finanziari e fiscali sono indicativi
          e subordinati a verifica professionale.
        </p>
      </footer>
    </div>
  )
}
