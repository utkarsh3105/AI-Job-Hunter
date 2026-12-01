
package com.jobhunter.dto;

import com.jobhunter.entity.Job;
import java.time.LocalDateTime;

public record JobDto(

        Long id,
        String title,
        String company,
        String location,
        String jobType,
        String workMode,
        String description,
        String skills,
        String salary,
        String experience,
        String applicationUrl,
        String companyLogoUrl,
        String source,
        LocalDateTime postedAt,
        LocalDateTime fetchedAt

) {

    public static JobDto fromEntity(Job job) {

        return new JobDto(
                job.getId(),
                job.getTitle(),
                job.getCompany(),
                job.getLocation(),
                job.getJobType(),
                job.getWorkMode(),
                job.getDescription(),
                job.getSkills(),
                job.getSalary(),
                job.getExperience(),
                job.getApplicationUrl(),
                job.getCompanyLogoUrl(),
                job.getSource(),
                job.getPostedAt(),
                job.getFetchedAt()
        );
    }
}
