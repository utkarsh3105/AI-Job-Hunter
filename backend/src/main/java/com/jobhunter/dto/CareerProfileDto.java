
package com.jobhunter.dto;

import com.jobhunter.entity.CareerProfile;
import jakarta.validation.constraints.*;

public record CareerProfileDto(

        @Size(max = 200)
        String education,

        @Size(max = 200)
        String college,

        @Min(1950)
        @Max(2100)
        Integer graduationYear,

        @Size(max = 1000)
        String skills,

        @Size(max = 500)
        String preferredRoles,

        @Size(max = 500)
        String preferredLocations,

        @Min(0)
        @Max(600)
        Integer experienceMonths,

        @Size(max = 2000)
        String professionalSummary

) {

    public static CareerProfileDto fromEntity(
            CareerProfile profile) {

        return new CareerProfileDto(
                profile.getEducation(),
                profile.getCollege(),
                profile.getGraduationYear(),
                profile.getSkills(),
                profile.getPreferredRoles(),
                profile.getPreferredLocations(),
                profile.getExperienceMonths(),
                profile.getProfessionalSummary()
        );
    }

    public CareerProfile toEntity() {

        CareerProfile profile = new CareerProfile();

        profile.setEducation(education);
        profile.setCollege(college);
        profile.setGraduationYear(graduationYear);
        profile.setSkills(skills);
        profile.setPreferredRoles(preferredRoles);
        profile.setPreferredLocations(preferredLocations);
        profile.setExperienceMonths(experienceMonths);
        profile.setProfessionalSummary(professionalSummary);

        return profile;
    }
}
