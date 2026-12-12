# Course search and Google Analytics

## Production sites

Each site has its own Google Analytics 4 property and HTTPS web stream in the existing **Default Account for Firebase** account. Open a report from the second column. The site links point to the public sitemaps.

| Site | Google Analytics | Measurement ID |
| --- | --- | --- |
| [courses.bitshield.dev](https://courses.bitshield.dev/sitemap.xml) | [Course Catalog](https://analytics.google.com/analytics/web/#/a358058571p569361130/reports/intelligenthome) | `G-GCETJNLB50` |
| [c-intro.courses.bitshield.dev](https://c-intro.courses.bitshield.dev/sitemap.xml) | [C Programming](https://analytics.google.com/analytics/web/#/a358058571p569316732/reports/intelligenthome) | `G-63T1KS3SC0` |
| [c-inotify.courses.bitshield.dev](https://c-inotify.courses.bitshield.dev/sitemap.xml) | [Linux inotify in C](https://analytics.google.com/analytics/web/#/a358058571p569361275/reports/intelligenthome) | `G-HMC1NNZQQZ` |
| [rust-intro.courses.bitshield.dev](https://rust-intro.courses.bitshield.dev/sitemap.xml) | [Rust Programming](https://analytics.google.com/analytics/web/#/a358058571p569370894/reports/intelligenthome) | `G-RFSC0FKY1K` |
| [gherkin-intro.courses.bitshield.dev](https://gherkin-intro.courses.bitshield.dev/sitemap.xml) | [Gherkin and BDD](https://analytics.google.com/analytics/web/#/a358058571p569357885/reports/intelligenthome) | `G-41WF0HL7EL` |
| [lean-intro.courses.bitshield.dev](https://lean-intro.courses.bitshield.dev/sitemap.xml) | [Lean 4](https://analytics.google.com/analytics/web/#/a358058571p569380047/reports/intelligenthome) | `G-MD9QC73JFY` |
| [lean-intro-algebra.courses.bitshield.dev](https://lean-intro-algebra.courses.bitshield.dev/sitemap.xml) | [Algebra with Lean](https://analytics.google.com/analytics/web/#/a358058571p569350605/reports/intelligenthome) | `G-1V9CEM9LG5` |
| [agile-better-stories.courses.bitshield.dev](https://agile-better-stories.courses.bitshield.dev/sitemap.xml) | [Story Atlas](https://analytics.google.com/analytics/web/#/a358058571p569386895/reports/intelligenthome) | `G-T5TVMR8V5F` |
| [agile-user-mapping-stories.courses.bitshield.dev](https://agile-user-mapping-stories.courses.bitshield.dev/sitemap.xml) | [User Story Mapping](https://analytics.google.com/analytics/web/#/a358058571p569293795/reports/intelligenthome) | `G-4QX4001P4T` |

The properties use UK reporting time, GBP, Jobs & Education and the small business category. Reports focus on traffic and engagement. Enhanced measurement is off. To check search traffic, open the traffic acquisition report and look for Organic Search. Use the landing page report to see which lessons bring learners in. Realtime shows recent test visits before the standard reports populate.

## Page views and privacy

[The hostname map](../shared/analytics.json) selects the measurement ID at build time. [The shared script](../shared/analytics.js) runs only on the matching HTTPS origin. Local files, previews and workers.dev copies never load the Google tag.

Visitors can allow or decline Google Analytics cookies. The choice is stored for 180 days in the `bitshield_course_analytics` cookie on courses.bitshield.dev, shared by the catalog and courses. **Analytics settings** at the bottom of each page reopens the choice. Declining stops collection and removes the course analytics cookies. Saved progress and exercises work with either choice.

With permission, the sites send one page view per page or lesson change. The shared course engine updates the URL and page metadata without a reload. The Google tag receives the canonical page URL and page title, plus the previous lesson URL or referring origin. Query strings, fragments, exercise answers, code and notebook contents are excluded. Opening a quiz or a dialog does not count as visiting another page. Google signals and ad personalisation are disabled.

## Maintaining the pages

- Shared engine courses use the `seo` fields in each `course.json` for their title, description, heading and introduction. The first lesson is at the course root. Subsequent lessons use `/learn/<lesson-id>/`. Keep published IDs stable. Existing fragment bookmarks still open the right lesson and activity.
- [The page builder](../tools/course-pages.mjs) reads the lesson scripts in order, publishes static reading material and links, and writes the sitemap. [The interactive app](../engine/core/app.js) adds editors, diagrams and assessments. The source index file still opens directly from disk.
- The Astro sites generate their own pages. Import [Analytics.astro](../shared/Analytics.astro) once in each public layout. Keep the 404 page out of the sitemap and analytics. The catalog lists live courses in [courses.ts](../catalog/src/data/courses.ts).
- For a new property, add its verified hostname and measurement ID to the map. Rebuild and deploy each affected site when changing shared code.

From the repository root, build all nine sites and run the checks.

```sh
npm run build
for site in catalog courses/agile-better-stories courses/agile-user-story-mapping; do
  (cd "$site" && npm run check && npm run build) || exit 1
done
node tools/check-sites.mjs
```

After deploying, run `node tools/check-sites.mjs --live`. This compares the public sitemaps with the local builds and checks every listed page, plus robots.txt, health and missing routes. In a fresh browser session, confirm there is no Google request until you opt in, then check for a single page view with the right measurement ID and URL. Change lessons and then withdraw consent to test both paths.
