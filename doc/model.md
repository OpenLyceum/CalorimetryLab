# Calorimetry Lab — Model

For trial state, chart sampling and tests, see the [implementation notes](implementation-notes.md).

## Overview

**Specific Heat** follows a hot metal and cooler water until their temperatures converge.
**Coffee Cup** uses the temperature change and limiting reagent to infer a molar enthalpy.
**Bomb Calorimeter** uses a calibration burn to measure combustion energy at constant volume.
**Hess's Law** lets students reverse and scale equations, see what cancels and compare
the enthalpy ladder with a route through the elements.

## Quantities and units

Ranges include both endpoints. The last column gives the starting setup.

| Screen | Adjustable quantities | Defaults |
|---|---|---|
| Specific Heat | Sample 10–200 g at 40–100 °C, water 50–250 g at 10–40 °C | Copper, 50 g at 100 °C, water 100 g at 20 °C, insulated |
| Coffee Cup | Each solution 25–100 mL at 0.5–2 M, initial temperature 15–30 °C | HCl and NaOH, 50 mL each at 1 M and 22 °C |
| Coffee Cup solids | Salt 1–10 g in 50–200 mL water, or Mg 0.05–0.60 g in acid | 5 g in 100 mL, or 0.25 g Mg |
| Bomb Calorimeter | Pellet 0.5–1.5 g, entered heat capacity 5–15 kJ/°C | Calibrate, 1 g benzoic acid, 10.00 kJ/°C. Measure starts with sucrose. |
| Hess's Law | Forward or reverse, factors ½, 1, 2, 3 | Carbon monoxide, all steps forward at ×1 |

Coffee Cup and Bomb Calorimeter start ideal with extrapolation selected.
Slow, normal and fast advance 1, 4 and 15 simulated seconds per second on the first two
screens, or 2, 10 and 40 on the bomb.

## Heat flow

Every calorimeter is a set of lumped bodies, each with one temperature T (°C) and a heat
capacity C = m·c (J/°C). Bodies exchange heat through thermal conductances G (W/°C), and a body
can lose heat to the room or gain it from a reaction:

```
Cᵢ dTᵢ/dt = Σⱼ Gᵢⱼ (Tⱼ − Tᵢ) + Gᵢ,room (T_room − Tᵢ) + Pᵢ
```

The equations are integrated with fourth-order Runge–Kutta in substeps no longer than a tenth of
the fastest time constant C/ΣG. With no room links, the exchange terms cancel in pairs, so the
total Σ CᵢTᵢ changes only by the heat the reactions put in.

| Screen | Bodies | Links | Room |
|---|---|---|---|
| Specific Heat | sample (m·c), water (m × 4.184) | G = 2.5 W/°C × (m/50 g)^(2/3) | 0.4 W/°C from the water when not insulated |
| Coffee Cup | solution (m × 4.184), plus 20 J/°C for the cup when not ideal | — | 0.4 W/°C when not ideal |
| Bomb Calorimeter | bomb hardware (1832 J/°C), water (2000 g × 4.184) | 46 W/°C | 1.0 W/°C from the water when not ideal |

The sample's conductance grows with its surface area, so big and small samples settle in a
similar time. The room is at 22 °C (25 °C on the bomb screen).

## Specific heat

Specific heats in J/(g·°C) use the CRC values recorded in `Samples.ts` at 25 °C.
Densities in g/cm³ only set the drawn block size.

| Sample | c | Density |
|---|---|---|
| Aluminum | 0.897 | 2.70 |
| Iron | 0.449 | 7.87 |
| Copper | 0.385 | 8.96 |
| Silver | 0.235 | 10.49 |
| Lead | 0.129 | 11.34 |
| Unknown A (titanium) | 0.523 | 4.51 |
| Unknown B (magnesium) | 1.023 | 1.74 |

When insulated, the two bodies settle at

```
T_f = (m₁c₁T₁ + m₂c₂T₂) / (m₁c₁ + m₂c₂)
```

For example, 50 g of copper at 100 °C dropped into 100 g of water at 20 °C ends at 23.52 °C. The
calculation shows q = mcΔT for each body. For an unknown it instead shows
c = −q_water / (m ΔT_sample).

## Coffee-cup calorimetry

At constant pressure the reaction enthalpy is the negative of the heat taken up by an isolated cup and its contents.

| Reaction | ΔH (kJ/mol) | Per mole of | Source |
|---|---|---|---|
| H⁺(aq) + OH⁻(aq) → H₂O(l) | −55.84 | H₂O | ΔHf°: H₂O(l) −285.83, OH⁻(aq) −229.99 |
| NH₄NO₃(s) → NH₄⁺ + NO₃⁻ | +25.69 | NH₄NO₃ | CRC enthalpy of solution (∞ dilution) |
| NaOH(s) → Na⁺ + OH⁻ | −44.51 | NaOH | CRC |
| CaCl₂(s) → Ca²⁺ + 2Cl⁻ | −81.3 | CaCl₂ | CRC |
| NH₄Cl(s) → NH₄⁺ + Cl⁻ | +14.78 | NH₄Cl | CRC |
| KNO₃(s) → K⁺ + NO₃⁻ | +34.89 | KNO₃ | CRC |
| Mg(s) + 2H⁺ → Mg²⁺ + H₂(g) | −466.85 | Mg | ΔHf° of Mg²⁺(aq) |

