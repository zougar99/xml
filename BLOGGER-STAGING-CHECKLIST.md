# Blogger staging checklist — `werlist99 personl.xml`

Use this checklist for the `werlist99 personl.xml` template variant. Local checks cannot confirm that Blogger will compile the template or that the live blog has the expected pages and services configured.

**Documentation scope:** `README.md` names `werlist99-hub-template.xml` as its primary file. Its `GH_MAX_REPOS`/`BLOG_URL` setup snippet is not present in this variant; the five page routes below do match the variant's links. Whether those pages are actually published remains a Blogger-side check. This variant derives its root URLs from Blogger's canonical homepage URL rather than a `BLOG_URL` constant.

## Before upload

- [ ] Back up the production Blogger theme.
- [ ] Upload the template to a staging/test blog first.
- [ ] Confirm Blogger accepts and saves the template without compiler errors.

## Routes and page behavior

Check these routes in a signed-out/incognito window. The paths are documented in `README.md`; their existence on the live blog is not confirmed by this repository.

- [ ] `/p/projects.html`
- [ ] `/p/about.html`
- [ ] `/p/contact.html`
- [ ] `/p/privacy-policy.html`
- [ ] `/p/disclaimer.html`
- [ ] Homepage, one post, a label/archive page, a search-results page, and a missing/404 URL.
- [ ] Check each page on a narrow mobile viewport and a desktop viewport.
- [ ] Switch Arabic, English, and French UI labels, including the GitHub project search/filter/sort and error states. GitHub repository descriptions, post titles, and article bodies remain in their published language; the UI language toggle does not translate authored content.
- [ ] On the homepage, confirm server-rendered cards do not trigger a duplicate feed fetch; use Load more twice and check that batches continue after the displayed cards, the button unlocks after a successful response, and it hides at the end.
- [ ] On an intentionally empty post body, confirm the `/feeds/posts/default/{postId}` JSONP request is accepted by Blogger; if it fails, verify the bounded 20-entry recovery feed finds the post and update the URL if Blogger requires a different endpoint.

## Consent and external services

In a fresh browser profile, open DevTools → Network and check the initial page load:

- [ ] Before choosing Accept, confirm the template does not request `googletagmanager.com` or `googlesyndication.com`.
- [ ] Choose Reject, refresh, and confirm the preference remains rejected; reopen Cookie settings and change the choice.
- [ ] Choose Accept and confirm the configured GA4 and AdSense scripts load only then.
- [ ] Change an accepted preference to Reject and confirm the page reloads without loading those scripts again.
- [ ] Check Blogger comments and any Blogger-managed integrations separately; the custom banner gates GA4 and AdSense, but platform-injected requests may follow their own behavior and need separate privacy review.
- [ ] Confirm the banner's wording matches the live consent behavior and the published Privacy Policy.
- [ ] Confirm the GA4 measurement ID and AdSense publisher ID are the ones actually owned/configured for this blog. Local files cannot verify ownership or ad serving.

## SEO and sharing

Use `BLOGGER-ARTICLE-PLAYBOOK.md` when drafting new posts. For each post, set a distinct Blogger Search Description, put its primary topic label first, and add contextual links to genuinely related posts where useful.

- [ ] Inspect the rendered source for one title, one canonical URL, one robots directive, and the expected Open Graph/Twitter values per page.
- [ ] Confirm regular posts/pages are indexable, while search and error views use `noindex,follow`.
- [ ] Add a distinct Blogger Search Description to each important post and page; the template cannot create accurate per-article summaries from the local repository alone.
- [ ] Check the rendered `WebSite`, `BreadcrumbList`, and post `BlogPosting` data with Google's available structured-data tools; confirm the post has `mainEntityOfPage` and `publisher`, URLs use the live canonical domain, and there are no duplicate article entities.
- [ ] Submit the site's sitemap in Google Search Console and inspect a post, a static page, and the homepage after verification.
- [ ] Share a post in social preview/debug tools and confirm its title, description, canonical URL, and image.

## Performance and accessibility

- [ ] Run Lighthouse/PageSpeed on the homepage, a post, and the projects page at mobile and desktop sizes; record LCP, CLS, and INP before/after changes.
- [ ] Confirm the first visible post image loads eagerly and later thumbnails remain lazy-loaded.
- [ ] Switch all three UI languages and verify screen-reader names/tooltips change too; use only the keyboard to test skip link, navigation, search and reading-list dialogs, Escape to close, lightbox focus/close/return, and the SafeLink countdown.
- [ ] Check visible focus, RTL/LTR layout, zoomed text, and `prefers-reduced-motion`.
- [ ] Confirm no important content is hidden if JavaScript or the Blogger feed is unavailable.

## Deployment

- [ ] After staging checks pass, back up production again and upload the intended template variant.
- [ ] Recheck routes, consent requests, canonical domain, and one post on production.
