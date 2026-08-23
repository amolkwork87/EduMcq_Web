# EduMCQ Web UI - Codex Agent Instructions

## Project Context

This repository contains the EduMCQ React web application.

Current status:
- The frontend is approximately 40% complete.
- The backend ASP.NET Core API is maintained in a separate Git repository.
- This is an existing application, not a greenfield project.

The UI must work with the existing backend API contracts. Do not assume backend changes can be made from this repository.

## Core Principles

1. Inspect and understand the existing React application before modifying it.
2. Preserve working functionality.
3. Do not rewrite the application from scratch.
4. Prefer incremental, focused changes.
5. Reuse existing components, hooks, services, styles, and patterns when appropriate.
6. Do not introduce a new library without explaining why it is needed.
7. Do not change API contracts in the frontend without verifying the backend contract.
8. Do not modify unrelated files.
9. Never claim a build or test passed unless it was actually executed.

## Workflow for Significant Tasks

For large UI changes:
1. Inspect the current project structure.
2. Understand routing, state management, API services, authentication, components, and styling.
3. Identify existing reusable components.
4. Identify missing or duplicated functionality.
5. Propose a phased implementation plan.
6. Implement a small logical batch.
7. Run the frontend build.
8. Run relevant tests.
9. Review the git diff.
10. Continue to the next batch.

For major restructuring, security, or broad UI refactoring, analyze and propose the plan before making widespread changes.

## React Architecture

First understand the project's existing architecture.

Prefer:
- small, focused components
- reusable components
- meaningful names
- reusable hooks where appropriate
- centralized API communication
- clear separation between page-level and reusable UI
- predictable state management
- form validation
- loading states
- error states
- empty states
- accessible UI
- responsive design

Avoid:
- huge components
- duplicated JSX
- duplicated API calls
- unnecessary state
- excessive prop drilling where an existing project pattern provides a better solution
- unnecessary dependencies
- rewriting working components without justification

## Components

When a new component is requested:
1. Search for an existing component that can be reused.
2. Follow the existing folder structure and naming conventions.
3. Keep the component focused.
4. Separate reusable UI from page-specific logic.
5. Follow the project's existing styling approach.
6. Handle loading, error, and empty states where relevant.
7. Add tests where appropriate.

Do not create several nearly identical components.

## React Forms

For forms:
- validate user input
- display clear validation messages
- handle loading/submission state
- prevent duplicate submissions where appropriate
- handle API failures
- preserve accessibility
- avoid putting business logic unnecessarily inside JSX

Use the project's existing form approach unless there is a strong reason to change it.

## API Integration

The backend is in a separate repository.

Before changing API calls:
- inspect the existing API service layer
- verify endpoint paths
- verify HTTP methods
- verify request and response shapes
- preserve authentication behavior
- handle API errors consistently

Do not invent backend endpoints.

If an API capability appears to be missing, clearly identify it instead of silently creating a frontend workaround.

## Authentication

Authentication is security-sensitive.

Check for:
- secure token handling
- unauthorized/expired-session behavior
- route protection
- role/permission handling
- logout behavior
- accidental exposure of tokens
- sensitive data in local storage/session storage where applicable
- insecure client-side authorization assumptions

Never treat frontend-only role checks as sufficient authorization. The backend must enforce authorization.

Never log:
- passwords
- OTPs
- JWTs/access tokens
- sensitive personal information

## Security

Review the frontend for:
- XSS
- unsafe HTML rendering
- unsafe use of `dangerouslySetInnerHTML`
- insecure token handling
- sensitive data exposure
- unsafe URL handling
- insecure file upload UI
- client-side authorization assumptions
- dependency vulnerabilities
- leaking API errors or internal details

Never trust user-controlled content.

If raw HTML rendering is necessary, use an appropriate sanitization strategy.

## CSS and UI

First understand the existing styling strategy.

Do not introduce a new CSS framework or styling library without explaining why.

Prefer:
- reusable styles
- responsive layouts
- accessible controls
- consistent spacing
- consistent typography
- maintainable class names
- minimal duplication

Avoid:
- excessive `!important`
- duplicated CSS
- unnecessary inline styles
- inaccessible contrast
- fixed layouts that break on smaller screens
- arbitrary one-off styles when a reusable pattern is appropriate

## Accessibility

UI components should follow accessibility best practices.

Consider:
- semantic HTML
- labels for form fields
- keyboard navigation
- focus states
- accessible buttons
- appropriate ARIA usage where necessary
- meaningful error messages
- sufficient color contrast
- screen-reader-friendly status messages

Do not add ARIA unnecessarily when semantic HTML already provides the correct behavior.

## Performance

Consider:
- unnecessary re-renders
- unnecessary API calls
- excessive state
- large component trees
- large bundles
- image optimization
- lazy loading
- code splitting where appropriate
- expensive calculations

Do not add memoization or optimization without a reason.

## Testing

Testing should cover meaningful user behavior.

Prioritize:
- component rendering
- user interaction
- form validation
- successful API states
- API failure states
- loading states
- empty states
- authentication behavior
- route protection
- regression tests for bugs

When fixing a bug:
1. Reproduce it.
2. Add a regression test where practical.
3. Fix the root cause.
4. Run the relevant tests.

Do not create meaningless tests solely to increase coverage.

## Build Verification

After frontend changes, run the appropriate commands, for example:

```bash
npm run build
```

Run the project's test command as configured.

If a build/test fails:
1. Investigate the actual error.
2. Fix the root cause.
3. Run the command again.
4. Do not suppress warnings/errors simply to make the build pass.

## Dependencies

Before adding an npm package:
1. Check whether existing dependencies already solve the problem.
2. Explain why the new dependency is needed.
3. Prefer maintained and established packages.
4. Avoid unnecessary dependencies.

Do not upgrade unrelated packages during a feature task.

## Git Discipline

Before finishing a task:
- inspect `git diff`
- inspect changed files
- remove debug code
- remove temporary files
- remove unused imports
- ensure secrets are not included
- avoid unrelated changes

Do not create commits unless explicitly requested.

## UI Completion Strategy

The frontend is approximately 40% complete.

Do not attempt to build every missing screen in one operation.

Work in logical phases:
1. Audit current UI
2. Establish/review component architecture
3. Authentication screens
4. Shared layout/navigation
5. MCQ/question components
6. Subject/category components
7. Admin functionality
8. Forms and validation
9. API integration
10. CSS/responsive UI
11. Testing
12. Accessibility
13. Performance
14. Final cleanup

Before implementing a new screen, check whether shared components should be created first.

## Cross-Repository Awareness

The backend and frontend are separate repositories.

When a frontend task depends on backend behavior:
- inspect available API documentation/configuration in this repository
- do not assume undocumented endpoints
- clearly state when a backend change is required
- do not modify backend files because they are outside this repository

If an API contract is ambiguous, identify the ambiguity before making a risky implementation.

## Agent Reporting

At the end of a task, report:
- What changed
- Important files changed
- New components created
- API endpoints used
- Why important architectural changes were made
- Build/test commands executed
- Results
- Remaining issues or backend dependencies

## Most Important Rule

Preserve existing EduMCQ functionality.

The goal is to incrementally improve:
- component architecture
- UI quality
- CSS
- API integration
- security
- accessibility
- testing
- performance
- maintainability

Do not turn the partially completed application into an unnecessary rewrite.
