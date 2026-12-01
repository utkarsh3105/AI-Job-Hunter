
package com.jobhunter.controller;

import com.jobhunter.dto.ResumeDto;
import com.jobhunter.entity.Resume;
import com.jobhunter.service.ResumeService;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    // Upload or replace resume

    @PostMapping(
        value = "/upload",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ResumeDto> uploadResume(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam("file") MultipartFile file
    ) {

        Resume resume = resumeService.uploadResume(
                jwt.getSubject(),
                file
        );

        return ResponseEntity.ok(
                ResumeDto.fromEntity(resume)
        );
    }

    // Get resume information

    @GetMapping
    public ResponseEntity<ResumeDto> getResume(
            @AuthenticationPrincipal Jwt jwt
    ) {

        Resume resume = resumeService.getResume(
                jwt.getSubject()
        );

        return ResponseEntity.ok(
                ResumeDto.fromEntity(resume)
        );
    }

    // Download resume

    @GetMapping("/download")
    public ResponseEntity<Resource> downloadResume(
            @AuthenticationPrincipal Jwt jwt
    ) {

        Resume resume = resumeService.getResume(
                jwt.getSubject()
        );

        Resource resource = resumeService.downloadResume(
                jwt.getSubject()
        );

        String contentDisposition =
                ContentDisposition.attachment()
                        .filename(
                                resume.getOriginalFileName(),
                                StandardCharsets.UTF_8
                        )
                        .build()
                        .toString();

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        contentDisposition
                )
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .header(
                        "X-Content-Type-Options",
                        "nosniff"
                )
                .body(resource);
    }

    // Delete resume

    @DeleteMapping
    public ResponseEntity<Void> deleteResume(
            @AuthenticationPrincipal Jwt jwt
    ) {

        resumeService.deleteResume(
                jwt.getSubject()
        );

        return ResponseEntity.noContent().build();
    }
}
