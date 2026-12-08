package com.rxlookup.formulary;

import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

// @Service marks this class as business logic. Component scanning finds it, and Spring
// creates one shared instance (a "bean") that it can inject into other classes.
@Service
public class FormularyService {

    // A Map looks up a value by key: here, drug ID -> entry. Map.of takes alternating
    // keys and values and returns an immutable map, so it is safe to share between
    // requests running at the same time.
    // Mock data: a subset of data/drugs.ts in the Next.js app, copied by hand.
    private static final Map<String, FormularyEntry> ENTRIES = Map.of(
            "lisinopril", new FormularyEntry("lisinopril", 1, false),
            "jardiance", new FormularyEntry("jardiance", 2, true),
            "entresto", new FormularyEntry("entresto", 3, false),
            "humira", new FormularyEntry("humira", 4, true));

    // Optional is a container holding either one value or nothing. Returning it tells
    // callers the entry may be missing, so they handle that case instead of risking a
    // NullPointerException.
    public Optional<FormularyEntry> getEntry(String drugId) {
        // Map.get returns null for an unknown key; ofNullable turns null into an
        // empty Optional and wraps anything else.
        return Optional.ofNullable(ENTRIES.get(drugId));
    }
}
