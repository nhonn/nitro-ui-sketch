import { iOS, type HybridObject } from 'nitro-core'
import type { ViewController } from 'nitro-ui-renderer/hybrids'

export * from '#nitro/NativeColorPicker'

/** The system colour picker sheet (`UIColorPickerViewController`). iOS only. */
@iOS({ language: 'swift', implementation: { className: 'HybridNativeColorPicker' } })
export declare class NativeColorPicker extends HybridObject {
  /**
   * Presents the picker over `presenter` with `color` (`0xRRGGBBAA`) selected.
   * Calls `onSelectColor` with each colour the user picks, including while dragging, until the sheet closes.
   */
  static present(
    presenter: ViewController,
    color: number,
    onSelectColor: (color: number) => void,
  ): void
}
