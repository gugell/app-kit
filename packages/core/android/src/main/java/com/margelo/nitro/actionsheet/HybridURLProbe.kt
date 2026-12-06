package com.margelo.nitro.actionsheet

import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import com.margelo.nitro.core.Promise

class HybridURLProbe : HybridURLProbeSpec() {
  companion object : HybridURLProbeSpec.Companion {
    override fun canOpenURLs(urls: Array<String>): Promise<BooleanArray> {
      val packageManager = ActionSheetActivity.current.get()?.packageManager
        ?: return Promise.resolved(BooleanArray(urls.size))
      return Promise.resolved(BooleanArray(urls.size) { canOpen(packageManager, urls[it]) })
    }

    /** An Activity answers ACTION_VIEW for it; Android 11+ only sees apps the manifest's <queries> declare. */
    private fun canOpen(packageManager: PackageManager, url: String): Boolean =
      try {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
        packageManager.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY).isNotEmpty()
      } catch (_: Exception) {
        false
      }
  }
}
