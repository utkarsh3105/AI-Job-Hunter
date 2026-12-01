
package com.jobhunter.integration.adzuna;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AdzunaClient {

    private final AdzunaProperties properties;
    private final RestClient restClient;

    private static final Set<Integer> ALLOWED_DATE_FILTERS =
            Set.of(0, 1, 3, 7, 15, 30);

    public AdzunaClient(AdzunaProperties properties) {

        this.properties = properties;

        SimpleClientHttpRequestFactory requestFactory =
                new SimpleClientHttpRequestFactory();

        requestFactory.setConnectTimeout(5000);
        requestFactory.setReadTimeout(15000);

        this.restClient = RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .requestFactory(requestFactory)
                .build();
    }

    // Existing method for backward compatibility

    public AdzunaResponse searchJobs(
            String keyword,
            String location,
            int page) {

        return searchJobs(keyword, location, page, 7);
    }

    // Updated method with date filter

    public AdzunaResponse searchJobs(
            String keyword,
            String location,
            int page,
            int maxDaysOld) {

        if (!hasText(properties.getAppId())
                || !hasText(properties.getAppKey())) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Job provider is not configured."
            );
        }

        if (page < 1) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page number must be at least 1."
            );
        }

        if (!ALLOWED_DATE_FILTERS.contains(maxDaysOld)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid date filter."
            );
        }

        int resultsPerPage = Math.max(
                1,
                Math.min(properties.getResultsPerPage(), 50)
        );

        try {

            AdzunaResponse response = restClient.get()

                    .uri(uriBuilder -> {

                        Map<String, Object> variables =
                                new HashMap<>();

                        variables.put(
                                "country",
                                properties.getCountry()
                        );

                        variables.put("page", page);
                        variables.put(
                                "appId",
                                properties.getAppId()
                        );
                        variables.put(
                                "appKey",
                                properties.getAppKey()
                        );
                        variables.put(
                                "resultsPerPage",
                                resultsPerPage
                        );

                        uriBuilder
                                .path("/{country}/search/{page}")
                                .queryParam("app_id", "{appId}")
                                .queryParam("app_key", "{appKey}")
                                .queryParam(
                                        "results_per_page",
                                        "{resultsPerPage}"
                                );

                        if (hasText(keyword)) {

                            uriBuilder.queryParam(
                                    "what",
                                    "{keyword}"
                            );

                            variables.put(
                                    "keyword",
                                    keyword.trim()
                            );
                        }

                        if (hasText(location)) {

                            uriBuilder.queryParam(
                                    "where",
                                    "{location}"
                            );

                            variables.put(
                                    "location",
                                    location.trim()
                            );
                        }

                        // Recent jobs filter

                        if (maxDaysOld > 0) {

                            uriBuilder.queryParam(
                                    "max_days_old",
                                    maxDaysOld
                            );
                        }

                        // Latest jobs first

                        uriBuilder.queryParam(
                                "sort_by",
                                "date"
                        );

                        return uriBuilder.build(variables);
                    })

                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(AdzunaResponse.class);

            if (response == null) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Empty response from job provider."
                );
            }

            return response;

        } catch (RestClientResponseException ex) {

            int status = ex.getStatusCode().value();

            if (status == 429) {

                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Job provider request limit reached."
                );
            }

            if (status == 401 || status == 403) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Job provider authentication failed."
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to fetch jobs from provider."
            );

        } catch (ResourceAccessException ex) {

            throw new ResponseStatusException(
                    HttpStatus.GATEWAY_TIMEOUT,
                    "Job provider connection timed out."
            );

        } catch (RestClientException ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Job provider request failed."
            );
        }
    }

    private boolean hasText(String value) {

        return value != null && !value.isBlank();
    }
}