- **Amount.** For neutralization, n is the smaller of n(HCl) and n(NaOH). For magnesium, n is the
  smaller of n(Mg) and n(HCl)/2. A dissolving salt all dissolves: a setup in which it could not is
  refused (see below), so n = m/M is always the amount that dissolved.
- **Mass of solution.** The liquids at 1.00 g/mL plus any solid that dissolves. The hydrogen that
  escapes is ignored.
- **Kinetics.** After mixing, the extent follows ξ(t) = n(1 − e^(−t/τ)), with τ = 3 s for
  neutralization, 10 s for NH₄NO₃, 12 s for KNO₃, 8 s for the other salts and 15 s for magnesium. The heat −ΔH·Δξ goes into the
  solution each step.
- **Calculation.** q_soln = m c ΔT; q_cup = C_cup ΔT for a non-ideal cup; q_rxn = −(q_soln +
  q_cup); ΔH = q_rxn / n. A worked example: 50.0 mL of 1.00 M HCl plus 50.0 mL of 1.00 M NaOH
  gives 0.0500 mol in 100 g, so ΔT = 2792 J / 418.4 J/°C = 6.67 °C.
- **Reaction peak.** The stored temperature is the minimum for an endothermic reaction and the
  maximum for an exothermic reaction, taken up to nine reaction time constants after mixing and
  frozen from then on. Later drift, in either direction, cannot replace it or reverse the
  calculated reaction-heat sign. When the room lies beyond the final temperature (NH₄NO₃ started
  at 30 °C, say) the temperature has no turning point; the reading is then its value at the end of
  the reaction, not corrected for the heat exchanged with the room.

### Setups the model covers

The model treats the solution as liquid water with no evaporation and no latent heat, and counts
every gram of salt as dissolved. Mix is unavailable, with a note saying why, when a setup would
leave that range. A trial's temperature stays between its start, the ideal-cup final temperature
T_f = T_i − 1000 ΔH·n / (m c) for ΔH in kJ/mol, and (in a leaky cup) the 22 °C room, so those three bound every run.

- **Temperature.** All three temperatures must be within 0–60 °C. For example, 0.60 g Mg
  in 25 mL of 2 M HCl starting at 22 °C would reach about 130 °C. Mix is disabled.
- **Solubility.** Only KNO₃ has a saturation check. The Haifa Group table gives 13.9, 21.2
  and 31.6 g per 100 g water at 0, 10 and 20 °C. The model interpolates linearly at the
  lowest of the three temperatures and holds the last value above 20 °C. For 10 g in
  50 mL starting at 15 °C the predicted final temperature is about 1.3 °C. The resulting
  limit of about 14.8 g per 100 g water falls short of the required 20 g.

### Extrapolating ΔT

A leaky cup exchanges heat even while the reaction proceeds. The simulation fits a straight
line by least squares to 30 s of drift starting nine reaction time constants after mixing
(27 s for neutralization, 135 s for magnesium). The fitted temperature at t = 0 estimates the
temperature after instantaneous mixing. Until the fit is available the calculation uses the
reaction peak. Room drift is exponential, and the cup also drifts while the reaction runs, so
this correction is approximate. At the default amounts it stays within about 2 % of the accepted
ΔH. The error grows as ΔT shrinks, the reaction slows or the start moves away from 22 °C: at the
ends of the ranges it reaches about 13 % (0.05 g Mg in 25 mL of acid from 30 °C) and 10 % (1 g
KNO₃ in 50 mL from 30 °C). A note under the calculation says so once the start is further from
22 °C than a quarter of ΔT; the results without the note stay within 5 % at the range ends. Moving the fit
window later would change the answer even for the same trial.

## Bomb calorimetry

The bomb has a fixed volume, so the heat it measures is the change in internal energy, ΔcU. The
enthalpy follows from

```
ΔcH = ΔcU + Δn(gas)·RT,   R = 8.314462618 J/(mol·K), T = 298.15 K
```

Divide the RT term by 1000 for kJ/mol. Here Δn(gas) counts moles of gas in the products minus the reactants, with water liquid.

| Sample | Formula | M (g/mol) | Δn(gas) | Value used |
|---|---|---|---|---|
| Benzoic acid | C₇H₆O₂(s) | 122.123 | −1/2 | ΔcU = −26.434 kJ/g (certified calibration standard, NIST SRM 39j) |
| Sucrose | C₁₂H₂₂O₁₁(s) | 342.297 | 0 | ΔcH° = −5644 kJ/mol |
| Glucose | C₆H₁₂O₆(s) | 180.156 | 0 | ΔcH° = −2803 kJ/mol |
| Naphthalene | C₁₀H₈(s) | 128.174 | −2 | ΔcH° = −5156 kJ/mol |
| Ethanol | C₂H₅OH(l) | 46.069 | −1 | ΔcH° = −1367 kJ/mol |

