
# AI Job Hunter

An intelligent full-stack recruitment platform designed to simplify
job discovery, resume management, and personalized career opportunities.

## Project Status

Under Active Development

## Overview

AI Job Hunter aims to combine real-time job discovery with
intelligent career assistance and direct recruitment capabilities.

The platform currently supports secure authentication, career
profile management, PDF resume management, and real-time job search.

## Implemented Features

- User registration and login
- JWT-based authentication
- Spring Security integration
- Personalized career profile
- PDF resume upload, download, replacement, and deletion
- Real-time job discovery using Adzuna API
- Keyword and location-based job search
- Recent job posting filters
- Job search pagination
- External job application links
- Responsive user dashboard
- RESTful backend APIs
- MySQL database integration

## Technology Stack

### Frontend

- React.js
- JavaScript
- Vite
- Axios
- React Router
- Lucide React
- CSS3

### Backend

- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- JWT Authentication

### Database

- MySQL

### External Integration

- Adzuna Job Search API

## System Architecture

React Frontend
       |
       v
Spring Boot REST APIs
       |
       +---- JWT Authentication
       |
       +---- MySQL Database
       |
       +---- Adzuna Job API
       |
       +---- Private Resume Storage

## Project Structure

AI-Job-Hunter/
├── backend/
├── frontend/
├── .gitignore
└── README.md

## Local Setup

### Prerequisites

- Java 21
- Node.js and npm
- MySQL Server
- Git
- Adzuna API credentials

### Database Setup

Create a MySQL database named:

    ai_job_hunter

Configure the required environment variables:

- DB_PASSWORD
- JWT_SECRET
- ADZUNA_APP_ID
- ADZUNA_APP_KEY

JWT_SECRET must contain a Base64-encoded secure random key
of at least 32 bytes.

### Run Backend

    cd backend
    .\mvnw.cmd spring-boot:run

Backend URL:

    http://localhost:8080

### Run Frontend

    cd frontend
    npm install
    npm run dev

Frontend URL:

    http://localhost:5173

## Security

- BCrypt password hashing
- JWT-based authentication
- Protected REST API endpoints
- User-specific resume access
- PDF file validation
- Environment-based credential configuration
- Private files excluded from version control

## Upcoming Features

- Recruiter registration and authentication
- Recruiter dashboard
- Direct job posting
- Direct job applications
- Application tracking
- Resume parsing and skill extraction
- Intelligent job matching
- ATS resume analysis
- HR email assistance
- Admin dashboard and recruiter verification

## Project Objective

To develop a scalable recruitment platform that combines
job discovery, career assistance, and direct hiring in a
single application.

## Disclaimer

This project is currently a development-stage prototype.
External job availability depends on the job provider's
API limits and usage terms.

Production security review and deployment are pending.

## Author

Developed as a full-stack software development portfolio project.
