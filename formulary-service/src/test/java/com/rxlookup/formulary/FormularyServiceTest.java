package com.rxlookup.formulary;

// "import static" lets us call assertEquals(...) without the Assertions. prefix.
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Optional;

import org.junit.jupiter.api.Test;

// A plain unit test: the service has no dependencies, so we create it with "new"
// instead of starting Spring. Maven runs classes named *Test during "mvnw test".
class FormularyServiceTest {

    private final FormularyService service = new FormularyService();

    // @Test marks a method for JUnit to run. JUnit creates a new instance of this
    // class for each one, so tests don't share state.
    @Test
    void returnsEntryForKnownId() {
        // assertEquals(expected, actual) fails the test if the two differ. Records get
        // an equals() that compares every component, so this checks all three fields.
        assertEquals(
                Optional.of(new FormularyEntry("humira", 4, true)),
                service.getEntry("humira"));
    }

    @Test
    void returnsEmptyForUnknownId() {
        assertEquals(Optional.empty(), service.getEntry("not-a-drug"));
    }
}
