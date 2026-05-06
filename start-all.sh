#!/bin/bash
# Start everything - Backend + Frontend for DentalClinic SaaS
echo "🏥 Starting DentalClinic SaaS..."

JAVA_HOME="/tmp/opencode/tools/amazon-corretto-17.0.13.11.1-linux-x64"
MVN_HOME="/tmp/opencode/tools/apache-maven-3.9.9"
NODE_PATH="/tmp/opencode/tools/node-v22.14.0-linux-x64"
export PATH="$MVN_HOME/bin:$JAVA_HOME/bin:$NODE_PATH/bin:$PATH"

PROJECT_DIR="/mnt/c/Users/admin/ClinicaDefinitiva2"

cd "$PROJECT_DIR"

# Kill existing tmux sessions
tmux kill-server 2>/dev/null
sleep 2

# Clean and rebuild
rm -rf data target
echo "📦 Building backend..."
mvn clean package -DskipTests -Dmaven.test.skip=true -Djacoco.skip=true -q

echo ""
echo "🏃 Starting backend on http://localhost:8080..."
tmux new-session -d -s backend "cd $PROJECT_DIR && java -jar target/ClinicaDefinitiva-0.0.1-SNAPSHOT.jar 2>&1"

echo "🎨 Starting frontend on http://localhost:3000..."
tmux new-session -d -s frontend "cd $PROJECT_DIR/frontend && npm run dev -- --host 2>&1"

echo ""
echo "⏳ Waiting for services to start..."
sleep 50

echo ""
echo "✅ DONE! Services running:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8080"
echo "   H2 Console: http://localhost:8080/h2-console"
echo ""
echo "🔑 Login credentials:"
echo "   Email: admin@dentaldemo.com"
echo "   Password: admin123"
echo ""
echo "📋 Manage sessions:"
echo "   tmux attach -t backend   (view backend logs)"
echo "   tmux attach -t frontend  (view frontend logs)"
echo "   tmux kill-server         (stop everything)"
