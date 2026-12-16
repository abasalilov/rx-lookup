package com.rxlookup.formulary;

import java.util.Optional;

import org.springframework.stereotype.Service;

// @Service marks this class as business logic. Component scanning finds it, and Spring
// creates one shared instance (a "bean") that it can inject into other classes.
@Service
public class FormularyService {

    private final FormularyRepository repository;

    // Constructor injection, as in FormularyController: Spring passes in the
    // repository bean it generated. Tests pass a Mockito mock instead.
    public FormularyService(FormularyRepository repository) {
        this.repository = repository;
    }

    // Optional is a container holding either one value or nothing. Returning it
    // tells
    // callers the entry may be missing, so they handle that case instead of risking
    // a
    // NullPointerException.
    public Optional<FormularyEntry> getEntry(String drugId) {
        // findById runs "select ... where drug_id = ?" and returns an empty Optional
        // when no row matches. Optional.map converts the entity to the DTO only if
        // one was found.
        System.out.println("5 chef asks clerk");
        return repository.findById(drugId).map(this::toDto);
    }

    // Creates the entry, or updates it if one with this drugId already exists.
    // Expects a request the controller has already validated (no null fields).
    public FormularyEntry save(CreateFormularyRequest request) {
        // Request -> entity. Integer and Boolean unbox to int and boolean here.
        FormularyEntity entity = new FormularyEntity(
                request.drugId(), request.tier(), request.requiresPriorAuth());
        // save() inserts when no row has this @Id and updates the row when one does.
        // It returns the entity as stored, which is what we send back.
        FormularyEntity saved = repository.save(entity);
        return toDto(saved);
    }

    // Entity -> DTO. The controller returns FormularyEntry, so the JSON shape stays
    // the same even if the table changes later.
    private FormularyEntry toDto(FormularyEntity entity) {
        System.out.println("7 chef plates");
        return new FormularyEntry(
                entity.getDrugId(), entity.getTier(), entity.isRequiresPriorAuth());
    }
}
