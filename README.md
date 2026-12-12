# Azure Compute 5: Release Safely with Deployment Slots

## Project Overview

This hands-on CloudLabs project demonstrates a controlled release of a Node.js 22 application using Azure App Service deployment slots. I deployed an initial version to production, deployed a new version to a staging slot, validated it before release, swapped staging into production, practised rollback, and tested a 10% canary traffic rule.

**Platform:** SKILL.SCH CloudLabs  
**Application:** Kora Foods menu (minimal Node.js HTTP application)  
**Azure region:** Sweden Central  
**Resource group:** `rg-kora-slots` (deleted after the exercise)

## Architecture

The application ran on an Azure Linux App Service Plan (Standard S1) with two deployment environments:

- **Production slot:** served the live application through the main App Service hostname.
- **Staging slot:** provided a separate hostname where Version 2 could be deployed and tested before release.
- **Slot-specific configuration:** the `SLOT_NAME` application setting was configured as a deployment-slot setting, with the value `production` in production and `staging` in staging. This kept the environment label associated with its slot during swaps.
- **Traffic routing:** App Service traffic routing temporarily directed 10% of requests from the production hostname to staging for the canary exercise.

The app returned a simple version string and its slot label. This made it possible to distinguish which version and slot handled each test request.

## Release Strategy and Implementation

### 1. Provision the application

Created the resource group, Linux App Service Plan and Node.js 22 Web App using Azure CLI. Version 1 was packaged as a ZIP deployment and deployed to the production slot.

### 2. Create and configure staging

Created a staging deployment slot using the production configuration as its starting point. Configured `SLOT_NAME` separately on production and staging and marked it as a slot-specific setting.

### 3. Deploy and validate Version 2

Packaged Version 2 and deployed it to staging. Before swapping, I used HTTP smoke tests against both hostnames:

- Production returned `Kora Foods menu v1 | slot: production`.
- Staging returned `Kora Foods menu v2 | slot: staging`.

This confirmed that the new version was running in staging while the existing version remained in production.

### 4. Release with a slot swap

Used an Azure App Service deployment slot swap to promote staging into production. Checked the production and staging hostnames after the swap to confirm the versions and slot labels.

### 5. Practise rollback

Performed a reverse slot swap to restore Version 1 to production. Verified the application responses again using `curl`. The rollback used the previously deployed slot content rather than rebuilding the application.

### 6. Run a canary traffic test

Deployed Version 2 to staging and configured a 10% traffic-routing rule for staging. Sent 30 requests to the production hostname and counted the returned application versions:

| Response | Requests | Observed share |
|---|---:|---:|
| Version 1 — production | 27 | 90% |
| Version 2 — staging | 3 | 10% |
| **Total** | **30** | **100%** |

This small test sample matched the configured 90/10 split. Traffic routing is probabilistic, so a sample of 30 requests is an observation rather than a guarantee of an exact percentage over every set of requests. Cleared the routing rule after the test and verified that the routing configuration returned an empty list.

## Validation and Health Checks

I used HTTP smoke tests with `curl` against the production and staging hostnames before and after deployment swaps. The response body exposed the application version and slot label, providing a simple check that the expected build was running in each environment.

**Scope note:** I did not implement a dedicated health-check endpoint, automated health-probe system, or monitoring alert in this lab. Validation was performed through manual HTTP response checks and the canary request-count test.

## Key Azure CLI Operations

The full command record, including app creation, slot configuration, ZIP deployment, swaps, traffic routing and cleanup, is documented in [PROJECT.md](PROJECT.md).

Examples of the key operations:

```bash
az webapp deployment slot create -g rg-kora-slots -n "$APP" --slot staging --configuration-source "$APP"

az webapp deploy -g rg-kora-slots -n "$APP" --slot staging --src-path ~/v2.zip --type zip

az webapp deployment slot swap -g rg-kora-slots -n "$APP" --slot staging --target-slot production

az webapp traffic-routing set -g rg-kora-slots -n "$APP" -d staging=10

az webapp traffic-routing clear -g rg-kora-slots -n "$APP"
```

## Evidence

The screenshots below document the main stages of the exercise.

### Azure resources and initial deployment

![Azure Web App created](screenshots/06-web-app-created.png)

![Production Version 1 running](screenshots/09-production-v1-live.png)

### Staging configuration and pre-release validation

![Staging slot created](screenshots/10-staging-slot-created.png)

![Production and staging slot settings](screenshots/12-production-and-staging-settings.png)

![Staging Version 2 while production remains Version 1](screenshots/15-staging-v2-production-v1.png)

### Release, rollback and canary validation

![Release verification](screenshots/16-final-release-verification.png)

![Rollback verification](screenshots/18-rollback-verification.png)

![Canary traffic set to 10 percent](screenshots/20-canary-traffic-10-percent.png)

![Canary traffic test results](screenshots/21-canary-traffic-test.png)

### Cleanup

![Azure resource cleanup](screenshots/22-azure-resource-cleanup.png)

The resource group deletion was initiated with `az group delete --yes --no-wait` and later verified with `az group exists -n rg-kora-slots`, which returned `false`.

## Technologies and Tools

- Microsoft Azure
- Azure App Service and Deployment Slots
- Azure CLI
- Node.js 22
- Git and GitHub
- Git Bash, Bash and PowerShell

## Learning Outcomes

- Deploying application packages to Azure App Service.
- Separating staging and production environments.
- Using slot-specific settings to preserve environment configuration.
- Validating a release with HTTP smoke tests before and after a swap.
- Performing blue-green releases and rollback with deployment slots.
- Configuring and evaluating canary traffic routing.
- Cleaning up cloud resources after a lab to avoid ongoing charges.

## Author

Samuel Eze Anayo

[GitHub](https://github.com/samueleze1) | [LinkedIn](https://www.linkedin.com/in/samuelcloud)
