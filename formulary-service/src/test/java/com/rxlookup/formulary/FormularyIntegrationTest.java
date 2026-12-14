package com.rxlookup.formulary;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

// End-to-end test: real HTTP requests to the whole app (controller, validation,
// ApiErrorHandler, service, JPA) backed by a real Postgres running in Docker.
// Docker Desktop must be running.
//
// @SpringBootTest starts the full application context, like the real app.
// webEnvironment = RANDOM_PORT also starts the embedded Tomcat on a free port, so
// requests go over a real socket and the test never clashes with a running app.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
// @Testcontainers: JUnit extension that finds the @Container fields below, starts
// those containers before the tests run and stops them when the class is done.
@Testcontainers
class FormularyIntegrationTest {

    // @Container: tells the @Testcontainers extension to manage this container.
    // static: one container is started once for the whole class (and before the
    // Spring context), instead of a fresh one for every test.
    @Container
    // @ServiceConnection: Spring Boot reads the container's JDBC URL, user and
    // password and uses them for the datasource. They take priority over
    // spring.datasource.* in application-dev.yml, so the test never touches the
    // docker-compose database.
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    // @Autowired: Spring injects this from the test's context.
    // TestRestTemplate is an HTTP client already pointed at the random port; relative
    // URLs like "/formulary" go to the running app. Unlike RestTemplate, it doesn't
    // throw on 4xx/5xx, so tests can check error responses.
    @Autowired
    private TestRestTemplate rest;

    private <T> ResponseEntity<T> postJson(String body, Class<T> responseType) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        return rest.postForEntity("/formulary", new HttpEntity<>(body, headers), responseType);
    }

    // @Test marks a method for JUnit to run.
    @Test
    void postThenGetReturnsSavedEntry() {
        ResponseEntity<FormularyEntry> saved = postJson(
                "{\"drugId\":\"ozempic\",\"tier\":3,\"requiresPriorAuth\":true}",
                FormularyEntry.class);

        assertEquals(HttpStatus.OK, saved.getStatusCode());
        assertEquals(new FormularyEntry("ozempic", 3, true), saved.getBody());

        // Read it back in a separate request: proves the row was stored in Postgres.
        ResponseEntity<FormularyEntry> fetched =
                rest.getForEntity("/formulary/ozempic", FormularyEntry.class);

        assertEquals(HttpStatus.OK, fetched.getStatusCode());
        assertNotNull(fetched.getBody());
        assertEquals(3, fetched.getBody().tier());
    }

    @Test
    void getUnknownDrugReturns404() {
        ResponseEntity<String> response = rest.getForEntity("/formulary/nope", String.class);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void tierOutOfRangeReturns400WithTierError() {
        ResponseEntity<ApiError> response = postJson(
                "{\"drugId\":\"ozempic\",\"tier\":9,\"requiresPriorAuth\":true}",
                ApiError.class);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().errors().containsKey("tier"));
    }
}
