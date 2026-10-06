---
name: Expo SDK React catalog
description: Workspace React and React DOM catalog alignment for Expo SDK upgrades.
---

Keep the workspace `react` and `react-dom` catalog entries aligned with the versions required by the active Expo SDK when upgrading the mobile app.

**Why:** The shared API client depends on TanStack React Query and is linked into the Expo app. If its workspace peer context resolves a different React version from the app, Expo Doctor reports duplicate React instances.

**How to apply:** During an Expo SDK upgrade, check the SDK's expected React/React DOM versions, update the workspace catalog with the app package, then refresh workspace links and rerun Expo Doctor.
