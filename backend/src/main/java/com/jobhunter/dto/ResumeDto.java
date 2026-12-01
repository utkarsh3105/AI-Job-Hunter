
package com.jobhunter.dto;

import com.jobhunter.entity.Resume;
import java.time.LocalDateTime;

public record ResumeDto(

        Long id,
        String originalFileName,
        Long fileSize,
        String contentType,
        LocalDateTime uploadedAt

) {

    public static ResumeDto fromEntity(Resume resume) {

        return new ResumeDto(
                resume.getId(),
                resume.getOriginalFileName(),
                resume.getFileSize(),
                resume.getContentType(),
                resume.getUploadedAt()
        );
    }
}

