export const VARIABLE_COST_PER_TON = 228.4143
export const FIXED_ANNUAL_COST = 118580.2
export const PLAN_REVENUE_2029 = 371340
export const IRPEF_NET_FACTOR = 0.35
export const EQUITY_THRESHOLD = 0.25

export const TONNES_MIN = 200
export const TONNES_MAX = 2500

export type InvestorInputs = {
  tonnes: number
  gateFee: number
  recycledRevenue: number
  investment: number
  preMoney: number
  exitMultiple: number
  irpefEnabled: boolean
}

export type YardInputs = {
  hulls: number
  avgWeight: number
  landfillCost: number
  conferimento: number
}

export const INVESTOR_DEFAULTS: InvestorInputs = {
  tonnes: 854,
  gateFee: 420,
  recycledRevenue: 15,
  investment: 100_000,
  preMoney: 320_000,
  exitMultiple: 5,
  irpefEnabled: true,
}

export const YARD_DEFAULTS: YardInputs = {
  hulls: 20,
  avgWeight: 2.5,
  landfillCost: 550,
  conferimento: 420,
}

export type InvestorResults = {
  unitRevenue: number
  annualRevenue: number
  contributionMargin: number
  mol: number
  molMargin: number
  breakEvenTonnes: number | null
  tonnesVsBreakEven: number | null
  aboveBreakEven: boolean
  equityShare: number
  netExposure: number
  exitCompanyValue: number
  exitStakeValue: number
  netMultiple: number
  molPositive: boolean
}

export type YardResults = {
  tonnesDiverted: number
  annualSaving: number
  savingPercent: number
  savingPerHull: number
  landfillAnnualCost: number
  conferimentoAnnualCost: number
}

export function computeInvestor(inputs: InvestorInputs): InvestorResults {
  const unitRevenue = inputs.gateFee + inputs.recycledRevenue
  const annualRevenue = inputs.tonnes * unitRevenue
  const contributionMargin = unitRevenue - VARIABLE_COST_PER_TON
  const mol = inputs.tonnes * contributionMargin - FIXED_ANNUAL_COST
  const molMargin = annualRevenue === 0 ? 0 : mol / annualRevenue
  const breakEvenTonnes =
    contributionMargin > 0
      ? Math.round(FIXED_ANNUAL_COST / contributionMargin)
      : null
  const tonnesVsBreakEven =
    breakEvenTonnes === null ? null : inputs.tonnes - breakEvenTonnes
  const aboveBreakEven =
    contributionMargin > 0 &&
    breakEvenTonnes !== null &&
    inputs.tonnes >= breakEvenTonnes
  const postMoney = inputs.preMoney + inputs.investment
  const equityShare = postMoney === 0 ? 0 : inputs.investment / postMoney
  const netExposure = inputs.irpefEnabled
    ? inputs.investment * IRPEF_NET_FACTOR
    : inputs.investment
  const molPositive = mol > 0
  const exitCompanyValue = Math.max(0, mol) * inputs.exitMultiple
  const exitStakeValue = exitCompanyValue * equityShare
  const netMultiple = netExposure > 0 ? exitStakeValue / netExposure : 0

  return {
    unitRevenue,
    annualRevenue,
    contributionMargin,
    mol,
    molMargin,
    breakEvenTonnes,
    tonnesVsBreakEven,
    aboveBreakEven,
    equityShare,
    netExposure,
    exitCompanyValue,
    exitStakeValue,
    netMultiple,
    molPositive,
  }
}

export function computeYard(inputs: YardInputs): YardResults {
  const tonnesDiverted = inputs.hulls * inputs.avgWeight
  const landfillAnnualCost = tonnesDiverted * inputs.landfillCost
  const conferimentoAnnualCost = tonnesDiverted * inputs.conferimento
  const annualSaving = landfillAnnualCost - conferimentoAnnualCost
  const savingPercent =
    inputs.landfillCost === 0
      ? 0
      : ((inputs.landfillCost - inputs.conferimento) / inputs.landfillCost) * 100
  const savingPerHull =
    inputs.hulls === 0 ? 0 : annualSaving / inputs.hulls

  return {
    tonnesDiverted,
    annualSaving,
    savingPercent,
    savingPerHull,
    landfillAnnualCost,
    conferimentoAnnualCost,
  }
}

export function defaultIrpefEnabled(investment: number, preMoney: number): boolean {
  const postMoney = preMoney + investment
  if (postMoney === 0) return true
  return investment / postMoney < EQUITY_THRESHOLD
}
