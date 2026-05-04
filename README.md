# TPA Insurance Claim Processing System

This is a full-stack web application for automated TPA Insurance Claim Processing. It handles document uploads, extracts data via OCR, evaluates a set of 10 business rules, and provides a beautiful dashboard for claims management and PDF export.

## Technology Stack
- **Backend:** Java 17, Spring Boot 3.2, Spring Data JPA
- **Database:** PostgreSQL 15
- **Frontend:** React.js (Vite), React Router, Lucide Icons
- **OCR:** Tesseract (Tess4J)
- **PDF Generation:** Apache PDFBox
- **Deployment:** Docker, Docker Compose

## Features
1. **Upload Flow:** Accepts exactly two files (Claim Form & Combined Document).
2. **OCR Data Extraction:** Automatically extracts key fields like Policy Number, Patient Name, Admission Date, Claimed Amount, etc.
3. **Database Schema:** Stores Claims, Documents, Extracted Fields, and Rule Trigger Logs.
4. **Rule Engine:** Evaluates 10 business rules to automatically categorize claims as APPROVED, REJECTED, or MANUAL_REVIEW.
5. **Dashboard:** Search, filter, view details, and export the claim report as a PDF.

## How to Run with Docker

You must have Docker and Docker Compose installed on your system.

1. Clone or navigate to the project directory:
   ```bash
   cd "TPA Claim Processing System"
   ```

2. Start the application using Docker Compose:
   ```bash
   docker-compose up --build -d
   ```

3. Access the application:
   - **Frontend:** http://localhost:80
   - **Backend API:** http://localhost:8080/api/claims
   - **Database:** localhost:5432 (User: postgres, Password: postgrespassword, DB: tpa_claims)

4. To stop the application:
   ```bash
   docker-compose down
   ```

## How to Test Uploads
1. Go to http://localhost:80
2. Provide two files:
   - File 1: Claim Form (PDF, JPG, PNG)
   - File 2: Combined Document containing Discharge Summary and Final Bill (PDF, JPG, PNG)
3. Click "Process Claim". The system will process the documents via OCR, evaluate rules, and save everything.
4. After processing, you will be redirected to the Claim Details page.

## How to Process a Claim
- After upload, check the Dashboard (http://localhost:80/dashboard).
- Click on a Claim ID to view the full details, including extracted fields and rule execution logs.
- Click "Export PDF" to generate and download a formal report of the claim processing decision.

## Sample JSON Output
The backend saves an `extracted.json` in the `/app/storage/{claimId}/` directory within the container. You can also view the extracted fields directly in the UI under Claim Details.