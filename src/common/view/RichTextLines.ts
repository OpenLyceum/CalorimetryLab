import { RICH_TEXT_LINES_SETTINGS } from "../../CalorimetryLabConstants.js";
/**
 * RichTextLines.ts
 *
 * A column of RichText lines for worked calculations, all the same font and width. Screens set the
 * strings each time their data or locale changes; an empty string hides its line. Screen readers get
 * each line as a paragraph of plain text under `accessibleHeading`.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { TColor } from "scenerystack/scenery";
import { RichText, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import CalorimetryLabColors from "../../CalorimetryLabColors.js";
import { FONT_SIZE } from "../../CalorimetryLabConstants.js";
import { plainMarkup } from "./plainMarkup.js";

export class RichTextLines extends VBox {
  private readonly lines: RichText[];

  public constructor(count: number, maxWidth: number, accessibleHeading: TReadOnlyProperty<string>) {
    const lines = Array.from(
      { length: count },
      () =>
        new RichText("", {
          font: new PhetFont(FONT_SIZE.control),
          fill: CalorimetryLabColors.textColorProperty,
          maxWidth,
        }),
    );
    super({
      align: "left",
      spacing: RICH_TEXT_LINES_SETTINGS.CONSTRUCTOR_SPACING,
      children: lines,
      tagName: "div",
      accessibleHeading,
    });
    this.lines = lines;
  }

  /** Sets each line's text (missing entries clear the line) and optional colours. */
  public setLines(texts: readonly string[], fills: readonly (TColor | undefined)[] = []): void {
    this.lines.forEach((line, i) => {
      const text = texts[i] ?? "";
      line.string = text;
      line.visible = text !== "";
      line.accessibleParagraph = text === "" ? null : plainMarkup(text);
      line.fill = fills[i] ?? CalorimetryLabColors.textColorProperty;
    });
  }
}
