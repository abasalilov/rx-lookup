package com.rxlookup.formulary;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

// @RestController registers this class as a web request handler and writes each
// method's return value straight to the response body (as JSON for objects).
@RestController
public class FormularyController {

    private final FormularyService formularyService;

    // Constructor injection: Spring creates this controller and passes in the
    // FormularyService bean. With only one constructor, @Autowired isn't needed.
    public FormularyController(FormularyService formularyService) {
        this.formularyService = formularyService;
    }

    // @GetMapping routes HTTP GET requests matching this path to the method below.
    // {drugId} is a placeholder that matches one path segment.
    //
    // ResponseEntity represents the whole HTTP response (status, headers, and body),
    // so this method can choose the status code instead of always sending 200.
    @GetMapping("/formulary/{drugId}")
    public ResponseEntity<FormularyEntry> getFormularyEntry(
            // @PathVariable fills this parameter from the {drugId} segment of the URL.
            @PathVariable String drugId) {
        // ResponseEntity.of unwraps an Optional: 200 with the value as the body if
        // present, 404 with no body if empty.
        return ResponseEntity.of(formularyService.getEntry(drugId));
    }
}
