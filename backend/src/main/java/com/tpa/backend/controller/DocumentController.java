package com.tpa.backend.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "*")
public class DocumentController {

    @Value("${app.storage.location}")
    private String storageLocation;

    @GetMapping("/{claimId}/{documentType}")
    public ResponseEntity<Resource> getDocument(@PathVariable String claimId, @PathVariable String documentType) throws IOException {
        Path claimDir = Paths.get(storageLocation, claimId);
        
        // Find a file that matches the document type (ignoring extension for matching)
        if (Files.exists(claimDir)) {
            java.util.Optional<Path> file = Files.list(claimDir)
                    .filter(p -> p.getFileName().toString().startsWith(documentType))
                    .findFirst();

            if (file.isPresent()) {
                Resource resource = new UrlResource(file.get().toUri());
                String contentType = Files.probeContentType(file.get());
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            }
        }
        
        return ResponseEntity.notFound().build();
    }
}
