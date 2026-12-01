
package com.jobhunter.service;

import com.jobhunter.entity.User;
import com.jobhunter.entity.CareerProfile;
import com.jobhunter.repository.UserRepository;
import com.jobhunter.repository.CareerProfileRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class CareerProfileService {

    private final CareerProfileRepository profileRepository;
    private final UserRepository userRepository;

    public CareerProfileService(
            CareerProfileRepository profileRepository,
            UserRepository userRepository) {

        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    @Transactional(readOnly = true)
    public CareerProfile getProfile(String email) {

        User user = getUser(email);

        return profileRepository.findByUser_Id(user.getId())
                .orElseGet(() -> {
                    CareerProfile profile = new CareerProfile();
                    profile.setUser(user);
                    return profile;
                });
    }

    @Transactional
    public CareerProfile saveProfile(
            String email,
            CareerProfile request) {

        User user = getUser(email);

        CareerProfile profile = profileRepository
                .findByUser_Id(user.getId())
                .orElseGet(CareerProfile::new);

        profile.setUser(user);

        profile.setEducation(request.getEducation());
        profile.setCollege(request.getCollege());
        profile.setGraduationYear(request.getGraduationYear());
        profile.setSkills(request.getSkills());
        profile.setPreferredRoles(request.getPreferredRoles());
        profile.setPreferredLocations(request.getPreferredLocations());
        profile.setExperienceMonths(request.getExperienceMonths());
        profile.setProfessionalSummary(request.getProfessionalSummary());

        return profileRepository.save(profile);
    }
}
