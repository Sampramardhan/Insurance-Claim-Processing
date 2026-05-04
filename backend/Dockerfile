FROM maven:3.9.6-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Install Tesseract OCR using apk
RUN apk update && \
    apk add --no-cache tesseract-ocr tesseract-ocr-data-eng

COPY --from=build /app/target/backend-0.0.1-SNAPSHOT.jar app.jar

# Create storage directory
RUN mkdir -p storage && chmod 777 storage

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
