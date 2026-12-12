# Azure Compute 5: Release Safely with Deployment Slots

## Project Overview

A hands-on Azure App Service deployment exercise demonstrating safe application releases using deployment slots, blue-green deployment, rollback, and canary traffic routing.

## What I Built

- Created an Azure Linux Web App using Node.js 22.
- Deployed Version 1 to the production slot.
- Created a staging deployment slot.
- Deployed Version 2 to staging and tested it independently.
- Performed a blue-green deployment by swapping staging into production.
- Rolled back to Version 1 by swapping the slots again without rebuilding or redeploying.
- Configured slot-specific application settings.
- Implemented a 10% canary traffic split between production and staging.
- Sent 30 requests and observed 27 responses from Version 1 and 3 from Version 2.
- Cleared the canary traffic-routing configuration.
- Deleted the Azure resource group after completing the exercise.

## Technologies Used

- Microsoft Azure
- Azure App Service
- Azure Deployment Slots
- Azure CLI
- Node.js 22
- Git and GitHub
- Bash and PowerShell

## Key Skills Demonstrated

- Application deployment
- Blue-green deployment
- Canary releases
- Deployment rollback
- Traffic management
- Environment-specific configuration
- Azure resource management
- Command-line operations

## Learning Platform

Completed as a hands-on exercise on SKILL.SCH CloudLabs.
