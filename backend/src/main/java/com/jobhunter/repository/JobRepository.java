
package com.jobhunter.repository;

import com.jobhunter.entity.Job;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JobRepository extends
        JpaRepository<Job, Long>,
        JpaSpecificationExecutor<Job> {

    // Find job using provider and external job ID
    Optional<Job> findBySourceAndExternalJobId(
            String source,
            String externalJobId
    );

    // Check whether job already exists
    boolean existsBySourceAndExternalJobId(
            String source,
            String externalJobId
    );

    // Fetch active jobs with pagination
    Page<Job> findByActiveTrue(Pageable pageable);

    // Fetch a specific active job
    Optional<Job> findByIdAndActiveTrue(Long id);

    // Count all active jobs
    long countByActiveTrue();

    // Count jobs from a specific provider
    long countBySource(String source);

}
