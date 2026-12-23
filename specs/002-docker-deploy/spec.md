# Feature Specification: Docker deployment of the to-do app

**Feature Branch**: `002-docker-deploy`
**Created**: 2026-12-23
**Status**: Draft (not approved by a human; see GATES.md)
**Input**: User description: "Assume Docker based deployment. A small container that serves the two shipped files and nothing else."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Run the app as a hardened container (Priority: P1)

An operator builds one image and runs it on any Docker host. The container serves `index.html` and `todo.js` and nothing else, as a non-root user, with a read-only filesystem.

**Why this priority**: without it there is no deployment.

**Independent Test**: build the image, run it, request `/`, `/todo.js`, `/INTENT.md`, `/.git/config`.

**Acceptance Scenarios**:

1. **Given** the built image, **When** `/` and `/todo.js` are requested, **Then** both return 200.
2. **Given** the running container, **When** a source or spec file or `/.git/config` is requested, **Then** the answer is 404.
3. **Given** the image, **When** inspected, **Then** it contains no tests, specs, `.git` or tools.

### User Story 2 - Browser-side protections (Priority: P2)

A browser loading the page gets headers that block remote scripts and framing, so a bug in the app cannot pull in outside code.

**Independent Test**: read the response headers; compare the pinned script hash with `index.html`.

**Acceptance Scenarios**:

1. **Given** a response from the container, **When** headers are read, **Then** a Content-Security-Policy and `X-Content-Type-Options: nosniff` are present.
2. **Given** an edit to the inline script in `index.html`, **When** the static check runs, **Then** it fails until the pinned hash is updated.

### User Story 3 - Roll back in one command (Priority: P3)

If a release is bad, the operator redeploys the previous tag with one command.

**Independent Test**: read the compose file; run it with `TODO_TAG` set.

**Acceptance Scenarios**:

1. **Given** a previous image tag, **When** `TODO_TAG=<tag> docker compose up -d` runs, **Then** that tag is the one deployed.

### Edge Cases

- The inline script changes but the CSP hash does not: the browser would block the app, so the static check must catch it (FR-005).
- A new file is added to the build context: `.dockerignore` must keep it out of the image (FR-003).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Dockerfile base image MUST be pinned to a version tag, never `latest` and never untagged.
- **FR-002**: The container MUST run as a non-root user.
- **FR-003**: Only `index.html`, `todo.js` and `deploy/nginx.conf` MUST be copied into the image, and `.dockerignore` MUST exclude everything else by default.
- **FR-004**: The image MUST declare a HEALTHCHECK.
- **FR-005**: Responses MUST carry a Content-Security-Policy that pins the page's single inline script by hash (the hash MUST match the current `index.html`), blocks remote scripts and framing, and an `X-Content-Type-Options: nosniff` header.
- **FR-006**: The compose file MUST run the container with a read-only root filesystem, all capabilities dropped and no-new-privileges.
- **FR-007**: Against a real running container, `/` and `/todo.js` MUST return 200, `/INTENT.md` and `/.git/config` MUST return 404, the headers of FR-005 MUST be present, and the container MUST report healthy.
- **FR-008**: The compose file MUST take the image tag from `TODO_TAG`, so a previous tag can be redeployed with one command.

### Key Entities

- **Image**: nginx-unprivileged plus the two shipped files and one config.
- **Compose service**: the hardened run configuration.

## Success Criteria *(mandatory)*

- **SC-001**: `node deploy/check-deploy.js` passes FR-001 to FR-006 and FR-008 with only Node installed.
- **SC-002**: `deploy/smoke.sh` passes FR-007 on a host with Docker.

## Assumptions

- TLS is terminated by a reverse proxy in front; orchestration, databases and app-code changes are out of scope.

## Operating Constraints *(evidence-first)*

- **Autonomy tier**: T1 (agent prepares files on a branch; a human builds, runs the smoke test and decides to deploy). No agent holds registry or host credentials.
- **Change budget**: only new files: `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `deploy/`. `todo.js`, `index.html` and spec 001 files are not touched.
- **Rollback**: `TODO_TAG=<previous> docker compose up -d`, or `git revert` the commit.
- **Out of scope**: orchestration, TLS, databases, any change to app code.

## Verification Plan *(evidence-first)*

| Requirement | How it is verified | Checked by |
| --- | --- | --- |
| FR-001 | static check of Dockerfile | `deploy/check-deploy.js` |
| FR-002 | static check (unprivileged base, no USER root) | `deploy/check-deploy.js` |
| FR-003 | static check of COPY lines and .dockerignore | `deploy/check-deploy.js` |
| FR-004 | static check | `deploy/check-deploy.js` |
| FR-005 | static check, hash recomputed from `index.html` | `deploy/check-deploy.js` |
| FR-006 | static check of compose | `deploy/check-deploy.js` |
| FR-007 | smoke run against a real container | `deploy/smoke.sh` (needs Docker) |
| FR-008 | static check of compose | `deploy/check-deploy.js` |

**Not verifiable automatically here**: FR-007 needs a Docker daemon, which the authoring sandbox does not have, so it has NOT been run. TLS, host hardening, image CVEs.
