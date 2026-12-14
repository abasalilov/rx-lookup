package com.rxlookup.formulary;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/**
 * Request body for POST /formulary. Jackson fills each component from the JSON field
 * of the same name; a field missing from the JSON becomes null.
 *
 * The annotations are Bean Validation constraints. They do nothing on their own: they
 * are checked when the controller parameter is marked @Valid, and any failure becomes
 * a 400 response before the service is called.
 *
 * tier and requiresPriorAuth are boxed (Integer, Boolean), not int and boolean. A
 * primitive can't be null, so a missing field would silently become 0 or false
 * instead of failing validation.
 */
public record CreateFormularyRequest(
        // @NotBlank: rejects null, "" and whitespace-only strings.
        @NotBlank
        // @Pattern: the whole value must match the regex: lowercase words joined by
        // single hyphens, e.g. "humira" or "insulin-glargine". Rejects uppercase,
        // digits, spaces, and leading, trailing or doubled hyphens.
        @Pattern(
                regexp = "^[a-z]+(-[a-z]+)*$",
                message = "must be lowercase letters, optionally joined by single hyphens")
        String drugId,

        // @NotNull: the field must be present. Needed because @Min and @Max treat
        // null as valid, so a missing tier would otherwise get through.
        @NotNull
        // @Min / @Max: inclusive bounds, so 1, 2, 3 and 4 are allowed.
        @Min(1)
        @Max(4)
        Integer tier,

        // @NotNull: must be true or false; a missing field is rejected.
        @NotNull
        Boolean requiresPriorAuth) {
}
