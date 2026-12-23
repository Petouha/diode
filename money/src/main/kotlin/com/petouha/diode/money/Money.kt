package com.petouha.diode.money

import kotlin.math.abs

/**
 * How amounts are written. [prefix] and [suffix] hold the currency symbol and its space, if any.
 * The default is `$1,032.30`; French euros, `1 032,30 €`, are
 * `MoneyStyle(prefix = "", suffix = "\u00A0€", group = "\u00A0", decimal = ',')`.
 */
data class MoneyStyle(
    val prefix: String = "$",
    val suffix: String = "",
    val group: String = ",",
    val decimal: Char = '.',
)

/** Amounts are whole cents: a Double would lose cents along the way. */
object Money {
    /** One style for the whole app. Set it once, in `Application.onCreate`, before anything is displayed. */
    var style = MoneyStyle()

    /** 103230 becomes “1,032.30”, 60000 becomes “600”. */
    fun digits(cents: Long): String {
        val whole = (abs(cents) / 100).toString().reversed().chunked(3).joinToString(style.group.reversed()).reversed()
        val rest = (abs(cents) % 100).toInt()
        val sign = if (cents < 0) "-" else ""
        return sign + whole + if (rest == 0) "" else style.decimal + rest.toString().padStart(2, '0')
    }

    fun format(cents: Long): String = (if (cents < 0) "-" else "") + withSymbol(digits(abs(cents)))

    /** Puts the currency symbol around an amount that is still being typed. */
    fun withSymbol(typed: String): String = style.prefix + typed + style.suffix

    /**
     * Reads an input (“23.5”, “1,200”) as cents, or null if it is not an amount.
     * A dot also reads as the decimal separator, unless it separates thousands.
     */
    fun parse(input: String): Long? {
        fun bare(text: String) = text.filterNot { it.isWhitespace() }
        val group = bare(style.group)
        var s = bare(input)
        listOf(bare(style.prefix), bare(style.suffix)).filter { it.isNotEmpty() }.forEach { s = s.replace(it, "") }
        if (group != ".") s = s.replace('.', style.decimal)
        val parts = s.split(style.decimal)
        // “1,200” is grouped, “23,5” is not: refused rather than read as 235.
        val groups = if (group.isEmpty()) listOf(parts[0]) else parts[0].split(group)
        val whole = groups.joinToString("")
        val rest = parts.getOrElse(1) { "" }
        val valid = parts.size <= 2 && groups[0].isNotEmpty() && groups.drop(1).all { it.length == 3 } &&
            Regex("[0-9]{1,7}").matches(whole) && Regex("[0-9]{0,2}").matches(rest)
        return if (valid) whole.toLong() * 100 + rest.padEnd(2, '0').toLong() else null
    }
}

enum class AmountKey(val label: String) {
    One("1"), Two("2"), Three("3"),
    Four("4"), Five("5"), Six("6"),
    Seven("7"), Eight("8"), Nine("9"),

    /** Its face is the decimal separator of [Money.style]. */
    Decimal(""),
    Zero("0"), Erase(""),
}

/** Applies a key to the current input, without ever producing an invalid amount. */
fun typeAmount(current: String, key: AmountKey): String {
    val decimal = Money.style.decimal
    val at = current.indexOf(decimal)
    return when {
        key == AmountKey.Erase -> current.dropLast(1)
        key == AmountKey.Decimal -> if (at >= 0) current else current.ifEmpty { "0" } + decimal
        at >= 0 && current.length - at > 2 -> current
        at < 0 && current.length >= 7 -> current
        current == "0" -> key.label
        else -> current + key.label
    }
}
