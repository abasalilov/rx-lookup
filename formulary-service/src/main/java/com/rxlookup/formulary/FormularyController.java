package com.rxlookup.formulary;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
    // ResponseEntity represents the whole HTTP response (status, headers, and
    // body),
    // so this method can choose the status code instead of always sending 200.
    @GetMapping("/formulary/{drugId}")
    public ResponseEntity<FormularyEntry> getFormularyEntry(
            // @PathVariable fills this parameter from the {drugId} segment of the URL.
            @PathVariable String drugId) {
        // ResponseEntity.of unwraps an Optional: 200 with the value as the body if
        // present, 404 with no body if empty.
        System.out.println("🍽️ 4 order window");
        return ResponseEntity.of(formularyService.getEntry(drugId));
    }

    // @PostMapping routes HTTP POST requests for /formulary to the method below.
    // Creates the entry or updates an existing one; either way the response is 200
    // with the saved entry as JSON.
    @PostMapping("/formulary")
    public FormularyEntry saveFormularyEntry(
            // @RequestBody: Jackson reads the request's JSON body into the record.
            // Malformed JSON is rejected with a 400.
            // @Valid: runs the record's constraints (@NotBlank, @Min, ...) before this
            // method is called. If any fail, Spring throws
            // MethodArgumentNotValidException and responds with 400, so this method
            // only ever sees valid input.
            @Valid @RequestBody CreateFormularyRequest request) {
        return formularyService.save(request);
    }
}
