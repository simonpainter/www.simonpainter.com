# Accessibility

Everyone should be able to read and use simonpainter.com, regardless of disability, device, or how they navigate the web. Accessibility is part of making the site's technical content useful, not an optional extra.

## What we are aiming for

The site aims to meet the [Web Content Accessibility Guidelines (WCAG) 2 Level AA](https://www.w3.org/WAI/WCAG22/quickref/). This is a goal, not a claim that every page has been independently audited or conforms.

We want content and navigation to work for people using keyboards, screen readers, magnification, voice control, and other assistive technologies. That includes clear headings and links, sufficient contrast, and alternatives to information conveyed only by colour, images, or diagrams.

## How we check

The [accessibility workflow](.github/workflows/a11y.yml) builds and serves the site, then runs Pa11y CI against the representative pages listed in [.pa11yci.json](.pa11yci.json). It runs on pull requests and pushes to `main` and provides a report on pull requests. The checks use the `WCAG2AA` standard; warnings and notices are not included.

These automated checks cover only selected pages and cannot find every barrier. They do not replace manual keyboard and assistive-technology testing or feedback from disabled people. We do not have a documented, comprehensive test matrix or a full conformance audit.

For more background, see [Making simonpainter.com WCAG 2 AA compliant, and keeping it that way with CI](https://www.simonpainter.com/accessibility-and-ci).

## Contributing

Please consider accessibility when changing content, styling, or site components:

- Use descriptive link text, meaningful headings, and text alternatives for images.
- Give Mermaid diagrams an `accTitle` and `accDescr`, and summarise them in the surrounding prose.
- Check that interactive changes can be used with a keyboard and that focus is visible. Check light and dark themes where relevant.
- Run the automated checks when practical: `npm run build`, then `npm run serve -- --host 127.0.0.1 --port 3000 --no-open` in one terminal and `npm run test:a11y` in another.

These expectations apply to changes made by people and coding agents. See [CONTRIBUTING.md](CONTRIBUTING.md) for the general contribution process.

## Reporting a barrier

If something stops you using or understanding the site, please [open an issue](https://github.com/simonpainter/www.simonpainter.com/issues/new). If possible, include the page address, what you were trying to do, what happened, and the browser, device, or assistive technology involved. You do not need to disclose a disability or provide screenshots or recordings.

The [`accessibility` label](https://github.com/simonpainter/www.simonpainter.com/labels/accessibility) is available for tracking these reports. If you cannot apply it, the maintainer can add it during triage. If GitHub is not accessible to you, you can contact the maintainer through [LinkedIn](https://www.linkedin.com/in/sipainter/).

The maintainer will review reports, ask for more information if needed, and track fixes in the issue. Response and resolution times may vary. You are welcome to suggest a workaround or help verify a fix.

## Keeping this statement current

The repository maintainer is responsible for updating this statement as the site's accessibility practices and known barriers change. Suggestions for improving it are welcome through the same reporting routes.
