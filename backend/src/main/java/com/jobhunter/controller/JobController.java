
package com.jobhunter.controller;

import com.jobhunter.dto.JobDto;
import com.jobhunter.service.JobService;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // Fetch all active jobs
    @GetMapping
    public ResponseEntity<Page<JobDto>> getAllJobs(

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size

    ) {

        Page<JobDto> jobs = jobService
                .getAllJobs(page, size)
                .map(JobDto::fromEntity);

        return ResponseEntity.ok(jobs);
    }

    // Search jobs with multiple filters
    @GetMapping("/search")
    public ResponseEntity<Page<JobDto>> searchJobs(

            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String jobType,
            @RequestParam(required = false) String workMode,
            @RequestParam(required = false) String experience,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size

    ) {

        Page<JobDto> jobs = jobService.searchJobs(
                keyword,
                location,
                jobType,
                workMode,
                experience,
                page,
                size
        ).map(JobDto::fromEntity);

        return ResponseEntity.ok(jobs);
    }

    // Fetch job details by ID
    @GetMapping("/{id}")
    public ResponseEntity<JobDto> getJobById(
            @PathVariable Long id
    ) {

        JobDto job = JobDto.fromEntity(
                jobService.getJobById(id)
        );

        return ResponseEntity.ok(job);
    }

    // Count all active jobs
    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> getJobCount() {

        return ResponseEntity.ok(
                Map.of(
                        "totalJobs",
                        jobService.getActiveJobCount()
                )
        );
    }
}
