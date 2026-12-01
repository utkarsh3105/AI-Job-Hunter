
package com.jobhunter.controller;

import com.jobhunter.dto.CareerProfileDto;
import com.jobhunter.entity.CareerProfile;
import com.jobhunter.service.CareerProfileService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/career-profile")
public class CareerProfileController {

    private final CareerProfileService profileService;

    public CareerProfileController(
            CareerProfileService profileService) {

        this.profileService = profileService;
    }

    @GetMapping
    public CareerProfileDto getProfile(
            @AuthenticationPrincipal Jwt jwt) {

        CareerProfile profile =
                profileService.getProfile(jwt.getSubject());

        return CareerProfileDto.fromEntity(profile);
    }

    @PutMapping
    public CareerProfileDto saveProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CareerProfileDto request) {

        CareerProfile profile = profileService.saveProfile(
                jwt.getSubject(),
                request.toEntity()
        );

        return CareerProfileDto.fromEntity(profile);
    }
}
