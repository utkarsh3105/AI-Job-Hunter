
package com.jobhunter.controller;

import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.jobhunter.dto.JobDto;
import com.jobhunter.integration.adzuna.AdzunaIntegrationService;

@RestController
@RequestMapping("/api/integrations/adzuna")
public class AdzunaIntegrationController {

    private final AdzunaIntegrationService integrationService;

    private static final Set<Integer> ALLOWED_DATE_FILTERS =
            Set.of(0, 1, 3, 7, 15, 30);

    public AdzunaIntegrationController(
            AdzunaIntegrationService integrationService) {

        this.integrationService = integrationService;
    }

    @GetMapping("/search")
    public ResponseEntity<SearchResponse> searchJobs(

            @RequestParam(defaultValue = "Java Developer")
            String keyword,

            @RequestParam(defaultValue = "India")
            String location,

            @RequestParam(defaultValue = "1")
            int page,

            @RequestParam(defaultValue = "7")
            int maxDaysOld) {

        // Validate keyword

        if (keyword.isBlank() || keyword.length() > 150) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Keyword must contain 1 to 150 characters."
            );
        }

        // Validate location

        if (location.length() > 150) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location cannot exceed 150 characters."
            );
        }

        // Validate page number

        if (page < 1 || page > 10) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be between 1 and 10."
            );
        }

        // Validate date filter

        if (!ALLOWED_DATE_FILTERS.contains(maxDaysOld)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid date filter. Allowed values: 0, 1, 3, 7, 15, 30."
            );
        }

        // Fetch filtered jobs

        AdzunaIntegrationService.JobSearchResult result =
                integrationService.fetchJobs(
                        keyword.trim(),
                        location.trim(),
                        page,
                        maxDaysOld
                );

        // Convert entities into DTOs

        List<JobDto> jobs = result.jobs()
                .stream()
                .map(JobDto::fromEntity)
                .toList();

        SearchResponse response = new SearchResponse(
                result.source(),
                result.keyword(),
                result.location(),
                result.page(),
                maxDaysOld,
                result.totalAvailable(),
                result.receivedCount(),
                result.mappedCount(),
                result.skippedCount(),
                jobs
        );

        return ResponseEntity.ok(response);
    }

    public record SearchResponse(
            String source,
            String keyword,
            String location,
            int page,
            int maxDaysOld,
            long totalAvailable,
            int receivedCount,
            int mappedCount,
            int skippedCount,
            List<JobDto> jobs
    ) {
    }
}
