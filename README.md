# Azure Compute 5: Release Safely with Deployment Slots

## Project Overview

This project demonstrates how to release application updates more safely using Microsoft Azure App Service deployment slots.

The lab was completed using SKILL.SCH CloudLabs. I deployed a Node.js 22 application to Azure App Service, created a staging slot, deployed and tested a second application version, promoted the release using a slot swap, practised rollback, and tested canary traffic routing.

The main objective was to understand how deployment slots help separate application testing from the live production environment and reduce the risks associated with releasing updates.

## Technologies and Tools

- Microsoft Azure
- Azure App Service
- Azure App Service Deployment Slots
- Azure CLI
- Node.js 22
- Git and GitHub
- Git Bash
- curl

## Understanding Azure Deployment Slots

An Azure App Service deployment slot is a separate live environment associated with an App Service application. Each slot has its own hostname, allowing an application version to be deployed and tested without immediately replacing the production version.

For this project, I used two environments:

| Environment | Purpose |
|---|---|
| Production | Hosts the application version serving normal production traffic. |
| Staging | Hosts the candidate application version for testing before release. |

This approach supports safer releases because a new version can be checked in staging before it is promoted to production.

Deployment slots are particularly useful when an application needs controlled releases, pre-release testing, and a practical rollback option.

## Implementation Steps

### 1. Create the Azure resources

I created an Azure Resource Group and an App Service Plan to host the Node.js application.

The App Service was configured to use Node.js 22 on Azure App Service.

### 2. Deploy the first application version

I deployed Version 1 of the application to the production slot and checked the production hostname to confirm that the application was responding.

This established the initial live version before introducing an update.

### 3. Create the staging slot

I created a staging deployment slot under the App Service.

The staging slot provided a separate environment and hostname where I could deploy and test a new version without immediately changing production.

### 4. Configure slot-specific application settings

I configured the `SLOT_NAME` application setting to distinguish the production and staging environments.

Slot-specific settings are important because some configuration values should remain associated with their environment during a slot swap.

For example, production-specific settings should remain with production, while staging-specific settings should remain with staging.

### 5. Deploy and test Version 2 in staging

I deployed Version 2 to the staging slot.

I used HTTP requests with `curl` to check the staging and production application responses independently.

This allowed me to verify the candidate version before promoting it.

### 6. Promote the release using a slot swap

After testing the staging version, I performed a deployment slot swap from staging to production.

A slot swap promotes the application running in staging to the production environment. Azure manages the swap operation and applies its slot configuration rules.

The main benefit is that the release can be prepared and tested in a separate environment before it becomes the production version.

The Azure CLI command used for a staging-to-production swap is:

```bash
az webapp deployment slot swap \
  --resource-group rg-kora-slots \
  --name YOUR_APP_NAME \
  --slot staging \
  --target-slot production
```

`YOUR_APP_NAME` should be replaced with the actual App Service name.

### 7. Validate the release after the swap

A deployment should not be considered successful simply because the swap command completes.

The application should also be checked after the release.

Useful validation steps include:

- Open the production application URL.
- Send an HTTP request to confirm that the application responds.
- Confirm that the expected application version is running.
- Check that important application settings are correct.
- Review application logs for errors if a problem is suspected.

For a basic HTTP response check, I used:

```bash
curl -i https://YOUR_APP_NAME.azurewebsites.net
```

This is a manual smoke test. It confirms that the endpoint responds, but it does not replace comprehensive application testing or monitoring.

## Rollback Strategy

Rollback is the process of restoring a previously working application version when a new release causes problems.

Deployment slots make rollback easier because the previous version can remain available in the other slot after a swap.

In this lab, I practised rollback by performing the reverse slot swap.

The reverse operation was:

```bash
az webapp deployment slot swap \
  --resource-group rg-kora-slots \
  --name YOUR_APP_NAME \
  --slot staging \
  --target-slot production
```

