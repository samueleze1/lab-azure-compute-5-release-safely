# Kora Menu sample application

This folder contains the minimal Node.js HTTP application used in the Azure App Service deployment-slots exercise.

- `v1/` contains the initial application version deployed to production.
- `v2/` contains the updated application version deployed to staging before the slot swap and used in the canary exercise.

Both versions return their version label and the `SLOT_NAME` environment setting. The lab configured `SLOT_NAME` as a deployment-slot setting so the slot identity stayed with the slot during swaps.

## Run locally

From either the `v1` or `v2` folder:

```bash
npm start
```

The application listens on the `PORT` environment variable when supplied, or port 8080 otherwise. If `SLOT_NAME` is not set, the response reports `unset`.

This is a deliberately minimal release-demonstration application, not a production menu service. Lab validation used manual HTTP smoke tests against the Azure production and staging hostnames.
