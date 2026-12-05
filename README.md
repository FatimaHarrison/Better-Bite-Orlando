# Better Bite Orlando

## About the Project

Better Bite Orlando is a web application developed for Valencia College's CEN 4910C Software Development Capstone course.

The application helps Orlando-area residents discover healthier food options, find nearby food resources, explore recipes, and manage their dietary preferences.

## Features

The application includes:

- User registration, login, logout, and password recovery
- User profiles, dietary preferences, and account password management
- Saved favorites for recipes, restaurants, and grocery locations
- Recipe searches with category, dietary, cooking time, and keyword filters, nutritional information, serving counts when available, and pagination
- Restaurant searches
- Grocery store searches
- Farmers' market searches
- Food pantry searches
- Location-based searches using ZIP codes and distance filtering
- Responsive website navigation and layouts
- Contact Us form and branded transactional emails for registration, password recovery, and contact acknowledgements
- FAQ, User Guide, nutrition resources, Privacy Policy, and Terms and Conditions

## Technology Stack

### Frontend

- HTML5
- CSS3
- Bootstrap
- JavaScript

### Backend

- Node.js
- Express.js
- Prisma ORM
- MySQL

### External APIs and Services

- **Geoapify:** Geocoding, restaurants, grocery stores, and marketplaces
- **Spoonacular:** Recipes and nutritional information
- **Feeding America:** Food pantry resources
- **SMTP2GO:** Transactional email delivery

### Infrastructure

- DigitalOcean Ubuntu server
- Nginx reverse proxy
- Let's Encrypt HTTPS certificates
- systemd for backend services
- GitHub for version control
- Independent development, testing, and production environments
- Environment-specific CORS and secure authentication configuration

## Repository Structure

```text
Better-Bite-Orlando/
├── backend/     # Express API, controllers, routes, Prisma, and schema
├── frontend/    # HTML, CSS, JavaScript, images, icons, and components
├── .vscode/     # Shared editor settings
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── package.json # Repository-wide development tools
├── package-lock.json
└── README.md
```

## Deployment Environments

| Environment    | Frontend                           | Backend                                |
| -------------- | ---------------------------------- | -------------------------------------- |
| Development    | https://dev.betterbiteorlando.com  | https://api-dev.betterbiteorlando.com  |
| Testing (Beta) | https://test.betterbiteorlando.com | https://api-test.betterbiteorlando.com |
| Production     | https://betterbiteorlando.com      | https://api.betterbiteorlando.com      |

Each environment uses an independent MySQL database, backend service, and environment-specific configuration.

The testing environment preserves the submitted beta version for academic evaluation. The production environment contains the final, validated web application.

Environment-specific credentials and API keys are maintained outside Git.

## Project Status

**Version:** 1.0.0  
**Status:** Completed and deployed to production  
**Production Release Date:** December 4, 2026

Better Bite Orlando is a completed capstone web application integrating a responsive frontend, backend API, relational database, and external food and nutrition data sources.

All planned web application features, beta revisions, and final quality improvements have been integrated into `main`. Comprehensive development regression testing and production smoke testing have been completed successfully.

The production application is available at https://betterbiteorlando.com.

## Final Quality Assurance and Release Validation

| Validation                              | Result         |
| --------------------------------------- | -------------- |
| Backend unit tests                      | 21/21 passed   |
| JavaScript syntax checks                | 49/49 passed   |
| Static asset reference checks           | 351/351 passed |
| Development HTTP smoke tests            | 7/7 passed     |
| Development functional regression tests | 53/53 passed   |
| Development CORS validation             | 4/4 passed     |
| Production CORS preflight validation    | 5/5 passed     |
| Production HTTP smoke tests             | 11/11 passed   |
| Production functional smoke tests       | 28/28 passed   |
| Prettier formatting compliance          | Passed         |

Final testing covered authentication, account management, password recovery, grocery and restaurant discovery, recipe searches, favorites, transactional emails, responsive layouts, navigation, and production environment isolation.

No outstanding functional defects were identified during final validation.

### Known Limitations

Dependency security auditing identified transitive dependency vulnerabilities. Remediation was deferred due to the limited academic deployment lifespan and the potential regression risks associated with dependency upgrades. These dependencies should be reviewed and remediated before any extended production use.

## Development Tools and Quality Checks

The root npm package provides repository-wide formatting tools and is separate from the backend application dependencies. Use the Node.js version supported by `backend/package.json` for backend development.

Install the pinned formatting dependency from the repository root:

```bash
npm ci
```

Apply the shared Prettier configuration or check formatting without modifying files:

```bash
npm run format
npm run format:check
```

The project uses Prettier 3.10.2 with a 120-character print width, two-space indentation, and shared VS Code settings. Generated files, minified third-party files, database schemas and migrations, dependency lock files, and binary assets are excluded from automatic formatting. Install the Prettier VS Code extension to use the shared format-on-save settings.

Run the backend unit tests from the repository root:

```bash
node --test backend/tests/*.test.js backend/tests/*.test.mjs
```

For local frontend testing, serve the frontend directory from the repository root and open `http://localhost:8080/pages/index.html`:

```bash
python3 -m http.server 8080 --directory frontend
```

