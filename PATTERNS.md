# Patterns

Ways we build UI from the tilesAndButtons parts. Read this list before you build a control. Find the closest match, then open its file. Each file has the markup, the CSS, what it is made of, where it is used, and when to extract it.

A pattern is markup plus a little CSS on parts we already have. We write the pattern first. When it shows up in a second place, it becomes a component.

- [Product card on tb-card slots](patterns/product-card-on-tb-card-slots.md): for a tile with a picture, a name, a price and an action.
- [Segmented button](patterns/segmented-button.md): for a short pick of one value, like a size.
- [Tone on tb-button](patterns/tone-on-tb-button.md): for a primary action, filled with a tone color.
- [Page-level space override](patterns/page-level-space-override.md): for a page that wants more or less room in its cards than the default.
- [Text centered on a pill](patterns/text-centered-on-a-pill.md): for a name and a caption that must sit centered next to a pill.
- [Pill nav of links](patterns/pill-nav-of-links.md): for links to other pages, like the next and previous slide.
- [Menu button](patterns/menu-button.md): for a button that opens a list of links or controls.
- [Toast with one action](patterns/toast-with-action.md): for a short note that offers one follow-up button, like Undo or New build.
- [Pill filter row](patterns/pill-filter-row.md): for a row of links that filter a list by page, like projects and tags, with the current one selected.

## Adding a pattern

Every UI pattern built in any project or deck is added in the same PR: one file in `patterns/`, and one line here with a link and a short description of when to use it. Keep the line short. This list is what agents read first.
