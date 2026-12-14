package com.rxlookup.formulary;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// @RestControllerAdvice: a bean whose @ExceptionHandler methods apply to every
// controller. When a controller (or Spring, before calling it) throws, Spring looks
// here for the handler with the closest matching exception type. "Rest" means the
// return value is written as the JSON response body, like in a @RestController.
@RestControllerAdvice
public class ApiErrorHandler {

    // SLF4J is the logging API Spring Boot uses (Logback does the actual writing).
    // One logger per class, named after it, so log lines show where they came from.
    private static final Logger log = LoggerFactory.getLogger(ApiErrorHandler.class);

    // @ExceptionHandler: this method handles MethodArgumentNotValidException, which
    // Spring throws when a @Valid @RequestBody fails its constraints.
    // @ResponseStatus: the HTTP status to send with the returned body.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleValidation(MethodArgumentNotValidException ex) {
        // LinkedHashMap keeps fields in the order the errors were reported.
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            // A field can fail more than one check (drugId "" fails @NotBlank and
            // @Pattern); putIfAbsent keeps the first message for each field.
            errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return new ApiError(HttpStatus.BAD_REQUEST.value(), "Validation failed", errors);
    }

    // Jackson couldn't turn the body into a CreateFormularyRequest: broken JSON, an
    // empty body, or a wrong type such as "tier": "abc".
    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleUnreadable(HttpMessageNotReadableException ex) {
        // The client's mistake, not ours: log quietly, at DEBUG.
        log.debug("Unreadable request body", ex);
        return new ApiError(
                HttpStatus.BAD_REQUEST.value(),
                "Request body is missing or is not valid JSON",
                Map.of());
    }

    // Catch-all for anything not handled above. More specific handlers win, so this
    // only runs when no other @ExceptionHandler matches.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleUnexpected(Exception ex) throws Exception {
        // Spring's own web exceptions (unknown path -> 404, wrong method -> 405,
        // wrong Content-Type -> 415, ...) implement ErrorResponse and already carry
        // the right status. Re-throwing lets Spring handle them exactly as it did
        // before this class existed, instead of turning them into 500s.
        if (ex instanceof ErrorResponse) {
            throw ex;
        }
        // A real bug or outage. The details (and stack trace) go to the server log
        // only; the client gets a generic message, so internals don't leak.
        log.error("Unhandled error", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ApiError(
                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "An unexpected error occurred",
                        Map.of()));
    }
}
