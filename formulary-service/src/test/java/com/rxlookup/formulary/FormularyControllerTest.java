package com.rxlookup.formulary;

import static org.hamcrest.Matchers.aMapWithSize;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

// @WebMvcTest starts only the web layer: this controller, @RestControllerAdvice
// classes such as ApiErrorHandler, Jackson and validation. No database, JPA, or
// FormularySeeder, so these tests run without Postgres.
@WebMvcTest(FormularyController.class)
class FormularyControllerTest {

    // @Autowired: Spring injects this field from the test's context.
    // MockMvc sends requests through Spring MVC in memory, without a real server or
    // port, and lets the test check status, headers and body.
    @Autowired
    private MockMvc mockMvc;

    // @MockitoBean: puts a Mockito mock in the context in place of the real
    // FormularyService, so the controller gets the mock injected.
    @MockitoBean
    private FormularyService service;

    private ResultActions postJson(String body) throws Exception {
        return mockMvc.perform(post("/formulary")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    // @Test marks a method for JUnit to run.
    @Test
    void tierOutOfRangeReturns400WithTierError() throws Exception {
        postJson("{\"drugId\":\"ozempic\",\"tier\":9,\"requiresPriorAuth\":true}")
                .andExpect(status().isBadRequest())
                // jsonPath reads a value from the JSON body; $ is the root object.
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.tier").exists())
                .andExpect(jsonPath("$.errors", aMapWithSize(1)));
        // Validation runs before the controller method, so the service is never called.
        verifyNoInteractions(service);
    }

    @Test
    void missingDrugIdReturns400WithDrugIdError() throws Exception {
        postJson("{\"tier\":3,\"requiresPriorAuth\":true}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.drugId").value("must not be blank"))
                .andExpect(jsonPath("$.errors", aMapWithSize(1)));
        verifyNoInteractions(service);
    }

    @Test
    void reportsEveryInvalidField() throws Exception {
        postJson("{\"drugId\":\"Bad Id\",\"tier\":0}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.drugId").exists())
                .andExpect(jsonPath("$.errors.tier").exists())
                .andExpect(jsonPath("$.errors.requiresPriorAuth").exists())
                .andExpect(jsonPath("$.errors", aMapWithSize(3)));
        verifyNoInteractions(service);
    }

    @Test
    void malformedJsonReturns400WithClearMessage() throws Exception {
        postJson("{\"drugId\": \"x\",")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message")
                        .value("Request body is missing or is not valid JSON"))
                .andExpect(jsonPath("$.errors", aMapWithSize(0)));
        verifyNoInteractions(service);
    }

    @Test
    void unexpectedErrorReturns500WithoutDetails() throws Exception {
        when(service.save(any(CreateFormularyRequest.class)))
                .thenThrow(new RuntimeException("db password leaked"));

        postJson("{\"drugId\":\"ozempic\",\"tier\":3,\"requiresPriorAuth\":true}")
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("An unexpected error occurred"))
                .andExpect(content().string(not(containsString("leaked"))));
    }

    @Test
    void getUnknownDrugStillReturns404WithEmptyBody() throws Exception {
        when(service.getEntry("nope")).thenReturn(Optional.empty());

        mockMvc.perform(get("/formulary/nope"))
                .andExpect(status().isNotFound())
                .andExpect(content().string(""));
    }
}
