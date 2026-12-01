
package com.jobhunter.integration.adzuna;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jobhunter.entity.Job;

@Service
public class AdzunaIntegrationService {

    private final AdzunaClient adzunaClient;
    private final AdzunaJobMapper adzunaJobMapper;

    public AdzunaIntegrationService(
            AdzunaClient adzunaClient,
            AdzunaJobMapper adzunaJobMapper) {

        this.adzunaClient = adzunaClient;
        this.adzunaJobMapper = adzunaJobMapper;
    }

    // Existing method for backward compatibility

    public JobSearchResult fetchJobs(
            String keyword,
            String location,
            int page) {

        return fetchJobs(keyword, location, page, 7);
    }

    // Updated method with date filter

    public JobSearchResult fetchJobs(
            String keyword,
            String location,
            int page,
            int maxDaysOld) {

        AdzunaResponse response =
                adzunaClient.searchJobs(
                        keyword,
                        location,
                        page,
                        maxDaysOld
                );

        List<AdzunaResponse.AdzunaJob> receivedJobs =
                response.results() == null
                        ? List.of()
                        : response.results();

    List<Job> mappedJobs = receivedJobs.stream()
        .map(adzunaJobMapper::toEntity)
        .filter(job -> job != null)
        .toList();
        int receivedCount = receivedJobs.size();

        int mappedCount = mappedJobs.size();

        int skippedCount = receivedCount - mappedCount;

        long totalAvailable =
                response.count() == null
                        ? mappedCount
                        : response.count();

        return new JobSearchResult(
                "adzuna",
                keyword,
                location,
                page,
                totalAvailable,
                receivedCount,
                mappedCount,
                skippedCount,
                mappedJobs
        );
    }

    public record JobSearchResult(
            String source,
            String keyword,
            String location,
            int page,
            long totalAvailable,
            int receivedCount,
            int mappedCount,
            int skippedCount,
            List<Job> jobs
    ) {
    }
}
