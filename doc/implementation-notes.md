# Calorimetry Lab — Implementation Notes

See the [model](model.md) for calorimeter equations, data and puzzle solutions.

## Architecture

The models in `src/specific-heat/`, `src/coffee-cup/` and `src/bomb/` each own a clock,
a `ThermalNetwork` and a `TemperatureRecord`. Their views plot the record in
`TemperatureChartNode`. Coffee Cup and Bomb also use `src/common/model/extrapolation.ts`.
In `src/hess-law/`, `HessLawModel` derives the active equations, sum and verdict from
the puzzle and step controls. There is no thermal state on this screen.

## Key design decisions

- **Conserve heat at each exchange.** `ThermalNetwork` applies equal and opposite flows
  to the linked bodies. Its RK4 substeps are bounded by the fastest body's time constant.
  Test the insulated energy sum to round-off throughout the run, including before equilibrium.
- **Integrate reaction progress separately.** The change in analytic extent determines the
  heat for the interval. Apply it as constant power using ΔH for the cup and ΔU for the bomb.
  This keeps the total independent of frame duration even when temperature samples differ.
- **Keep setup and analysis aligned.** Specific Heat derives heats from the setup properties
  locked during a run. Coffee Cup snapshots the reactant amounts and reaction in `trialProperty`,
  while Bomb snapshots fuel and mass. Leave the choice of extrapolation live so the student
  can compare both estimates from the same record.
- **Keep the calculation independent of the display.** `coffeeCupAnalysis.ts` and
  `bombAnalysis.ts` take numeric inputs. `?calculations=false` hides the working, including
  the formation arithmetic on Hess's Law.

## Peaks, drift and calibration

- **Coffee-cup peak follows the reaction direction.** Endothermic trials keep their minimum;
  exothermic trials keep their maximum. Choosing the largest absolute change from the start would
  let later room drift across that start overwrite the reaction's extremum and reverse ΔH's sign.
  It freezes at `driftStartTime`: with the room beyond the final temperature the drift carries on
  the reaction's way, so a running extremum would never stop growing. `run` splits a call that
  crosses that time, so the reading does not depend on the frame length.
- **Bomb measurements resolve long frames.** `BombCalorimeterModel.run` divides a call into
  simulated intervals no longer than `RECORD_INTERVAL` (0.5 s), updating the burn's exact extent
  and recording temperatures throughout. Fast mode at low frame rates therefore still supplies
  enough points in the fixed 400–430 s drift window, including when a single call crosses it.

- **Freeze the first valid fit.** `driftLine` needs at least three points in the fixed window
  and a trace reaching its end. Cache the result before `TemperatureRecord` thins the traces
  at 2400 samples and doubles the minimum spacing from its initial 0.5 s. A growing window
  would progressively bias the intercept toward room temperature.
- **Gate saving separately from burning.** `calibrationResult` waits for heat transfer to
  the water and for any requested fit. `useCalibration` refuses values outside the control
  range. Clamping would silently save a different value. Testing for equal hardware and water
  temperatures would be unreliable with a leaky jacket.

## Hess's Law

`ReactionEquation.fromFormation` takes all enthalpies from `Species.ts`. Keep full signed
coefficients through the sum. For display, `grossSum` separates min(left, right) from each
remainder before `formatGrossSum` calls the view's strike callback. The view applies the
current cancellation colour and strike markup only to the paired amount.

`HessLawModel` links its puzzle listener before it creates the derived Properties. The listener
defers `usedStepsProperty` while it resets the steps, so a new puzzle is never judged with the
old steps. Keep that order: otherwise `solvedProperty` flickers true and gives the answer away.

## Accessibility

`setupProblem` guards `mix()` even outside the UI. `describeSetupProblem` supplies the visible
note, Mix help and ready summary so a disabled button has an explanation. Hess's Law
announces the revised step equation and enthalpy, then the target enthalpy on success.
`isChangingPuzzle` keeps the resets of a puzzle change silent.

`RichTextLines` gives each calculation line a plain-text paragraph through `plainMarkup`, and
hiding the panel hides them. `equilibriumReachedProperty` latches for the trial, since a leaky
cup crosses the 0.05 °C tolerance repeatedly.

## Testing

- `tests/common/ThermalNetwork.test.ts` and `tests/specific-heat/SpecificHeatModel.test.ts`
  check heat conservation and the copper equilibrium. `tests/common/extrapolation.test.ts`
  checks the fixed window against a curved drift.
- `tests/coffee-cup/CoffeeCup.test.ts` exercises KNO₃ at saturation, rejected Mg trials,
  drift across the starting temperature and fit stability during long runs.
- `tests/bomb/Bomb.test.ts` crosses the entire fit window in one call.
  `tests/browser/review-regressions.spec.ts` saves the calibration in Fast mode with coarse frames,
  and checks the accessible calculation lines, step cards and announcements.
- `tests/hess-law/ReactionEquation.test.ts` checks each intended solution.
  `tests/hess-law/grossSum.test.ts` compares the unstruck terms with the net equation for
  every combination of reversals and factors.
