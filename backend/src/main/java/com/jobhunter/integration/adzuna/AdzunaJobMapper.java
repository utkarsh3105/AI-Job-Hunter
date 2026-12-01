
package com.jobhunter.integration.adzuna;

import com.jobhunter.entity.Job;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.Objects;
import java.util.List;

@Component
public class AdzunaJobMapper {

    public Job toEntity(AdzunaResponse.AdzunaJob source) {

        if (source == null
                || !hasText(source.id())
                || !hasText(source.title())
                || !isValidUrl(source.redirectUrl())) {

            return null;
        }

        Job job = new Job();

        job.setExternalJobId(limit(source.id(), 255));
        job.setSource("adzuna");

        job.setTitle(limit(source.title(), 255));

        String companyName = source.company() != null
                ? source.company().displayName()
                : null;

        job.setCompany(
                hasText(companyName)
                        ? limit(companyName, 255)
                        : "Company not disclosed"
        );

        String location = source.location() != null
                ? source.location().displayName()
                : null;

        job.setLocation(limit(location, 255));

        job.setDescription(source.description());

        job.setJobType(mapJobType(source.contractTime()));

        job.setSalary(mapSalary(
                source.salaryMin(),
                source.salaryMax(),
                source.salaryIsPredicted()
        ));

        job.setApplicationUrl(source.redirectUrl());

        job.setPostedAt(parseDate(source.created()));

        job.setFetchedAt(
                LocalDateTime.now(ZoneOffset.UTC)
        );

        job.setActive(true);

        // Do not invent missing job information
        job.setSkills(null);
        job.setExperience(null);
        job.setWorkMode(null);
        job.setCompanyLogoUrl(null);

        return job;
    }

    public List<Job> toEntities(AdzunaResponse response) {

        if (response == null || response.results() == null) {
            return List.of();
        }

        return response.results()
                .stream()
                .map(this::toEntity)
                .filter(Objects::nonNull)
                .toList();
    }

    private String mapJobType(String contractTime) {

        if (!hasText(contractTime)) {
            return null;
        }

        return switch (
                contractTime.trim().toLowerCase(Locale.ROOT)
        ) {

            case "full_time" -> "Full-time";

            case "part_time" -> "Part-time";

            default -> null;
        };
    }

    private String mapSalary(
            BigDecimal min,
            BigDecimal max,
            String predicted
    ) {

        if (min == null && max == null) {
            return null;
        }

        String salary;

        if (min != null && max != null) {

            salary = formatAmount(min)
                    + " - "
                    + formatAmount(max);

        } else if (min != null) {

            salary = "From " + formatAmount(min);

        } else {

            salary = "Up to " + formatAmount(max);
        }

        if ("1".equals(predicted)) {
            salary += " (Estimated)";
        }

        return limit(salary, 100);
    }

    private String formatAmount(BigDecimal amount) {

        return amount.stripTrailingZeros()
                .toPlainString();
    }

    private LocalDateTime parseDate(String value) {

        if (!hasText(value)) {
            return null;
        }

        try {

            return OffsetDateTime.parse(value)
                    .withOffsetSameInstant(ZoneOffset.UTC)
                    .toLocalDateTime();

        } catch (DateTimeParseException ex) {

            return null;
        }
    }

    private boolean isValidUrl(String value) {

        if (!hasText(value) || value.length() > 2048) {
            return false;
        }

        try {

            URI uri = URI.create(value);

            String host = uri.getHost();

            if (host == null
                    || !"https".equalsIgnoreCase(uri.getScheme())
                    || uri.getUserInfo() != null) {
                return false;
            }

            host = host.toLowerCase(Locale.ROOT);

            return host.equals("adzuna.in")
                    || host.endsWith(".adzuna.in")
                    || host.equals("adzuna.com")
                    || host.endsWith(".adzuna.com");

        } catch (IllegalArgumentException ex) {

            return false;
        }
    }

    private String limit(String value, int maxLength) {

        if (!hasText(value)) {
            return null;
        }

        String cleaned = value.trim();

        return cleaned.length() > maxLength
                ? cleaned.substring(0, maxLength)
                : cleaned;
    }

    private boolean hasText(String value) {

        return value != null && !value.isBlank();
    }
}