After reversing the swap, the production endpoint can be checked again to confirm that the expected version has been restored.

A rollback should always be followed by validation. Teams should also consider database changes, external services, and configuration changes before relying on a slot swap as a complete recovery strategy.

## Canary Traffic Routing

Canary deployment is a release strategy in which a small portion of production traffic is directed to a new application version before the new version receives all traffic.

This allows teams to observe how a new release behaves while limiting the initial exposure to potential problems.

In this project, I configured Azure App Service traffic routing to send approximately 10% of production traffic to the staging slot.

The Azure CLI configuration command was:

```bash
az webapp traffic-routing set \
  --resource-group rg-kora-slots \
  --name YOUR_APP_NAME \
  --distribution staging=10
```

I then tested the application using 30 HTTP requests.

### Observed test results

| Application version | Requests observed | Percentage observed |
|---|---:|---:|
| Version 1 | 27 | 90% |
| Version 2 | 3 | 10% |
| **Total** | **30** | **100%** |

The result was consistent with the configured 10% staging traffic target in this small test sample.

The observed distribution is not a guarantee of an exact percentage for every group of requests. Actual traffic distribution can vary.

After the test, I cleared the traffic-routing configuration and verified that the routing rule had been removed.

## Automation and Further Improvements

The lab operations were carried out using Azure CLI commands. These operations could be organised into a Bash or PowerShell script to make a future release process more repeatable.

A production-ready release script could include:

1. Deploy the candidate application version to staging.
2. Check the staging endpoint.
3. Run application tests.
4. Request approval before production promotion.
5. Execute the slot swap.
6. Check the production endpoint after the swap.
7. Report success or initiate a rollback procedure if validation fails.

For a more advanced implementation, the process could be integrated into a CI/CD pipeline using GitHub Actions or Azure Pipelines.

Automated health checks, application monitoring, and release approval gates would provide additional safeguards. These are proposed improvements rather than features implemented in this lab.

## Challenges and Lessons Learned

This lab helped me understand several important release-management concepts:

- A staging environment allows a new application version to be tested before production release.
- Deployment slots provide a practical way to promote an application version without manually replacing the production deployment.
- Slot-specific application settings help preserve environment-specific configuration during swaps.
- A rollback strategy is important because a release can introduce unexpected problems.
- Canary traffic routing provides a way to expose a small proportion of users to a new version before a full release.
- Post-deployment validation is necessary to confirm that an application is responding as expected.
- Azure CLI makes it possible to manage and repeat cloud deployment operations from the command line.

One important lesson was that a successful deployment command does not automatically prove that an application is functioning correctly. The application must still be tested after deployment.

## Resource Cleanup

After completing the learning exercise, I initiated deletion of the Azure Resource Group to avoid leaving unnecessary cloud resources running.

I subsequently checked the resource group and confirmed that it no longer existed.

This reinforced the importance of cloud resource management and cost awareness when working with Azure.

## Project Evidence

Screenshots documenting the implementation are available in the [screenshots](screenshots/) folder.

The evidence covers resource creation, application deployment, staging configuration, version testing, slot swapping, rollback, canary traffic routing, and resource cleanup.

## Key Learning Outcomes

By completing this lab, I gained practical experience with:

- Creating and managing Azure App Service resources.
- Deploying a Node.js application to Azure.
- Creating and configuring deployment slots.
- Managing slot-specific application settings.
- Testing application versions before production release.
- Performing blue-green deployment using a slot swap.
- Understanding and practising rollback.
- Configuring and testing canary traffic routing.
- Validating application responses with `curl`.
- Managing Azure resources and cleaning up after a lab.

## Project Documentation

See [PROJECT.md](PROJECT.md) for the project implementation summary and additional command documentation.

## Author

**Samuel Eze Anayo**

[GitHub](https://github.com/samueleze1) | [LinkedIn](https://www.linkedin.com/in/samuelcloud)