package com.petouha.diode

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val Geist = FontFamily(
    Font(R.font.geist_regular, FontWeight.Normal),
    Font(R.font.geist_medium, FontWeight.Medium),
)

private val Families = mapOf(
    "sans" to Geist,
    "mono" to FontFamily(Font(R.font.geist_mono_regular)),
)

@Immutable
data class DiodeType(
    val display: TextStyle,
    val title: TextStyle,
    val heading: TextStyle,
    val body: TextStyle,
    val support: TextStyle,
    val mono: TextStyle,
)

private fun style(token: TypeToken) = TextStyle(
    fontFamily = Families.getValue(token.family),
    fontWeight = FontWeight(token.weight),
    fontSize = token.size.sp,
    lineHeight = token.line.sp,
    letterSpacing = token.tracking.sp,
    // Digits of equal width: amounts line up from one row to the next.
    fontFeatureSettings = "tnum",
)

private val Type = DiodeType(
    display = style(TypeTokens.display),
    title = style(TypeTokens.title),
    heading = style(TypeTokens.heading),
    body = style(TypeTokens.body),
    support = style(TypeTokens.support),
    mono = style(TypeTokens.mono),
)

object DiodeShapes {
    val card = RoundedCornerShape(RadiusTokens.card)
    val inner = RoundedCornerShape(RadiusTokens.inner)
    val sheet = RoundedCornerShape(RadiusTokens.sheet)
    val round = RoundedCornerShape(percent = 50)
}

private val LocalColors = staticCompositionLocalOf { DarkColors }

@Composable
fun DiodeTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalColors provides if (dark) DarkColors else LightColors, content = content)
}

object Diode {
    val colors: DiodeColors
        @Composable @ReadOnlyComposable get() = LocalColors.current
    val type: DiodeType get() = Type
}
