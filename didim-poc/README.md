# Didim final PoC: public, read-only extract

Source: `디딤_최종발표자료.html` (final presentation source), SHA-256 `ba518cb48b0d55a9a0c6a929e267b189ad947800fed25deeb7ffb7383a58594a`.

- `views.js` contains rendered DOM from the original transaction-battery My Widget, distribution, relationship and sales/purchase views, plus 300 original detail trend dialogs. These are the source UI's actual generated HTML, not recreated mock screens. The source's synthetic amounts and classifications are retained; company names replaced with numbered aliases; company/person identifiers, locations, registration/phone/account values, original handler code, and unrelated source modules are excluded.
- `original-css.css` contains the original rendered styles (including original source license notices) and embedded typography; the unrelated slide-deck layer and remote font import are excluded.
- `original-graph.js` contains the original relationship renderer's named source functions bt19Draw, bt19Fit, bt19Zoom, bt19Shape and bt19Col and visualization constants. The local graph contains sanitized node/edge fields and original simulated layout coordinates. The public wrapper binds hover, zoom/pan, industry focus, and partner detail inspection. No live ERP, banking, messaging or lending operations are present.
- `public-preview.js` / CSS: small standalone read-only UI binding, responsive preview adaptations and sanitization boundary. The actual portfolio includes it inline using an iframe with script-only sandbox and no same-origin grant. The Content Security Policy blocks network connections, remote assets, forms and navigation.

Smoke-tested in Chrome headless: 1280, 390, 320 px portfolio viewport (no top-level horizontal overflow); first My Widget shown without a toggle, click example counterparty to open detail, close, open original relationship graph, click a real rendered canvas partner point to open detail; 3/3 passed, no page JS errors, no external requests on the inspected preview. Financial action controls are not executable. Only the read-only experience is reproduced.

## Detail interaction expansion

The public preview preserves native detail controls rather than suppressing them. `detail-data/` is lazy-loaded in 20 chunks (15 counterparties per chunk); each counterparty uses its original rendered detail and five source-rendered trend panels, available invoice pages and source-rendered individual invoice dialogs. All invoice identification, company/representative/contact/account and address fields are sanitized; original financial figures are the simulated PoC values, not production records.

The original information edit, battery adjustment and memo secondary-dialog layouts are also extracted. The wrapper binds their controls to temporary in-memory state, including favorite, manual tag, automatic tag explanations, memo (including synthetic ontology links), reason-required battery adjustments and information fields. Graph pan/zoom, node click, search and node/edge filters are interactive. No state is written to localStorage or a server.

The original message/SMS, collateral-loan, and receivables-assignment controls remain visible, but the public preview implements local simulated forms, previews and confirmation steps instead of running the original integration routes. They never actually send a message, notify an organization, make a loan application, or change a real account. The user is explicitly told that these are simulations, and the original raw organization chart and real identifiers are not exposed.

Chrome QA (1280/390/320): original detail open, 5 trend controls, invoice list and pagination/document detail, favorite, manual/automatic tags, memo, adjustment, info edit, two message previews/simulations, two finance simulations, graph, graph node-type filtering and search; 24 checks at each width; zero page JS errors and no requests to external origins.
