package com.web.screensaver

import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** Fixed VRG inventory; ICMP reachability does not imply a working VPN tunnel. */
class ServerBridge {
    private val servers = emptyList<Triple<String, String, String>>()

    @Volatile private var cached = "{\"servers\":[],\"checkedAt\":0}"
    @Volatile private var collecting = false
    @JavascriptInterface
    @Synchronized fun snapshot(): String {
        if (!collecting) {
            collecting = true
            Thread {
                try { cached = collect() } finally { collecting = false }
            }.start()
        }
        return cached
    }

    private fun collect(): String {
        val result = JSONArray()
        for ((name, host, protocol) in servers) {
            val row = JSONObject().put("name", name).put("host", host).put("protocol", protocol)
            try {
                val process = ProcessBuilder("/system/bin/ping", "-n", "-c", "1", "-W", "2", host).redirectErrorStream(true).start()
                if (!process.waitFor(3, TimeUnit.SECONDS)) process.destroy()
                val text = process.inputStream.bufferedReader().use { it.readText() }
                val ms = Regex("time[=<]([0-9.]+)").find(text)?.groupValues?.get(1)?.toDoubleOrNull()
                row.put("ms", ms ?: JSONObject.NULL).put("status", if (ms != null) "reachable" else "unknown")
            } catch (_: Exception) {
                row.put("ms", JSONObject.NULL).put("status", "unknown")
            }
            result.put(row)
        }
        return JSONObject().put("servers", result).put("checkedAt", System.currentTimeMillis()).toString()
    }
}
