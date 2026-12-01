# Jibin T - Personal Portfolio

Public website: https://jibint.github.io/

The root contains a pre-rendered React portfolio for GitHub Pages, including responsive layouts, theme switching, project filters, images and resume. GitHub/profile repository links are hidden from the public website.

Source is in portfolio-platform/. Run npm ci and npm run build:pages there. Copy pages-dist/ output to the root, excluding .nojekyll; keep _config.yml so application source is excluded from Pages output. GitHub Pages publishes main/root through Jekyll.

Published CMS content and contact enquiries use the separately hosted backend. Only https://jibint.github.io is permitted by its public CORS policy. Owner admin remains protected on the backend. No repository URL is required for visitors to use or share the portfolio.
