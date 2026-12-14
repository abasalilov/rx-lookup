package com.rxlookup.formulary;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// @Entity tells JPA (Hibernate) that each instance of this class is one row in a
// database table. It is the database's shape; FormularyEntry is the API's shape,
// and FormularyService converts one to the other.
@Entity
// @Table names the table. Without it, the table would be named after the class.
@Table(name = "formulary_entries")
public class FormularyEntity {

    // @Id marks the primary key: the column that uniquely identifies each row, and
    // what JpaRepository.findById looks up. The drug ID is natural and unique, so we
    // use it directly instead of a generated number.
    // Spring Boot turns camelCase field names into snake_case columns: drug_id.
    @Id
    private String drugId;

    // @Column(nullable = false) adds a NOT NULL constraint when Hibernate creates
    // the table. Primitive int and boolean can't be null in Java either.
    @Column(nullable = false)
    private int tier;

    @Column(nullable = false) // column: requires_prior_auth
    private boolean requiresPriorAuth;

    // JPA requires a no-argument constructor: when it reads a row, it creates an
    // empty object and then fills in the fields. "protected" keeps our own code
    // from creating half-empty entities.
    protected FormularyEntity() {
    }

    public FormularyEntity(String drugId, int tier, boolean requiresPriorAuth) {
        this.drugId = drugId;
        this.tier = tier;
        this.requiresPriorAuth = requiresPriorAuth;
    }

    public String getDrugId() {
        return drugId;
    }

    public int getTier() {
        return tier;
    }

    public boolean isRequiresPriorAuth() {
        return requiresPriorAuth;
    }
}
