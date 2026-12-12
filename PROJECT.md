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

## Commands Executed

The following commands were used during the Azure deployment slots exercise. The application name was stored in the `APP` variable in Git Bash.

### 1. Set the application variable

```bash
APP=kora-menu-23925
LOC=swedencentral
```

### 2. Create the Azure Web App

```bash
az webapp create -g rg-kora-slots -n $APP -p plan-kora-slots --runtime NODE:22-lts
```

### 3. Configure production and staging settings

```bash
az webapp config appsettings set -g rg-kora-slots -n $APP --slot-settings SLOT_NAME=production

az webapp config appsettings set -g rg-kora-slots -n $APP --slot staging --slot-settings SLOT_NAME=staging
```

### 4. Create the staging deployment slot

```bash
az webapp deployment slot create -g rg-kora-slots -n $APP --slot staging --configuration-source $APP
```

### 5. Deploy application versions

Deploy Version 1 to production:

```bash
az webapp deploy -g rg-kora-slots -n $APP --src-path ~/v1.zip --type zip
```

Deploy Version 2 to staging:

```bash
az webapp deploy -g rg-kora-slots -n $APP --slot staging --src-path ~/v2.zip --type zip
```

### 6. Test production and staging

```bash
curl -s https://$APP.azurewebsites.net

curl -s https://$APP-staging.azurewebsites.net
```

### 7. Perform a deployment slot swap

```bash
az webapp deployment slot swap -g rg-kora-slots -n "$APP" --slot staging --target-slot production
```

### 8. Verify slot-specific settings

```bash
az webapp config appsettings list -g rg-kora-slots -n "$APP" --query "[?name=='SLOT_NAME'].{Name:name,Value:value,SlotSetting:slotSetting}" -o table

az webapp config appsettings list -g rg-kora-slots -n "$APP" --slot staging --query "[?name=='SLOT_NAME'].{Name:name,Value:value,SlotSetting:slotSetting}" -o table
```

### 9. Practise rollback

```bash
az webapp deployment slot swap -g rg-kora-slots -n "$APP" --slot staging --target-slot production
```

### 10. Configure and test canary traffic

Route 10% of production traffic to staging:

```bash
az webapp traffic-routing set -g rg-kora-slots -n "$APP" -d staging=10
```

Send 30 requests and count the responses:

```bash
for i in $(seq 1 30); do curl -s https://$APP.azurewebsites.net; done | sort | uniq -c
```

Clear the traffic-routing configuration:

```bash
az webapp traffic-routing clear -g rg-kora-slots -n "$APP"
```

Verify that no routing rules remain:

```bash
az webapp traffic-routing show -g rg-kora-slots -n "$APP" -o json
```

### 11. Clean up Azure resources

```bash
az group delete -n rg-kora-slots --yes --no-wait
```

The deletion command was issued asynchronously. The resource group's final deletion status should be verified separately.
