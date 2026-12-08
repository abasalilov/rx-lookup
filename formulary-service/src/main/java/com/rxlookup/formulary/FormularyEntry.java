package com.rxlookup.formulary;

/** Response body; Jackson serializes each record component as a JSON field. */
public record FormularyEntry(String drugId, int tier, boolean requiresPriorAuth) {
}
