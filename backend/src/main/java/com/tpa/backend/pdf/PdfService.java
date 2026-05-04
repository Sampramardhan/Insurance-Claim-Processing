package com.tpa.backend.pdf;

import com.tpa.backend.model.Claim;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
public class PdfService {

    public byte[] generateClaimPdf(Claim claim) throws IOException {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 18);
                contentStream.newLineAtOffset(50, 700);
                contentStream.showText("TPA Claim Processing Report");
                contentStream.endText();

                contentStream.beginText();
                contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                contentStream.setLeading(20f);
                contentStream.newLineAtOffset(50, 650);

                contentStream.showText("Claim ID: " + (claim.getClaimId() != null ? claim.getClaimId() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Policy Number: " + (claim.getPolicyNumber() != null ? claim.getPolicyNumber() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Customer Name: " + (claim.getCustomerName() != null ? claim.getCustomerName() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Carrier Name: " + (claim.getCarrierName() != null ? claim.getCarrierName() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Policy Name: " + (claim.getPolicyName() != null ? claim.getPolicyName() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Final Status: " + (claim.getFinalStatus() != null ? claim.getFinalStatus() : "N/A"));
                contentStream.newLine();
                contentStream.showText("Decision Reason: " + (claim.getReason() != null ? claim.getReason() : "N/A"));
                contentStream.newLine();
                
                contentStream.endText();
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        }
    }
}
