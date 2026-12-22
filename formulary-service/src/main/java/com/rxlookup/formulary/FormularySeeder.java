package com.rxlookup.formulary;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

// @Component registers this class as a bean, like @Service but without the
// "business logic" meaning.
//
// CommandLineRunner: Spring calls run() once, after the app has started and the
// database connection and tables are ready, but before we consider startup done.
@Component
@Profile("dev")
public class FormularySeeder implements CommandLineRunner {

    private final FormularyRepository repository;

    public FormularySeeder(FormularyRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        // Mock data: a subset of data/drugs.ts in the Next.js app, copied by hand.
        // save/saveAll inserts a row whose @Id is new and updates one that already
        // exists, so restarting the app doesn't create duplicates.
        repository.saveAll(List.of(
                new FormularyEntity("lisinopril", 1, false),
                new FormularyEntity("jardiance", 2, true),
                new FormularyEntity("entresto", 3, false),
                new FormularyEntity("humira", 4, true)));
    }
}
