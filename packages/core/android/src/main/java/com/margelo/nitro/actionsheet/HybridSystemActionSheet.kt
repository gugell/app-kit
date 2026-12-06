package com.margelo.nitro.actionsheet

import android.app.AlertDialog
import com.margelo.nitro.core.Promise
import java.util.concurrent.atomic.AtomicBoolean

class HybridSystemActionSheet : HybridSystemActionSheetSpec() {
  companion object : HybridSystemActionSheetSpec.Companion {
    override fun show(options: SystemSheetOptions): Promise<Double> {
      val activity = ActionSheetActivity.current.get()
        ?: return Promise.rejected(IllegalStateException("No Activity is available to show the action sheet."))
      val promise = Promise<Double>()
      // A pick also dismisses the dialog, which fires onDismiss: only the first answer counts.
      val settled = AtomicBoolean(false)
      fun settle(index: Int) {
        if (settled.compareAndSet(false, true)) promise.resolve(index.toDouble())
      }
      activity.runOnUiThread {
        AlertDialog.Builder(activity)
          .apply {
            options.title?.let { setTitle(it) }
            // A dialog shows either a message or a list: with actions, the message is left out.
            setItems(options.actions.map { it.title }.toTypedArray()) { _, which -> settle(which) }
            setNegativeButton(options.cancelTitle) { _, _ -> settle(-1) }
            setOnDismissListener { settle(-1) }
          }
          .show()
      }
      return promise
    }
  }
}