Use the appropriate API configuration for your environment. Never copy production credentials into local configuration or commit secrets to Git.

---

# GitHub Workflow Rules

These conventions are intended to keep the repository stable and make collaboration easier.

## 1. Start Every Coding Session by Updating Your Local Repository

Before making changes, make sure you are working with the most recent code.

```bash
git switch main
git pull --ff-only origin main
```

Then switch to your working branch or create a new one:

```bash
git switch -c feature/short-description
```

If your branch already exists, update it with the latest changes from `main` before continuing.

## 2. Do Not Work Directly on `main`

Create a separate branch for each feature, fix, or task.

Suggested branch naming:

```text
feature/search-page
feature/budget-filter
fix/mobile-navigation
qa/test-search
docs/update-readme
```

Keep branches focused on one logical task whenever possible.

## 3. Do Not Commit Broken Code

Before committing:

- Make sure the application starts successfully.
- Test the feature or file you changed.
- Check for obvious console or server errors.
- Make sure your change does not break existing functionality.
- Remove temporary debugging code unless it is intentionally needed.

If a feature is incomplete, keep it on your branch until it is in a stable state.

## 4. Pull Before You Push

Before pushing changes, make sure your branch is current with the repository so conflicts are discovered before a pull request is created.

```bash
git pull
```

Resolve any merge conflicts carefully and retest after resolving them.

## 5. Make Small, Focused Commits

Avoid combining unrelated work into one large commit.

Good:

```text
Add budget filter dropdown
Fix restaurant card spacing on mobile
Add validation for missing nutrition data
Update QA test matrix
```

Avoid vague commit messages such as:

```text
changes
stuff
update
fixed things
```

## 6. Use Clear Commit Messages

A commit message should briefly explain what changed.

Suggested format:

```text
Add <feature>
Fix <problem>
Update <document/component>
Remove <obsolete item>
Refactor <component>
```

Examples:

```text
Add initial Express restaurant endpoint
Fix mobile navigation overflow
Update database ER diagram
Add Better Bite project logos
```

## 7. Do Not Commit Secrets or Private Credentials

Never commit:

- API keys
- Passwords
- Database credentials
- Access tokens
- Private certificates
- `.env` files containing secrets

Use environment variables for sensitive configuration.

If a secret is accidentally committed, notify the project managers immediately. Deleting the file in a later commit does not remove the secret from Git history.

## 8. Do Not Commit Generated or Unnecessary Files

Keep files such as the following out of Git unless the team specifically needs them:

```text
node_modules/
.env
.DS_Store
temporary files
local logs
IDE-specific files
```

Use `.gitignore` to keep these files out of the repository.

## 9. Test Before Creating a Pull Request

Before requesting that your work be merged:

- Pull the latest project changes.
- Resolve merge conflicts.
- Run the application.
- Test the feature you changed.
- Check related features for regressions.
- Review your own changed files.
- Run `npm run format:check` and the relevant automated tests.
- Remove unused or commented-out test code.

## 10. Use Pull Requests for Changes to `main`

When your branch is ready:

1. Push the branch to GitHub.
2. Create a pull request into `main`.
3. Describe what changed.
4. Mention any known limitations.
5. Include screenshots when the change affects the interface.
6. Link related GitHub Issues when applicable.
7. Wait for review or approval before merging when the team workflow requires it.

## 11. Do Not Force-Push to `main`

Avoid commands such as:

```bash
git push --force
```

on the shared `main` branch.

Force-pushing can overwrite teammates' work.

## 12. Use GitHub Issues for Bugs

When a bug is found, create a GitHub Issue with enough information for another team member to reproduce it.

Include:

- Short descriptive title
- Feature or requirement affected
- Environment/build tested
- Steps to reproduce
- Expected result
- Actual result
- Screenshot or error message when useful
- Assignee, if known

After a developer fixes the issue, QA should retest it before the issue is closed.

## 13. Communicate Changes That Affect Other Team Members

Post in Discord when your change:

- Changes API request or response formats
- Alters database tables or fields
- Changes shared configuration
- Adds a new dependency
- Changes setup or run instructions
- Affects another team's work
- Requires teammates to pull or reinstall packages

Do not assume everyone will notice a GitHub commit immediately.

## 14. Keep Documentation Current

When a technical decision changes, update the related documentation along with the code when possible.

Examples include:

- README
- API documentation
- Database diagrams
- Test plans
- Deployment instructions
- Configuration notes

## 15. When in Doubt, Protect `main`

The shared `main` branch should represent the most stable version of the project.

If you are unsure whether your work is ready, leave it on your branch and ask the team before merging.

---

## Basic Git Workflow Example

```bash
# Start with the latest main branch
git switch main
git pull --ff-only origin main

# Create a branch for your task
git switch -c feature/example-feature

# Make and test your changes

# Review changed files
git status

# Stage and commit
git add .
git commit -m "Add example feature"

# Push your branch
git push -u origin feature/example-feature
```

Then create a pull request on GitHub.

---

## Project Documentation

The team maintains project planning, research, QA documentation, and supporting documents in the team's shared documentation area. GitHub is used for source code, technical changes, issues, and version history.
