package com.tpa.backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Service
public class StorageService {

    @Value("${app.storage.location}")
    private String storageLocation;

    public String storeFile(String claimId, MultipartFile file, String documentType) throws IOException {
        Path claimDir = Paths.get(storageLocation, claimId);
        if (!Files.exists(claimDir)) {
            Files.createDirectories(claimDir);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null ? originalFilename.substring(originalFilename.lastIndexOf(".")) : "";
        String filename = documentType + extension;
        Path targetLocation = claimDir.resolve(filename);

        Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
        return targetLocation.toString();
    }

    public void saveJson(String claimId, String jsonContent) throws IOException {
        Path claimDir = Paths.get(storageLocation, claimId);
        if (!Files.exists(claimDir)) {
            Files.createDirectories(claimDir);
        }
        Path jsonFile = claimDir.resolve("extracted.json");
        Files.writeString(jsonFile, jsonContent);
    }
}
