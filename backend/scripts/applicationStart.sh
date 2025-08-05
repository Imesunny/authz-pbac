#!/bin/bash

cd /home/growloc/service-platform

echo "Set environment variables"
export STAGE=dev

# Check if PM2 is installed, if not, install it
if ! command -v pm2 &> /dev/null
then
    echo "PM2 could not be found, installing PM2"
    npm install -g pm2
fi

# Stop the existing PM2 process if it is running
if pm2 list | grep -q "index"; then
    echo "Stopping existing PM2 process"
    pm2 kill
    pm2 stop index
    pm2 delete index
fi

# Start the new PM2 process
echo "Starting the new PM2 process"
pm2 start dist/src/main.js --name index

echo "Deployment complete"