ΔcH° values are from the NIST Chemistry WebBook, rounded to 1 kJ/mol. The calorimeter holds 2000 g
of water (8368 J/°C) plus 1832 J/°C of hardware, so C_cal = 10.20 kJ/°C. Burning 1.000 g of
benzoic acid raises the water by 26.434 / 10.20 = 2.592 °C.

The burned fraction is 1 − exp(−t/1.5 s). The hardware and water equilibrate more slowly,
with an insulated time constant 1 / [G (1/C_bomb + 1/C_water)] ≈ 33 s. A calibration requires
at least 400 s after ignition. With extrapolation selected, it also requires a line fitted
over 400–430 s and evaluated at ignition. A smaller, premature ΔT would overestimate
C_cal = (26.434 kJ/g) m / ΔT.

Measure uses the entered or saved C_cal. Then q_rxn = −C_cal ΔT in kJ and ΔcU = q_rxn / (m/M).
The starting 10.00 kJ/°C underestimates the energy magnitude by about 2% in an ideal jacket.
Benzoic acid is also available in Measure as a calibration check.

## Hess's law

Enthalpies of formation ΔHf° (kJ/mol, 25 °C) are from OpenStax *Chemistry 2e*, Appendix G,
rounded to 0.1. Elements in their standard states are 0 by definition.

| Species | ΔHf° | Species | ΔHf° |
|---|---|---|---|
| C(s, diamond) | +1.9 | C₂H₂(g) | +227.4 |
| CO(g) | −110.5 | NO₂(g) | +33.2 |
| CO₂(g) | −393.5 | N₂O₄(g) | +11.1 |
| H₂O(l) | −285.8 | SO₂(g) | −296.8 |
| CH₄(g) | −74.6 | SO₃(g) | −395.7 |

Every step's ΔH is computed from this table, so the Hess route and the formation route agree
to the precision shown. For example, methane combustion gives −890.5 kJ/mol.

| Puzzle | Target | ΔH (kJ) | Solution |
|---|---|---|---|
| Carbon monoxide | C + ½O₂ → CO | −110.5 | C combustion + reversed CO combustion |
| Diamond | C(graphite) → C(diamond) | +1.9 | graphite combustion + reversed diamond combustion |
| Methane | C + 2H₂ → CH₄ | −74.6 | C combustion + 2 × H₂ combustion + reversed CH₄ combustion |
| Acetylene | 2C + H₂ → C₂H₂ | +227.4 | 2 × C combustion + H₂ combustion + reversed C₂H₂ combustion |
| Dinitrogen tetroxide | 2NO₂ → N₂O₄ | −55.3 | 2 × reversed NO₂ formation + N₂O₄ formation |
| Sulfur trioxide | S + 3/2 O₂ → SO₃ | −395.7 | S → SO₂ + ½ × (2SO₂ + O₂ → 2SO₃) |

An equation is stored as signed coefficients, negative for reactants and positive for products.
Reversing negates every coefficient and ΔH. Scaling multiplies both by the same factor. Adding
two equations adds both, so a species on both sides cancels by itself.

The gross sum shows the cancelling before the net equation. For each species on both sides, only
the smaller amount cancels. It is struck out on each side, and the rest stays as a separate,
unstruck term. In the solved carbon-monoxide puzzle the left has 1 O₂ and the right 1/2 O₂, so
the left reads "1/2 O₂ + ~~1/2 O₂~~" and the right "~~1/2 O₂~~". The unstruck terms are exactly
the net equation.

## Simplifications and assumptions

Each body has one temperature. The model assigns solutions the density (1.00 g/mL) and
specific heat (4.184 J/(g·°C)) of water and holds the 25 °C enthalpies constant. It ignores
evaporation, partial dissolution, the mass lost as hydrogen, fuse-wire heat, nitric acid
formation and corrections from bomb conditions to standard states. Conductances and
reaction times describe the simulated apparatus.

## References

- *CRC Handbook of Chemistry and Physics*, specific heats and “Enthalpy of Solution of
  Electrolytes”. [OpenStax Chemistry 2e, Table 5.1](https://openstax.org/books/chemistry-2e/pages/5-1-energy-basics)
  covers a subset and rounds lead to 0.130. The simulation uses 0.129.
- `CoffeeCupReactions.ts` records the aqueous formation data used above and the Haifa Group
  potassium nitrate product catalogue values. No edition is recorded for the ionic data.
- [NIST SRM 39j certificate](https://tsapps.nist.gov/srmext/certificates/39j.pdf) for benzoic acid,
  [NIST Chemistry WebBook](https://webbook.nist.gov/chemistry/) for combustion
  enthalpies, and OpenStax *Chemistry 2e*, Appendix G for enthalpies of formation.

The tables were checked into the simulation on 2026-10-29. To refresh, compare the entries in
`Samples.ts`, `CoffeeCupReactions.ts`, `Fuels.ts` and `Species.ts` with the same phases and
units in the sources, then recalculate the trial and puzzle expectations.
