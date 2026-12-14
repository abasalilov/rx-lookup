package com.rxlookup.formulary;

import java.util.Map;

/**
 * JSON body for every error ApiErrorHandler sends, e.g.
 * {"status":400,"message":"Validation failed","errors":{"tier":"must be ..."}}.
 *
 * errors maps a request field to what is wrong with it. It is empty, never null,
 * for errors that aren't about one field, so clients don't need a null check.
 */
public record ApiError(int status, String message, Map<String, String> errors) {
}
