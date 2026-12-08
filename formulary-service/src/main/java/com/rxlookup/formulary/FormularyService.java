package com.rxlookup.formulary;

import org.springframework.stereotype.Service;

// @Service marks this class as business logic. Component scanning finds it, and Spring
// creates one shared instance (a "bean") that it can inject into other classes.
@Service
public class FormularyService {

    // Placeholder: every drug gets the same tier until there is real formulary data.
    private static final int DEFAULT_TIER = 2;

    public FormularyEntry getEntry(String drugId) {
        return new FormularyEntry(drugId, DEFAULT_TIER);
    }
}
