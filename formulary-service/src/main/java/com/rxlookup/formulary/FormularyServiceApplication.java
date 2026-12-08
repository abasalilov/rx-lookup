package com.rxlookup.formulary;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// @SpringBootApplication marks the app's entry point. It turns on auto-configuration
// (e.g. starting Tomcat because the web starter is present) and scans this package
// and its subpackages for components such as FormularyController.
@SpringBootApplication
public class FormularyServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(FormularyServiceApplication.class, args);
    }
}
