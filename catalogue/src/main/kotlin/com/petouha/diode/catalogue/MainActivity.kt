package com.petouha.diode.catalogue

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.petouha.diode.DiodeTheme

/** CI opens a given page: `am start -n … --es page battery --ez light true`. */
class MainActivity : ComponentActivity() {
    private var page by mutableStateOf<Page?>(null)
    private var light by mutableStateOf(false)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        open(intent)
        setContent {
            LaunchedEffect(light) {
                val transparent = android.graphics.Color.TRANSPARENT
                val style = if (light) SystemBarStyle.light(transparent, transparent) else SystemBarStyle.dark(transparent)
                enableEdgeToEdge(style, style)
            }
            DiodeTheme(dark = !light) {
                BackHandler(page != null) { page = null }
                // A fresh page every time: otherwise the scroll position of the previous one would stay.
                key(page) {
                    when (page) {
                        null -> Index(light, { light = it }, { page = it })
                        Page.Battery -> BatteryPage()
                        Page.Timer -> TimerPage()
                        Page.Player -> PlayerPage()
                        Page.Budget -> BudgetPage()
                        Page.Expense -> BudgetPage(startWithSheet = true)
                        Page.Tiles -> TilesPage()
                        Page.Controls -> ControlsPage()
                        Page.Inputs -> InputsPage()
                        Page.Pickers -> PickersPage()
                        Page.Time -> TimePage()
                        Page.Panels -> PanelsPage()
                        Page.Measures -> MeasuresPage()
                    }
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        open(intent)
    }

    private fun open(intent: Intent) {
        page = Page.entries.find { it.name.equals(intent.getStringExtra("page"), ignoreCase = true) }
        light = intent.getBooleanExtra("light", false)
    }
}

enum class Page(val title: String) {
    Battery("Battery"),
    Timer("Timer"),
    Player("Music player"),
    Budget("Budget"),
    Expense("Budget, add an expense"),
    Tiles("Tiles"),
    Controls("Controls"),
    Inputs("Inputs"),
    Pickers("Pickers"),
    Time("Dates and time"),
    Panels("Tabs, steps, toast"),
    Measures("Measures"),
}
