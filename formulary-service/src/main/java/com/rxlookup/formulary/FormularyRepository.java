package com.rxlookup.formulary;

import org.springframework.data.jpa.repository.JpaRepository;

// A repository is the class that reads and writes one entity type. We only declare
// the interface: at startup Spring Data generates the implementation and registers
// it as a bean, so it can be injected like FormularyService is.
//
// JpaRepository<FormularyEntity, String> means "entities of type FormularyEntity,
// whose @Id is a String". It provides findById, findAll, save, saveAll, deleteById,
// count and more, each running the matching SQL.
public interface FormularyRepository extends JpaRepository<FormularyEntity, String> {
}
