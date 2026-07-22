# IBD Toolkit

Free, offline, no-account tools for people living with Crohn's disease and
inflammatory bowel disease. Fully client-side: no backend, no accounts, no
AI-generated content, and nothing typed into a tool is ever transmitted
anywhere. The site does run anonymous, cookie-free page-view analytics
(GoatCounter) to see which tools get used; that's the only network call
outside of loading the page itself.

## Running it

This is a Vite and TypeScript application. Do not open `index.html` directly
in a browser, whether by double-clicking it or opening it via `file://`.
It will load as a blank page, because the browser cannot resolve the
TypeScript module or the absolute asset paths without a server.

Instead:

```bash
npm install
npm run dev
```

Then open the URL it prints, typically http://localhost:5173.

To build and check the production version:

```bash
npm run build
npm run preview
```

`npm run preview` serves the built `dist/` folder correctly. Opening
`dist/index.html` directly has the same `file://` problem described above.

## Structure

- `src/tools/`: one folder per tool, each exporting a `render(container)` function.
- `src/tools.ts`: registry of tools shown in the navigation and home page.
- `src/router.ts` and `src/shell.ts`: the hash-based router and shared page shell.
- `src/data/*.json`: legal reference data for the restroom access and step therapy
  tools. Every entry has a `sourceUrl` (the statute itself, or a Justia mirror of it)
  and a `lastVerified` date. Do not add a state entry without personally reading the
  cited source. States not yet researched are deliberately left out rather than
  guessed at. Both datasets use a `hasLaw` flag: `true` entries carry a full citation
  and requirements, `false` entries are states personally confirmed to have no such
  statute (distinct from simply not yet researched). The restroom access data also
  has a `mandatory` flag on `hasLaw: true` entries, because at least one state's
  statute (Ohio) is worded as a voluntary encouragement rather than a requirement,
  and the tool's printable card wording changes accordingly.
- Build order and tool specifications: see the project specification document.

## Legal data coverage

- Restroom Access Act: 50 of 51 jurisdictions verified. 22 were confirmed to have a
  law (20 states with mandatory statutes, Ohio whose statute only "encourages"
  compliance and carries no penalty, and D.C.'s Medical Necessity Restroom Access
  Act of 2022); 28 states were confirmed to have no such law, sourced against the
  American Restroom Association's and restroomaccessact.org's state trackers rather
  than a primary statute (there being nothing to cite for an absence). D.C. was
  initially miscategorized as having no law because those two state-focused
  trackers don't cover D.C. at all (it isn't a state): an independent D.C.-specific
  search caught the real, current law. A Missouri "match" from an earlier pass
  turned out to be an unreliable search-engine synthesis citing a statute section
  that doesn't actually exist; a follow-up bill (2024's HB 1674, introduced
  specifically to create this right) confirmed the original "no law" conclusion was
  correct. That episode is why every positive ("has law") entry in this file is now
  checked against an actual primary-source page, not just a search summary, before
  being added. Arkansas is the one unresolved gap: multiple sources agree it has a
  law, but repeated attempts (13+ searches) could not pin down its exact statutory
  citation, so nothing was added rather than guessed.
- Step Therapy: all 50 states plus D.C. verified. 40 jurisdictions were confirmed to
  have a step therapy override statute (each with its own citation, response
  deadlines, and exception criteria); 11 (AL, AK, HI, ID, MI, MT, NH, SC, RI, DC,
  and UT for general private insurance) were confirmed to have no such statute, or
  only a narrow one that doesn't function as a general override right (for example,
  Montana's applies only to opioid use disorder treatment, and D.C.'s only to
  behavioral health parity). A few entries (Tennessee, North Carolina, North Dakota,
  South Dakota) are flagged in their `notes` field as less firmly sourced than the
  rest, where the official state code site could not be reached directly, a
  secondary source had to be used, or the exact clinical exception criteria could
  not be confirmed.

Extending coverage means repeating the research process documented in
`src/data/`: search for the state's statute, fetch the actual text (prefer the
state's own `.gov` site; Justia is an acceptable verified mirror when the
official site blocks automated fetches), and only then add an entry.
