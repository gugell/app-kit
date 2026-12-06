package com.margelo.nitro.actionsheet

import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.NitroActivityInitializer
import java.lang.ref.WeakReference

/** Keeps the current Activity: the dialog needs it, and so does the package manager query. */
object ActionSheetActivity : NitroActivityInitializer {
  internal var current = WeakReference<NitroActivity>(null)

  override fun onCreate(activity: NitroActivity) {
    current = WeakReference(activity)
  }
}
