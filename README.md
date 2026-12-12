# Azure Compute 5: Release Safely with Deployment Slots

## Project Overview

This hands-on SKILL.SCH CloudLabs exercise demonstrates a controlled release of a Node.js 22 application using Azure App Service deployment slots. I deployed Version 1 to production, deployed Version 2 to staging, validated both endpoints, promoted the new version with a slot swap, practised rollback, and tested a 10% canary traffic rule.

**Application:** Kora Foods menu — a minimal Node.js HTTP application  
**Azure hosting:** Linux App Service Plan (Standard S1), Node.js 22 LTS  
**Region:** Sweden Central  
**Resource group:** `rg-kora-slots` (deleted and verified absent after the exercise)

## Repository Contents

- `app/v1/`: Node.js source and package metadata for Version 1.
- `app/v2/`: Node.js source and package metadata for Version 2.
- `app/README.md`: explains the sample application and how to run it.
- `PROJECT.md`: detailed Azure CLI command record.
- `screenshots/`: terminal and Azure evidence captured during the lab.

The application source is included so reviewers can inspect the two versions. The app is intentionally minimal: each version returns its version label and the `SLOT_NAME` environment setting. It is a release-demonstration app, not a production menu service.

## Architecture and Slot Configuration

The Azure App Service hosted two deployment environments:

- **Production:** the main App Service hostname initially served Version 1.
- **Staging:** a separate slot hostname used to deploy and test Version 2 before release.

I created the staging slot using the production app's configuration as its starting point. I configured an application setting named `SLOT_NAME` separately for each slot and marked it as a slot-specific setting:

- Production slot: `SLOT_NAME=production`
- Staging slot: `SLOT_NAME=staging`

This setting is intended to remain with its slot during a swap, so the application response identifies the environment currently serving it.

## Release and Rollback Procedure

### 1. Build and deploy the initial version

Created the resource group and Linux App Service Plan, created the Node.js 22 Web App, packaged the application files as a ZIP archive, and deployed Version 1 to production.

### 2. Create staging and configure slot settings

Created the staging deployment slot from the production configuration. Set the slot-specific `SLOT_NAME` values and verified the settings on both slots.

### 3. Deploy Version 2 to staging and validate before release

Deployed the Version 2 ZIP package to the staging slot. Before swapping, I ran HTTP smoke tests against both slot hostnames:

- Production returned `Kora Foods menu v1 | slot: production`.
- Staging returned `Kora Foods menu v2 | slot: staging`.

This confirmed the candidate version was responding on staging while Version 1 continued to respond on production.

### 4. Promote staging to production

Ran the Azure App Service slot swap with staging as the source and production as the target. I then requested both hostnames and checked the version and slot labels to verify the result.

### 5. Practise rollback

Ran the reverse slot swap to return the previous application version to production. Repeated the HTTP checks to verify the rollback result. This used the version already present in the other slot; it did not require rebuilding the application.

## Canary Traffic Experiment

After restoring the baseline, I deployed Version 2 to staging, configured a 10% traffic-routing rule for staging, and sent 30 requests to the production hostname.

| Response | Requests | Observed share |
|---|---:|---:|
| Version 1 — production | 27 | 90% |
| Version 2 — staging | 3 | 10% |
| **Total** | **30** | **100%** |

The observed sample matched the configured 90/10 split. Traffic routing is probabilistic; 30 requests are a small demonstration sample, not a guarantee that every sample will have an exact split. I cleared the traffic-routing rule and checked that the routing configuration was empty.

## Validation, Health Checks and Scope

The pre-swap validation in this exercise was a manual HTTP smoke test using `curl` against both production and staging. The response body included the application version and slot label, making it straightforward to see which version responded.

**I did not build a dedicated health-check endpoint, automated warm-up probe, monitoring alert, or CI/CD pipeline in this lab.** The evidence demonstrates manual endpoint validation and a canary request-count experiment. These would be sensible additions in a more production-oriented release pipeline.

## Challenges and Resolutions

- **Staging initially showed the Azure welcome page:** the slot existed, but the application package had not yet been deployed to it. I deployed the Version 2 ZIP package to staging and tested its hostname again.
- **Slot label needed rechecking after a swap:** I used the slot-specific `SLOT_NAME` setting and checked the endpoint responses after swaps. During the exercise I restarted the staging slot when its response label needed refreshing, then verified the expected version and label.
- **Azure CLI did not recognize the traffic-routing `list` subcommand:** I used `az webapp traffic-routing show` instead and confirmed it returned an empty array after clearing the rule.
- **Git Bash did not have the `zip` utility:** I created deployment ZIP archives with PowerShell `Compress-Archive` and inspected their contents before deployment.

## Key Azure CLI Commands

The complete command record, including resource creation, app settings, ZIP deployment, slot swaps, traffic routing and cleanup, is in [PROJECT.md](PROJECT.md).

Core release commands:

```bash
az webapp deployment slot create -g rg-kora-slots -n "$APP" --slot staging --configuration-source "$APP"

az webapp deploy -g rg-kora-slots -n "$APP" --slot staging --src-path ~/v2.zip --type zip

# Validate staging and production before swapping
curl -s "https://$APP-staging.azurewebsites.net"
curl -s "https://$APP.azurewebsites.net"

az webapp deployment slot swap -g rg-kora-slots -n "$APP" --slot staging --target-slot production

az webapp traffic-routing set -g rg-kora-slots -n "$APP" -d staging=10
az webapp traffic-routing clear -g rg-kora-slots -n "$APP"
```

## Evidence

Screenshots of the Azure resources, slot configuration, pre-release validation, swap, rollback, canary test and cleanup are stored in [`screenshots/`](screenshots/).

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

The resource-group deletion command was issued asynchronously. I later ran `az group exists -n rg-kora-slots`, which returned `false`, confirming the group was no longer present.

## Automation and Future Improvements

The deployment and validation activities in this lab were performed using Azure CLI commands and manual HTTP smoke tests.

For a more advanced implementation, these steps could be automated using Bash, PowerShell, GitHub Actions, or Azure Pipelines.

A future automated release workflow could include:

1. Deploy the candidate application version to the staging slot.
2. Send an HTTP request to the staging endpoint and verify that the application responds successfully.
3. Run application tests before production promotion.
4. Require approval before executing the production slot swap.
5. Perform the staging-to-production slot swap.
6. Send another HTTP request to the production endpoint.
7. Verify the expected application version and inspect application logs.
8. Report the deployment result and initiate a rollback procedure if post-deployment validation fails.

Additional improvements could include:

- Automated health-check endpoints.
- Application monitoring and alerting.
- Automated warm-up and validation probes.
- CI/CD integration with GitHub Actions.
- Deployment approval gates.
- Automated rollback based on defined validation criteria.

These are proposed improvements and were not implemented as part of this exercise. The completed lab demonstrated manual deployment, HTTP validation, slot swapping, rollback, and canary traffic routing.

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
- Validating a candidate release with HTTP smoke tests.
- Performing blue-green releases and rollback with deployment slots.
- Configuring and evaluating canary traffic routing.
- Cleaning up cloud resources after a lab.

## Author

Samuel Eze Anayo

[GitHub](https://github.com/samueleze1) | [LinkedIn](https://www.linkedin.com/in/samuelcloud)
