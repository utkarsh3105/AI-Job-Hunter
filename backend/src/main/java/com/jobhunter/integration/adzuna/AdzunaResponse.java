
package com.jobhunter.integration.adzuna;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.math.BigDecimal;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record AdzunaResponse(

        Long count,

        List<AdzunaJob> results

) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record AdzunaJob(

            String id,

            String title,

            String description,

            Company company,

            Location location,

            Category category,

            @JsonProperty("redirect_url")
            String redirectUrl,

            @JsonProperty("contract_time")
            String contractTime,

            @JsonProperty("contract_type")
            String contractType,

            @JsonProperty("salary_min")
            BigDecimal salaryMin,

            @JsonProperty("salary_max")
            BigDecimal salaryMax,

            @JsonProperty("salary_is_predicted")
            String salaryIsPredicted,

            String created,

            Double latitude,

            Double longitude

    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Company(

            @JsonProperty("display_name")
            String displayName

    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Location(

            @JsonProperty("display_name")
            String displayName,

            List<String> area

    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Category(

            String label,

            String tag

    ) {
    }
}
