package com.petouha.diode

import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.sp

/** [shrinks]: too long for its width, the text gets smaller instead of being cut. For figures, on one line. */
@Composable
fun DiodeText(
    text: String,
    style: TextStyle = Diode.type.body,
    modifier: Modifier = Modifier,
    color: Color = Diode.colors.text,
    maxLines: Int = Int.MAX_VALUE,
    align: TextAlign = TextAlign.Unspecified,
    shrinks: Boolean = false,
) {
    BasicText(
        text,
        modifier,
        style.copy(color = color, textAlign = align),
        overflow = TextOverflow.Ellipsis,
        maxLines = maxLines,
        // Nothing is written smaller than the support text.
        autoSize = if (shrinks) TextAutoSize.StepBased(Diode.type.support.fontSize, style.fontSize, 1.sp) else null,
    )
}
