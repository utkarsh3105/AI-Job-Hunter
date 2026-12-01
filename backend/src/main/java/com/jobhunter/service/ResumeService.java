
package com.jobhunter.service;

import com.jobhunter.entity.Resume;
import com.jobhunter.entity.User;
import com.jobhunter.repository.ResumeRepository;
import com.jobhunter.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;
import java.util.Arrays;
import java.nio.charset.StandardCharsets;

@Service
public class ResumeService {

    private static final long MAX_FILE_SIZE =
            5 * 1024 * 1024;

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final Path uploadDirectory;

    public ResumeService(
            ResumeRepository resumeRepository,
            UserRepository userRepository,
            @Value("${app.resume.upload-dir}") String uploadDir
    ) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;

        this.uploadDirectory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();
    }

    // Find authenticated user

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );
    }

    // Find user's resume

    @Transactional(readOnly = true)
    public Resume getResume(String email) {

        User user = getUser(email);

        return resumeRepository
                .findByUser_Id(user.getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Resume not found"
                        )
                );
    }

    // Validate uploaded file

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a PDF file"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 5 MB"
            );
        }

        String fileName = file.getOriginalFilename();

        if (fileName == null ||
                !fileName.toLowerCase(Locale.ROOT)
                        .endsWith(".pdf")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only PDF files are allowed"
            );
        }

        // Check PDF file signature

        try (InputStream input = file.getInputStream()) {

            byte[] header = input.readNBytes(5);

            byte[] expectedHeader =
                    "%PDF-".getBytes(
                            StandardCharsets.US_ASCII
                    );

            if (!Arrays.equals(header, expectedHeader)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid PDF file"
                );
            }

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unable to read uploaded file"
            );
        }
    }

    // Resolve safe storage path

    private Path resolvePath(String fileName) {

        Path path = uploadDirectory
                .resolve(fileName)
                .normalize();

        if (!uploadDirectory.equals(path.getParent())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file path"
            );
        }

        return path;
    }

    // Delete stored file safely

    private void deleteFileQuietly(Path path) {

        if (path == null) {
            return;
        }

        try {
            Files.deleteIfExists(path);
        } catch (IOException e) {
            System.err.println(
                    "Unable to clean up resume file"
            );
        }
    }

    // Upload or replace resume

    @Transactional
    public Resume uploadResume(
            String email,
            MultipartFile file
    ) {

        validateFile(file);

        User user = getUser(email);

        Resume resume = resumeRepository
                .findByUser_Id(user.getId())
                .orElseGet(Resume::new);

        Path oldPath = resume.getStoredFileName() == null
                ? null
                : resolvePath(resume.getStoredFileName());

        String originalName = file.getOriginalFilename()
                .replace('\\', '/');

        originalName = originalName.substring(
                originalName.lastIndexOf('/') + 1
        );

        originalName = originalName.replaceAll(
                "[\\p{Cntrl}]", "_"
        );

        if (originalName.length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File name is too long"
            );
        }

        String storedName =
                UUID.randomUUID() + ".pdf";

        Path newPath = resolvePath(storedName);

        try {

            Files.createDirectories(uploadDirectory);

            try (InputStream input = file.getInputStream()) {
                Files.copy(input, newPath);
            }

        } catch (IOException e) {

            deleteFileQuietly(newPath);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store resume"
            );
        }

        // Clean up files according to transaction result

        TransactionSynchronizationManager
                .registerSynchronization(
                        new TransactionSynchronization() {

                            @Override
                            public void afterCommit() {
                                deleteFileQuietly(oldPath);
                            }

                            @Override
                            public void afterCompletion(
                                    int status
                            ) {
                                if (status != STATUS_COMMITTED) {
                                    deleteFileQuietly(newPath);
                                }
                            }
                        }
                );

        resume.setUser(user);
        resume.setOriginalFileName(originalName);
        resume.setStoredFileName(storedName);
        resume.setFilePath(storedName);
        resume.setFileSize(file.getSize());
        resume.setContentType("application/pdf");
        resume.setUploadedAt(LocalDateTime.now());

        return resumeRepository.save(resume);
    }

    // Download resume

    @Transactional(readOnly = true)
    public Resource downloadResume(String email) {

        Resume resume = getResume(email);

        Path path = resolvePath(
                resume.getStoredFileName()
        );

        try {

            Resource resource =
                    new UrlResource(path.toUri());

            if (!Files.isRegularFile(path) ||
                    !resource.isReadable()) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume file not found"
                );
            }

            return resource;

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to download resume"
            );
        }
    }

    // Delete resume

    @Transactional
    public void deleteResume(String email) {

        Resume resume = getResume(email);

        Path path = resolvePath(
                resume.getStoredFileName()
        );

        resumeRepository.delete(resume);

        TransactionSynchronizationManager
                .registerSynchronization(
                        new TransactionSynchronization() {

                            @Override
                            public void afterCommit() {
                                deleteFileQuietly(path);
                            }
                        }
                );
    }
}
