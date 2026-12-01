
package com.jobhunter.service;

import com.jobhunter.entity.Job;
import com.jobhunter.repository.JobRepository;

import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    // Fetch all active jobs with pagination
    @Transactional(readOnly = true)
    public Page<Job> getAllJobs(int page, int size) {

        Pageable pageable = createPageable(page, size);

        return jobRepository.findByActiveTrue(pageable);
    }

    // Fetch a specific active job
    @Transactional(readOnly = true)
    public Job getJobById(Long id) {

        return jobRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job not found"
                ));
    }

    // Search jobs using dynamic filters
    @Transactional(readOnly = true)
    public Page<Job> searchJobs(
            String keyword,
            String location,
            String jobType,
            String workMode,
            String experience,
            int page,
            int size
    ) {

        Specification<Job> specification = (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.isTrue(root.get("active")));

            if (hasText(keyword)) {

                String pattern = containsPattern(keyword);

                predicates.add(cb.or(
                        cb.like(cb.lower(root.<String>get("title")), pattern, '\\'),
                        cb.like(cb.lower(root.<String>get("company")), pattern, '\\'),
                        cb.like(cb.lower(root.<String>get("skills")), pattern, '\\'),
                        cb.like(cb.lower(root.<String>get("description")), pattern, '\\')
                ));
            }

            if (hasText(location)) {

                predicates.add(cb.like(
                        cb.lower(root.<String>get("location")),
                        containsPattern(location),
                        '\\'
                ));
            }

            if (hasText(jobType)) {

                predicates.add(cb.equal(
                        cb.lower(root.<String>get("jobType")),
                        normalize(jobType)
                ));
            }

            if (hasText(workMode)) {

                predicates.add(cb.equal(
                        cb.lower(root.<String>get("workMode")),
                        normalize(workMode)
                ));
            }

            if (hasText(experience)) {

                predicates.add(cb.like(
                        cb.lower(root.<String>get("experience")),
                        containsPattern(experience),
                        '\\'
                ));
            }

            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };

        return jobRepository.findAll(
                specification,
                createPageable(page, size)
        );
    }

    // Insert a new job or update an existing job
    @Transactional
    public Job saveOrUpdateJob(Job incomingJob) {

        if (!hasText(incomingJob.getSource())
                || !hasText(incomingJob.getExternalJobId())
                || !hasText(incomingJob.getTitle())
                || !hasText(incomingJob.getCompany())
                || !hasText(incomingJob.getApplicationUrl())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Required job information is missing"
            );
        }

        String source = normalize(incomingJob.getSource());
        String externalJobId = incomingJob.getExternalJobId().trim();

        Job job = jobRepository
                .findBySourceAndExternalJobId(source, externalJobId)
                .orElseGet(Job::new);

        job.setTitle(incomingJob.getTitle());
        job.setCompany(incomingJob.getCompany());
        job.setLocation(incomingJob.getLocation());
        job.setJobType(incomingJob.getJobType());
        job.setWorkMode(incomingJob.getWorkMode());
        job.setDescription(incomingJob.getDescription());
        job.setSkills(incomingJob.getSkills());
        job.setSalary(incomingJob.getSalary());
        job.setExperience(incomingJob.getExperience());
        job.setApplicationUrl(incomingJob.getApplicationUrl());
        job.setSource(source);
        job.setExternalJobId(externalJobId);
        job.setCompanyLogoUrl(incomingJob.getCompanyLogoUrl());
        job.setPostedAt(incomingJob.getPostedAt());
        job.setFetchedAt(LocalDateTime.now());
        job.setActive(true);

        return jobRepository.save(job);
    }

    // Mark expired or unavailable jobs as inactive
    @Transactional
    public void deactivateJob(Long id) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job not found"
                ));

        job.setActive(false);

        jobRepository.save(job);
    }

    // Count active jobs
    @Transactional(readOnly = true)
    public long getActiveJobCount() {

        return jobRepository.countByActiveTrue();
    }

    // Safe pagination
    private Pageable createPageable(int page, int size) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);

        return PageRequest.of(
                safePage,
                safeSize,
                Sort.by(
                        Sort.Order.desc("postedAt"),
                        Sort.Order.desc("id")
                )
        );
    }

    private boolean hasText(String value) {

        return value != null && !value.isBlank();
    }

    private String normalize(String value) {

        return value.trim().toLowerCase(Locale.ROOT);
    }

    private String containsPattern(String value) {

        String escaped = normalize(value)
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");

        return "%" + escaped + "%";
    }
}

