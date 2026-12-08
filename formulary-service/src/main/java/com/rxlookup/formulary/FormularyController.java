package com.rxlookup.formulary;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

// @RestController registers this class as a web request handler and writes each
// method's return value straight to the response body (as JSON for objects).
@RestController
public class FormularyController {

    // Placeholder: every drug gets the same tier until there is real formulary data.
    private static final int DEFAULT_TIER = 2;

    // @GetMapping routes HTTP GET requests matching this path to the method below.
    // {drugId} is a placeholder that matches one path segment.
    @GetMapping("/formulary/{drugId}")
    public FormularyEntry getFormularyEntry(
            // @PathVariable fills this parameter from the {drugId} segment of the URL.
            @PathVariable String drugId) {
        return new FormularyEntry(drugId, DEFAULT_TIER);
    }
}
