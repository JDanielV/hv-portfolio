# Professional Bilingual Redesign — Design Spec

Date: 2026-07-25
Source material: `HectorVillaverdeDotCom-Jun2026 (1).docx` (client content brief), new logo (`src/assets/images/logo.jpg`), reference i18n implementation at `../terranova/client` (Terranova Sales — Hector's related business, same 20-year bio).

## 1. Goal

Repurpose hv-portfolio from a casual personal photo-portfolio site into a professional bilingual (English/Spanish) portfolio for Hector Villaverde's sales & business development work, matching the new logo's visual identity.

## 2. Content changes

### 2.1 Nav

New sticky nav bar (does not exist today):
- Logo mark (left)
- Anchor links: **Work** (`#work`) / **Contact** (`#contact`)
- Language toggle: **EN / ES**

Nav labels (translation keys `navWork`, `navContact`):

| key | en | es |
|---|---|---|
| navWork | Work | Trabajo |
| navContact | Contact | Contacto |

### 2.2 Hero / bio section

Heading stays, unchanged in position:
- en: "Welcome to my portfolio."
- es: "Bienvenido a mi portafolio."

The entire old casual paragraph **and** the old "Thank you for stopping by!" sign-off are deleted (the doc's "Delete:" block quotes both as one unit). Replaced with:

**English:**
> With more than 20 years performing as manufacturers' representative, sales consultant and broker, I work with manufacturers from Canada and Mexico. My experience spans retail, foodservice, wholesale, and manufacturing sectors, where I have successfully represented products, managed key accounts, and facilitated cross-border business development.
>
> I work with manufacturers seeking:
> - Sales representation and territory development
> - New customers and account management
> - Market entry strategies for Canada and Mexico
> - Distribution channel development
> - Product sourcing
> - Commercial consulting
>
> I work with a limited number of business development projects.
>
> My approach is simple: understand the market, build relationships, create opportunities, and deliver results.
>
> If your company could use support with sales development, market expansion, I'd be happy to have a conversation.

**Spanish:**
> Con más de 20 años desempeñándome como representante de fabricantes, consultor en ventas y bróker, trabajo con fabricantes de Canadá y México. Mi experiencia va desde autoservicios, foodservice, mayoreo, y sector manufacturero, en donde exitosamente he representado líneas de productos, manejado cuentas clave y facilitado desarrollo de nuevos negocios internacionales.
>
> Trabajo con fabricantes que están buscando:
> - Representación de ventas en un nuevo territorio
> - Nuevos clientes y manejo de cuenta
> - Estrategias de entrada al mercado de Canadá y México
> - Desarrollo de canales de distribución
> - Proveeduría de productos
> - Consultoría comercial
>
> Trabajo con un número limitado de proyectos de desarrollo de negocios.
>
> Mi enfoque es simple: entender el mercado, construir relaciones, crear oportunidades y entregar resultados.
>
> Si a tu empresa le vendría bien apoyo con el desarrollo de ventas o la expansión de mercado, me encantaría platicar.

Note: source doc had "Mexico" without the accent in one Spanish bullet ("...Canadá y Mexico"); corrected to "México" for orthographic consistency with the rest of the copy.

The closing sentence ("If your company could use support..." / "Si a tu empresa le vendría bien...") is wrapped in a link that scrolls to the Contact section (approved in review — not in the source doc, but a natural conversion point for a lead-gen page).

### 2.3 Work section

Kept, header unchanged ("My work" / heading may stay as-is — doc doesn't ask to change the section title, only the intro paragraph). Intro paragraph replaced:

- en: "This album is a recollection of some of the products and industries I have experience in. Click on a photo to enlarge and expand the gallery."
- es: "Este álbum es un recuento de algunos de los productos e industrias en los que tengo experiencia. Haz clic en una foto para agrandarla y expandir la galería."

Gallery images and their (English-only) captions are unchanged — doc says "leave as-is." No Spanish captions were provided for the 46 work photos, so captions stay English-only in both language modes. This is a deliberate scope decision, not an oversight.

### 2.4 About section

Deleted entirely: component, the 4 personal-interest photos, hero image, and all copy ("I collect basketballs...", etc.).

### 2.5 Contact section (new)

Replaces the old inline contact block in the hero. Standalone section styled consistently with Work (h2 title + rule):

| field | value |
|---|---|
| Header | "Contact" / "Contacto" |
| Email | `villaverdepeiro@gmail.com` (changed from `hectorvillaverde@shaw.ca`) |
| Location | "Vancouver BC, Canada" (unchanged, not translated — proper place name) |
| LinkedIn | Same URL as today: `https://www.linkedin.com/in/hector-villaverde-9a24019/` |

### 2.6 Resume

Removed entirely: `src/assets/files/resume.pdf` deleted, no download link anywhere (already absent from the UI per current code; this just removes the leftover asset and the old text mention).

## 3. Visual design system

### 3.1 Typography

Logo uses a geometric sans-serif (circular O, open C, monoline strokes — Futura/Century Gothic family; neither is a free web font). Site-wide replacement: **Montserrat**, loaded via Google Fonts, full weight range (300–800) for heading/nav/body hierarchy. Replaces "Patrick Hand SC" everywhere — nav, headings, body copy, contact info. Old font file and `@font-face` rule are deleted.

### 3.2 Color palette

Neutral base + one accent (approved direction):
- Text: near-black `#1A1A1A`
- Background: white / off-white `#FAFAFA`
- Secondary text: mid-gray `#6B6B6B`
- Accent: deep navy `#1B2A47` — used for links, nav active/hover state, and section rules

The current orange (`#EF9457`) / blue (`#6184D8`) rotated hand-drawn-style underlines under section titles are replaced with a simple thin navy rule (no rotation).

### 3.3 Logo

Use `src/assets/images/logo.jpg` as-is (approved — has a baked-in white background, fine since the site background is white/off-white).

## 4. Site structure & layout

- **Sticky top nav**, full viewport width (today's `.landing` is a centered 60rem column with no true nav — this is a structural change): small logo left, "Work"/"Contact" anchor links + EN/ES toggle right. Wraps/shrinks at mobile widths; no hamburger menu needed for 2 links.
- Below the nav, content remains in a centered, max-width column (consistent with today's layout).
- Section order top to bottom: **Hero/bio → Work → Contact**. (About is removed, so Work becomes the second section and Contact becomes a real anchored section instead of being buried inline in the hero.)
- PhotoViewer click-to-enlarge modal is kept unchanged for the Work gallery.

## 5. Bilingual (i18n) architecture

Mirrors the stack and approach used in the Terranova reference project (`../terranova/client`):

- Dependencies added: `react-i18next`, `i18next`, `i18next-http-backend`, `i18next-browser-languagedetector`.
- Translation files: `public/locales/en/translation.json`, `public/locales/es/translation.json`, loaded at runtime via `i18next-http-backend`.
- Key shape: flat `{"key": "value"}` pairs. (Terranova uses a nested `{"key": {"1": "value"}}` shape that appears to be a legacy/versioning artifact with no current purpose — not replicated here; flat keys are the standard i18next convention and functionally equivalent.)
- Language detection order: `localStorage` → `navigator` (browser language), `fallbackLng: "en"`.
- Nav's EN/ES toggle calls `i18n.changeLanguage()`; the detector plugin persists the choice to `localStorage` automatically.
- On language change, also update `document.documentElement.lang` and `document.title` (accessibility/SEO — not present in the Terranova reference, small addition here).
- The 6-item "services needed" bullet list is stored as a single translation key (`servicesNeeds`) holding a JSON array of strings, read with `t("servicesNeeds", { returnObjects: true })`, and rendered as a real `<ul><li>` list (not plain text with bullet characters).

## 6. File-level change map

**New:**
- `src/i18n.ts`
- `public/locales/en/translation.json`
- `public/locales/es/translation.json`
- `src/components/Nav.tsx`
- `src/components/Contact.tsx`

**Removed:**
- `src/components/About.tsx`
- `src/assets/images/about-me/` (all 5 files)
- `src/assets/fonts/PatrickHandSC-Regular.ttf`
- `src/assets/files/resume.pdf`
- `src/assets/logo.svg` (replaced by `logo.jpg` usage)
- `aboutImgs` export from `src/components/images.tsx`

**Modified:**
- `src/components/Landing.tsx` — restructured (nav extracted out, hero text driven by `t()`, contact block removed in favor of new Contact section)
- `src/components/Work.tsx` — intro text via `t()`
- `src/components/images.tsx` — drop `aboutImgs`
- `src/index.tsx` — wrap app in `Suspense` + import `./i18n` (matches Terranova's `index.js` pattern)
- `src/styles/main.scss` and all `src/styles/partials/*.scss` — new fonts, colors, nav styles, section/contact layout
- `public/index.html` — title, meta description, Google Fonts `<link>`

## 7. Verification plan

- `npm start`, manually verify:
  - Both languages render correctly, including the bullet list and Spanish accented characters
  - Language choice persists across reload (localStorage)
  - Nav sticky behavior + anchor-link scrolling to Work/Contact
  - CTA sentence link scrolls to Contact
  - Gallery + PhotoViewer still work unchanged
  - Responsive behavior at tablet/mobile breakpoints (existing `_breakpoints.scss` mixins)
- `npm run build` succeeds with no errors/warnings introduced by the change
