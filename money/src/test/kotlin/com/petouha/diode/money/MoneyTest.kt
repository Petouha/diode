package com.petouha.diode.money

import com.petouha.diode.DotFont
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class MoneyTest {
    private val french = MoneyStyle(prefix = "", suffix = "\u00A0€", group = "\u00A0", decimal = ',')

    private fun type(vararg keys: AmountKey) = keys.fold("") { typed, key -> typeAmount(typed, key) }

    @After
    fun `back to the default style`() {
        Money.style = MoneyStyle()
    }

    @Test
    fun `shows cents only when there are some`() {
        assertEquals("$600", Money.format(600_00))
        assertEquals("$23.50", Money.format(23_50))
        assertEquals("$0.05", Money.format(5))
        assertEquals("$1,032.30", Money.format(1_032_30))
        assertEquals("$1,234,567", Money.format(1_234_567_00))
        assertEquals("-$580.30", Money.format(-580_30))
        assertEquals("-580.30", Money.digits(-580_30))
    }

    @Test
    fun `every displayed amount has its dot characters`() {
        assertTrue(DotFont.supports(Money.digits(-1_234_567_89)))
    }

    @Test
    fun `reads an input`() {
        assertEquals(23_50L, Money.parse("23.5"))
        assertEquals(23_50L, Money.parse("$ 23.50"))
        assertEquals(1_200_00L, Money.parse("1,200"))
        assertEquals(1_234_567_89L, Money.parse("1,234,567.89"))
        assertEquals(12_00L, Money.parse("12."))
        listOf("", "abc", "12.345", "1.2.3", "23,5", ",200", "-5").forEach { assertNull(it, Money.parse(it)) }
    }

    @Test
    fun `the keypad only produces readable amounts`() {
        assertEquals("0.", type(AmountKey.Decimal))
        assertEquals("5", type(AmountKey.Zero, AmountKey.Five))
        assertEquals("4.25", type(AmountKey.Four, AmountKey.Decimal, AmountKey.Two, AmountKey.Decimal, AmountKey.Five, AmountKey.Nine))
        assertEquals("4", type(AmountKey.Four, AmountKey.Two, AmountKey.Erase))
        assertEquals("", type(AmountKey.Erase))
        assertEquals("9999999", typeAmount("9999999", AmountKey.Nine))
    }

    @Test
    fun `writes and reads French euros`() {
        Money.style = french
        assertEquals("600\u00A0€", Money.format(600_00))
        assertEquals("23,50\u00A0€", Money.format(23_50))
        assertEquals("0,05\u00A0€", Money.format(5))
        assertEquals("1\u00A0032,30\u00A0€", Money.format(1_032_30))
        assertEquals("1\u00A0234\u00A0567\u00A0€", Money.format(1_234_567_00))
        assertEquals("-580,30\u00A0€", Money.format(-580_30))
        assertEquals(1_032_30L, Money.parse(Money.format(1_032_30)))
        assertEquals(23_50L, Money.parse("23,5"))
        assertEquals(23_50L, Money.parse("23.50 €"))
        assertEquals(1_200_00L, Money.parse("1 200"))
        assertEquals(12_00L, Money.parse("12,"))
        listOf("", "abc", "12,345").forEach { assertNull(it, Money.parse(it)) }
        assertEquals("4,25", type(AmountKey.Four, AmountKey.Decimal, AmountKey.Two, AmountKey.Decimal, AmountKey.Five, AmountKey.Nine))
    }

    @Test
    fun `a dot that separates thousands is not a decimal separator`() {
        Money.style = MoneyStyle(prefix = "", suffix = " €", group = ".", decimal = ',')
        assertEquals("1.032,30 €", Money.format(1_032_30))
        assertEquals(1_200_00L, Money.parse("1.200"))
        assertNull(Money.parse("23.50"))
    }
}
