package com.web.screensaver

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.web.screensaver.databinding.ActivityDreamSettingsBinding

/**
 * DreamSettingsActivity - Allows the user to configure the screensaver URL.
 *
 * Launched via the "Settings" button in Android's screensaver configuration screen.
 */
class DreamSettingsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityDreamSettingsBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityDreamSettingsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Adjust top padding to account for status bar / notch dynamically
        androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(binding.rootScrollView) { view, insets ->
            val statusBarTop = insets.getInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars()).top
            view.setPadding(view.paddingLeft, statusBarTop + 16, view.paddingRight, view.paddingBottom)
            insets
        }

        binding.editTextUrl.setText("Binance + NASDAQ + USDT/RUB + Tolyatti")
        binding.editTextUrl.isEnabled = false
        binding.btnSave.isEnabled = false
        binding.btnPreview.setOnClickListener {
            startActivity(Intent(this, PreviewActivity::class.java))
        }

        // Open Android System Screensaver Settings
        binding.btnSystemScreensaver.setOnClickListener {
            try {
                startActivity(Intent(android.provider.Settings.ACTION_DREAM_SETTINGS))
            } catch (_: Exception) { }
        }
    }
}
