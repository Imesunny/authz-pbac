#!/bin/bash

# path to the deployment-archive
deployment_archive_dir="/opt/codedeploy-agent/deployment-root/$DEPLOYMENT_GROUP_ID/$DEPLOYMENT_ID/deployment-archive"

# backend directory
backend_dir="/home/growloc/service-platform"

if [ -d "$deployment_archive_dir" ]; then
  cp -r "$deployment_archive_dir"/* "$backend_dir"
else
  echo "Deployment archive directory not found"
  exit 1
fi
echo "Code moved to backend directory successfully"

echo "Change directory path"
cd "$backend_dir"

echo "Installing dependencies"
npm install

echo "Building the project"
npm run build
