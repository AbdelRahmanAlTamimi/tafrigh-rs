# SiteHeader

The top bar: brand on one side, the language switch on the other, a hairline below.

The consumer provides `name` (set in `brand`), `logoSrc` (optional square mark), `languageLabel` (the other language's own name, "العربية" or "English"), `onLanguage`, `homeLabel` and `href`. Extra controls go in `actions`. Tafrigh has no logo of its own: leave `logoSrc` out and the name stands alone in type. The second row above shows the sister site's mark as a stand-in only.

- Do: show the other language's name in that language.
- Don't: draw a mark for Tafrigh; ask for one.
