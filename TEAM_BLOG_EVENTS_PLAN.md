# Team, Blog, and Events

## 1. Reconcile the Team roster

- Compare the current roster with the original seed, recovered WordPress records, and documented corrections. Identify duplicate people separately from legitimate multiple roles.
- Preserve verified names, roles, bios, and headshots. Do not guess at an ambiguous match or silently remove a person. Document any roster decision that needs Fortune's confirmation.
- Keep one public Team directory and make it easy to find from the site navigation. Use the existing Admin → Team editor as the source of truth, with a reversible visibility field.
- The current roster includes 12 recovered WordPress profiles alongside the original entries. Recovery is evidence of historical involvement, not current membership. Leave existing visibility unchanged until Fortune confirms which profiles should be hidden.

## 2. Separate editorial posts from events

- Give the Blog its own landing page for News, Calls, and Blog posts, with clear categories and shareable filters.
- Give Events its own landing page with upcoming events first and past events available separately. A closed registration should not make an upcoming published event disappear.
- Preserve existing article, event detail, and completion links. Route legacy event filters to the new Events page, and update navigation, sitemap, and internal links.

## 3. Make content editable in admin

- Reuse Admin → Team for roster, roles, groups, bios, headshots, and ordering.
- Use the existing editorial workflow for Blog posts; add category selection and keep drafts private. Default existing articles to News unless a category is known.
- Keep event publishing and registration in Admin → Events. Keep website layout controls out of scope.

## Acceptance checks

- A visitor can find Team, Blog, and Events independently on desktop and mobile.
- The Team directory does not show known duplicate cards; any uncertain roster match is documented.
- Published posts appear only in their relevant Blog filters; drafts stay private.
- Upcoming published events stay visible when registration is closed. Legacy event links still work.
- Check type safety, relevant tests, and public/admin flows where environment access permits. Report separately what was tested locally and what still needs a database migration or production verification.

## Release order

Apply the additive Team visibility and News category migrations before deploying the app. Then check the public hubs and sign in as an editor to verify that Team visibility and Blog publishing changes appear on the public site. Do not use real roster entries or send subscriber notifications for a smoke test.

Check the existing FAQ's event link after deployment. The seed points to `/events`, but an already-stored FAQ may still link to `/news` and need a content edit.
