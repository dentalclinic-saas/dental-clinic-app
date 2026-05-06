#!/bin/bash
# Start the DentalClinic SaaS Backend
echo "🚀 Starting DentalClinic SaaS Backend..."

JAVA_HOME="/tmp/opencode/tools/amazon-corretto-17.0.13.11.1-linux-x64"
MVN_HOME="/tmp/opencode/tools/apache-maven-3.9.9"
export PATH="$MVN_HOME/bin:$JAVA_HOME/bin:$PATH"

cd /mnt/c/Users/admin/ClinicaDefinitiva2

echo "📦 Compiling..."
mvn clean package -DskipTests -Dmaven.test.skip=true -Djacoco.skip=true -q

echo "🏃 Starting Spring Boot on port 8080..."
java -jar target/ClinicaDefinitiva-0.0.1-SNAPSHOT.jar
