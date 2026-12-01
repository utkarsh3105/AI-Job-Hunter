
package com.jobhunter.repository;

import com.jobhunter.entity.CareerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CareerProfileRepository
        extends JpaRepository<CareerProfile, Long> {

    Optional<CareerProfile> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);
}

