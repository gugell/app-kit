import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/SystemActionSheet'

/** One row of the system sheet: text only (the system sheet draws no icons). */
export interface SystemSheetAction {
  title: string
  /** Red text on iOS, for an action that removes or can't be undone. */
  destructive: boolean
}

/** What the system sheet shows. */
export interface SystemSheetOptions {
  title?: string
  message?: string
  actions: SystemSheetAction[]
  /** The cancel row on iOS and the dialog's negative button on Android. */
  cancelTitle: string
}

/**
 * The platform's own action sheet: UIAlertController's action sheet on iOS (a popover on iPad),
 * a list dialog on Android.
 */
@iOS({ language: 'swift', implementation: { className: 'HybridSystemActionSheet' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridSystemActionSheet' } })
export declare class SystemActionSheet extends HybridObject {
  /** Shows the sheet; resolves with the picked action's index, or -1 when it was cancelled. */
  static show(options: SystemSheetOptions): Promise<number>
}
