package com.rxlookup.formulary;

// "import static" lets us call assertEquals(...) without the Assertions. prefix.
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

// A plain unit test: no Spring and no database. The repository is replaced by a
// Mockito mock, a stand-in object whose answers each test sets up. Maven runs
// classes named *Test during "mvnw test".
//
// @ExtendWith(MockitoExtension.class) lets Mockito create the @Mock fields before
// each test. In strict mode (the default) it also fails a test that sets up an
// answer it never uses, which catches stale setup.
@ExtendWith(MockitoExtension.class)
class FormularyServiceTest {

    // @Mock: a fake FormularyRepository. Every method returns an empty/default value
    // (an empty Optional for findById) unless a test says otherwise with when(...).
    @Mock
    private FormularyRepository repository;

    private FormularyService service;

    // @BeforeEach runs before every @Test, after the mocks are created.
    @BeforeEach
    void setUp() {
        service = new FormularyService(repository);
    }

    // @Test marks a method for JUnit to run. JUnit creates a new instance of this
    // class for each one, so tests don't share state.
    @Test
    void returnsMappedEntryForKnownId() {
        // when(...).thenReturn(...) sets up the mock's answer for this exact call.
        when(repository.findById("humira"))
                .thenReturn(Optional.of(new FormularyEntity("humira", 4, true)));

        // assertEquals(expected, actual) fails the test if the two differ. Records get
        // an equals() that compares every component, so this checks the entity was
        // mapped to the DTO field by field.
        assertEquals(
                Optional.of(new FormularyEntry("humira", 4, true)),
                service.getEntry("humira"));
    }

    @Test
    void returnsEmptyForUnknownId() {
        when(repository.findById("not-a-drug")).thenReturn(Optional.empty());

        assertEquals(Optional.empty(), service.getEntry("not-a-drug"));
    }

    @Test
    void looksUpTheRequestedId() {
        service.getEntry("jardiance");

        // verify(...) fails the test unless the mock received this exact call.
        verify(repository).findById("jardiance");
    }

    @Test
    void saveMapsRequestToEntityAndReturnsDto() {
        // thenAnswer computes the answer from the call itself: here the mock returns
        // the entity it was given, like a real save of a new row would.
        // any(FormularyEntity.class) matches whatever entity the service passes.
        when(repository.save(any(FormularyEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        FormularyEntry result =
                service.save(new CreateFormularyRequest("ozempic", 3, true));

        // An ArgumentCaptor records the argument the mock received, so the test can
        // check the entity the service built, field by field.
        ArgumentCaptor<FormularyEntity> captor =
                ArgumentCaptor.forClass(FormularyEntity.class);
        verify(repository).save(captor.capture());
        FormularyEntity saved = captor.getValue();
        assertEquals("ozempic", saved.getDrugId());
        assertEquals(3, saved.getTier());
        assertTrue(saved.isRequiresPriorAuth());

        assertEquals(new FormularyEntry("ozempic", 3, true), result);
    }

    @Test
    void saveReturnsWhatTheRepositoryStored() {
        // The mock returns a different entity than the one passed in, which proves the
        // DTO comes from save()'s return value, not from the request.
        when(repository.save(any(FormularyEntity.class)))
                .thenReturn(new FormularyEntity("ozempic", 2, false));

        assertEquals(
                new FormularyEntry("ozempic", 2, false),
                service.save(new CreateFormularyRequest("ozempic", 3, true)));
    }
}
