#!/bin/bash
# Peace AI - Automated Deployment Script for Google Cloud Run

echo "Starting deployment of Peace AI Backend to Google Cloud Run..."

# Deploy directly from source to Cloud Run
gcloud run deploy peace-ai-backend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --project YOUR_GOOGLE_CLOUD_PROJECT_ID

echo "Deployment complete!"