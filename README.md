# Azure Compute 5: Release Safely with Deployment Slots

## Project Overview

This project demonstrates how to safely release application updates using Microsoft Azure App Service deployment slots.

I deployed a Node.js 22 application to Azure App Service, created a staging deployment slot, tested a new application version before production release, performed a blue-green deployment, practised rollback, and configured canary traffic routing.

The lab was completed using SKILL.SCH CloudLabs.

## Technologies and Tools

- Microsoft Azure
- Azure App Service
- Azure Deployment Slots
- Azure CLI
- Node.js 22
- Git and GitHub
- Bash and PowerShell

## What I Implemented

1. Created an Azure Resource Group and App Service Plan.
2. Deployed the initial Node.js application version to production.
3. Created a staging deployment slot.
4. Configured slot-specific application settings.
5. Deployed version 2 to staging and tested it independently.
6. Performed a deployment slot swap to release version 2 to production.
7. Practised rollback by swapping the slots again.
8. Configured canary traffic routing to send 10% of production traffic to staging.
9. Tested traffic distribution across 30 requests.
10. Cleared traffic-routing rules and initiated Azure resource cleanup.

## Canary Deployment Results

During the canary test, 30 requests produced the following results:

| Application Version | Requests | Percentage |
|---|---:|---:|
| Version 1 (Production) | 27 | 90% |
| Version 2 (Staging) | 3 | 10% |
| **Total** | **30** | **100%** |

This demonstrated how a small portion of production traffic can be directed to a staging version before a wider release.

## Project Evidence

Screenshots documenting the deployment, testing, slot swap, rollback and canary release are available in the [`screenshots`](screenshots/) folder.

## Key Learning Outcomes

- Managing Azure App Service resources with Azure CLI.
- Understanding production and staging deployment slots.
- Performing blue-green deployments.
- Configuring environment-specific application settings.
- Executing rollback procedures.
- Implementing and verifying canary traffic routing.
- Using Git and GitHub to document and publish cloud engineering projects.

## Project Documentation

See [PROJECT.md](PROJECT.md) for the project implementation summary.

## Author

Samuel Eze Anayo

[GitHub](https://github.com/samueleze1) | [LinkedIn](https://www.linkedin.com/in/samuelcloud)