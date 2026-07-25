# Professional Bilingual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repurpose hv-portfolio from a casual personal photo site into a professional bilingual (EN/ES) sales portfolio for Hector Villaverde, matching the new logo's visual identity.

**Architecture:** A React 18 + TypeScript CRA app. Content is driven by `react-i18next` reading flat-key JSON files under `public/locales/{en,es}/translation.json`, loaded at runtime via `i18next-http-backend` with `i18next-browser-languagedetector` for auto-detection (mirrors the Terranova reference project's stack). A new sticky `Nav` component (logo + Work/Contact anchor links + EN/ES toggle) sits above the existing `Landing` page, which is restructured into Hero → Work → new Contact section, with the old About section and resume feature removed entirely. Typography moves to Montserrat and the color system moves to a black/white/gray neutral palette with a single deep-navy accent.

**Tech Stack:** React 18, TypeScript, react-scripts 5 (CRA), SCSS, react-i18next, i18next, i18next-http-backend, i18next-browser-languagedetector, @testing-library/react, Jest (via react-scripts test).

## Global Constraints

- All EN/ES copy must match the design spec verbatim (see `docs/superpowers/specs/2026-07-25-professional-bilingual-redesign-design.md` section 2) — do not paraphrase.
- Contact email is `villaverdepeiro@gmail.com` (not the old `hectorvillaverde@shaw.ca`).
- LinkedIn URL stays `https://www.linkedin.com/in/hector-villaverde-9a24019/`, unchanged.
- Logo: use `src/assets/images/logo.jpg` as-is (no cropping/background removal).
- Typography: Montserrat, loaded via Google Fonts, used site-wide (nav, headings, body). No remaining reference to "Patrick Hand SC".
- Color palette: text `#1A1A1A`, background `#FAFAFA`, secondary text `#6B6B6B`, accent `#1B2A47`.
- No resume/CV feature anywhere in the app (asset, link, or copy).
- Work gallery images and their captions are unchanged and stay English-only in both language modes (per spec — no Spanish captions were provided for the 46 photos).
- i18n stack and shape: `react-i18next` + `i18next-http-backend` + `i18next-browser-languagedetector`; flat `{"key": "value"}` translation files (not Terranova's nested `{"key": {"1": "value"}}` shape); `fallbackLng: "en"`; detection order `localStorage` → `navigator`.
- Translation keys are read with `useTranslation()`'s `t()`; the 6-item bullet list is one key (`servicesNeeds`) read with `t("servicesNeeds", { returnObjects: true })`.

---

## Task 1: Remove the obsolete resume asset

**Files:**
- Delete: `src/assets/files/resume.pdf`

**Interfaces:**
- Consumes: nothing
- Produces: nothing (no other task depends on this file existing)

- [ ] **Step 1: Confirm nothing in `src` references the resume asset by path/import**

Run: `grep -rn "resume.pdf\|assets/files" src`
Expected: no matches (the download button and its import were already removed in a prior commit — this is just the leftover file).

Note: `grep -ri "resume" src` will still find one unrelated match at this point — the word "resume" inside the old hero paragraph in `src/components/Landing.tsx` ("...my contact details and resume."). That whole paragraph is out of scope here; it's deleted wholesale in Task 6 when the hero copy is replaced. Task 8's final verification re-checks that the word is gone everywhere once Task 6 has run.

- [ ] **Step 2: Delete the file**

Delete `src/assets/files/resume.pdf`. If `src/assets/files/` is now empty, delete the empty directory too.

- [ ] **Step 3: Verify the build still succeeds**

Run: `npm run build`
Expected: build completes with no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove unused resume.pdf asset"
```

---

## Task 2: i18n foundation — translation files, i18next config, test utilities

**Files:**
- Create: `public/locales/en/translation.json`
- Create: `public/locales/es/translation.json`
- Create: `src/i18n.ts`
- Create: `src/test-utils/i18nTestInstance.ts`
- Create: `src/test-utils/renderWithI18n.tsx`
- Create: `src/i18n.parity.test.ts`
- Modify: `src/index.tsx`

**Interfaces:**
- Consumes: nothing (foundation task)
- Produces:
  - Translation keys (consumed by every component task below): `navWork`, `navContact`, `documentTitle`, `logoAlt`, `heroHeading`, `bioParagraph1`, `servicesIntro`, `servicesNeeds` (string array), `availability`, `approach`, `ctaPrefix`, `ctaLinkText`, `workTitle`, `workIntro`, `contactTitle`, `linkedinAlt`, `closeButtonAlt`
  - `renderWithI18n(ui: React.ReactElement, lng?: 'en' | 'es'): RenderResult` from `src/test-utils/renderWithI18n.tsx` — used by every component test in this plan
  - Default `i18n` export from `src/i18n.ts`, imported for side effects by `src/index.tsx`

- [ ] **Step 1: Install dependencies**

Run: `npm install i18next react-i18next i18next-http-backend i18next-browser-languagedetector`
Expected: `package.json` and `package-lock.json` updated, install succeeds with no peer-dependency errors.

- [ ] **Step 2: Write the failing translation-parity test**

Create `src/i18n.parity.test.ts`:

```ts
import fs from 'fs';
import path from 'path';

const readTranslations = (locale: string) =>
    JSON.parse(
        fs.readFileSync(
            path.join(__dirname, `../public/locales/${locale}/translation.json`),
            'utf-8'
        )
    );

describe('translation files', () => {
    test('en and es expose the exact same set of keys', () => {
        const en = readTranslations('en');
        const es = readTranslations('es');

        expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
    });

    test('no translation value or array item is empty', () => {
        ['en', 'es'].forEach((locale) => {
            const dict = readTranslations(locale);

            Object.values(dict).forEach((value) => {
                if (Array.isArray(value)) {
                    expect(value.length).toBeGreaterThan(0);
                    value.forEach((item) => expect(item).not.toBe(''));
                } else {
                    expect(value).not.toBe('');
                }
            });
        });
    });
});
```

- [ ] **Step 2b: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=i18n.parity`
Expected: FAIL — `ENOENT: no such file or directory` (translation.json files don't exist yet).

- [ ] **Step 3: Create the English translation file**

Create `public/locales/en/translation.json`:

```json
{
    "navWork": "Work",
    "navContact": "Contact",
    "documentTitle": "Hector Villaverde - Sales & Business Development",
    "logoAlt": "Hector Villaverde - Sales, Business Development",
    "heroHeading": "Welcome to my portfolio.",
    "bioParagraph1": "With more than 20 years performing as manufacturers' representative, sales consultant and broker, I work with manufacturers from Canada and Mexico. My experience spans retail, foodservice, wholesale, and manufacturing sectors, where I have successfully represented products, managed key accounts, and facilitated cross-border business development.",
    "servicesIntro": "I work with manufacturers seeking:",
    "servicesNeeds": [
        "Sales representation and territory development",
        "New customers and account management",
        "Market entry strategies for Canada and Mexico",
        "Distribution channel development",
        "Product sourcing",
        "Commercial consulting"
    ],
    "availability": "I work with a limited number of business development projects.",
    "approach": "My approach is simple: understand the market, build relationships, create opportunities, and deliver results.",
    "ctaPrefix": "If your company could use support with sales development, market expansion, I'd be happy to ",
    "ctaLinkText": "have a conversation.",
    "workTitle": "My work",
    "workIntro": "This album is a recollection of some of the products and industries I have experience in. Click on a photo to enlarge and expand the gallery.",
    "contactTitle": "Contact",
    "linkedinAlt": "Hector Villaverde's LinkedIn profile",
    "closeButtonAlt": "Close"
}
```

- [ ] **Step 4: Create the Spanish translation file**

Create `public/locales/es/translation.json`:

```json
{
    "navWork": "Trabajo",
    "navContact": "Contacto",
    "documentTitle": "Hector Villaverde - Ventas y Desarrollo de Negocios",
    "logoAlt": "Hector Villaverde - Ventas, Desarrollo de Negocios",
    "heroHeading": "Bienvenido a mi portafolio.",
    "bioParagraph1": "Con más de 20 años desempeñándome como representante de fabricantes, consultor en ventas y bróker, trabajo con fabricantes de Canadá y México. Mi experiencia va desde autoservicios, foodservice, mayoreo, y sector manufacturero, en donde exitosamente he representado líneas de productos, manejado cuentas clave y facilitado desarrollo de nuevos negocios internacionales.",
    "servicesIntro": "Trabajo con fabricantes que están buscando:",
    "servicesNeeds": [
        "Representación de ventas en un nuevo territorio",
        "Nuevos clientes y manejo de cuenta",
        "Estrategias de entrada al mercado de Canadá y México",
        "Desarrollo de canales de distribución",
        "Proveeduría de productos",
        "Consultoría comercial"
    ],
    "availability": "Trabajo con un número limitado de proyectos de desarrollo de negocios.",
    "approach": "Mi enfoque es simple: entender el mercado, construir relaciones, crear oportunidades y entregar resultados.",
    "ctaPrefix": "Si a tu empresa le vendría bien apoyo con el desarrollo de ventas o la expansión de mercado, me encantaría ",
    "ctaLinkText": "platicar.",
    "workTitle": "Mi trabajo",
    "workIntro": "Este álbum es un recuento de algunos de los productos e industrias en los que tengo experiencia. Haz clic en una foto para agrandarla y expandir la galería.",
    "contactTitle": "Contacto",
    "linkedinAlt": "Perfil de LinkedIn de Hector Villaverde",
    "closeButtonAlt": "Cerrar"
}
```

- [ ] **Step 5: Run the parity test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=i18n.parity`
Expected: PASS (2 tests).

- [ ] **Step 6: Create the runtime i18next config**

Create `src/i18n.ts`:

```ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

const supportedLanguages = ["en", "es"];

i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: "en",
        supportedLngs: supportedLanguages,
        detection: {
            order: ["localStorage", "navigator"],
            caches: ["localStorage"],
        },
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;
```

This is not unit-tested directly (it performs a real network fetch via `i18next-http-backend`, which would make Jest tests network-dependent and flaky). It's covered instead by the manual verification in Task 8, and indirectly by every component test using the synchronous test instance built below.

- [ ] **Step 7: Create the synchronous test i18n instance**

Create `src/test-utils/i18nTestInstance.ts`:

```ts
import fs from 'fs';
import path from 'path';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const en = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../public/locales/en/translation.json'), 'utf-8')
);
const es = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../public/locales/es/translation.json'), 'utf-8')
);

const testI18n = i18n.createInstance();

testI18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        es: { translation: es },
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
        escapeValue: false,
    },
});

export default testI18n;
```

This reads the real translation JSON files from disk via Node's `fs` (not a webpack/browser import), so component tests exercise the actual shipped copy with no network dependency and no risk of drifting from a hand-maintained mock.

- [ ] **Step 8: Create the render helper**

Create `src/test-utils/renderWithI18n.tsx`:

```tsx
import React from 'react';
import { render, RenderResult } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import testI18n from './i18nTestInstance';

export function renderWithI18n(ui: React.ReactElement, lng: 'en' | 'es' = 'en'): RenderResult {
    testI18n.changeLanguage(lng);
    return render(<I18nextProvider i18n={testI18n}>{ui}</I18nextProvider>);
}
```

- [ ] **Step 9: Wire `i18n.ts` into the app entry point**

Modify `src/index.tsx` (currently at `src/index.tsx:1-19`) to import `./i18n` and wrap `<App />` in `Suspense`, matching the Terranova reference's `index.js` pattern:

```tsx
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import './i18n';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
);
root.render(
    <React.StrictMode>
        <Suspense fallback={<div>Loading...</div>}>
            <App />
        </Suspense>
    </React.StrictMode>
);

reportWebVitals();
```

- [ ] **Step 10: Run the full test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS. (The pre-existing `src/App.test.tsx` will still fail here — it asserts on stale "learn react" text that hasn't existed in this app for a while; it gets replaced in Task 4 when `App.tsx` is actually modified. Confirm this is the *only* failure.)

- [ ] **Step 11: Commit**

```bash
git add public/locales src/i18n.ts src/test-utils src/i18n.parity.test.ts src/index.tsx package.json package-lock.json
git commit -m "feat: add react-i18next foundation with EN/ES translation files"
```

---

## Task 3: Global visual system — Montserrat typography and neutral/navy color palette

**Files:**
- Create: `src/styles/partials/_colors.scss`
- Modify: `src/styles/partials/_fonts.scss`
- Modify: `src/styles/main.scss`
- Modify: `public/index.html`
- Delete: `src/assets/fonts/PatrickHandSC-Regular.ttf`
- Create: `src/publicHtml.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: SCSS variables `$font-family-base`, `$color-text`, `$color-text-secondary`, `$color-bg`, `$color-accent`, `$color-border` (consumed by every `.scss` partial modified in later tasks)

- [ ] **Step 1: Write the failing test for `public/index.html`**

Create `src/publicHtml.test.ts`:

```ts
import fs from 'fs';
import path from 'path';

test('public/index.html loads Montserrat and has the updated title', () => {
    const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');

    expect(html).toContain('fonts.googleapis.com');
    expect(html).toContain('Montserrat');
    expect(html).toContain('<title>Hector Villaverde - Sales &amp; Business Development</title>');
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=publicHtml`
Expected: FAIL (current title is "Hector Villaverde - Portfolio", no Google Fonts link present).

- [ ] **Step 3: Update `public/index.html`**

In `public/index.html`, replace the `<meta name="description">` tag (currently at line 8-11) with:

```html
    <meta
      name="description"
      content="Hector Villaverde - Sales representation and business development between Canada and Mexico."
    />
```

Add the Google Fonts links right before the `<title>` tag (currently at line 30):

```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <title>Hector Villaverde - Sales &amp; Business Development</title>
```

- [ ] **Step 4: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=publicHtml`
Expected: PASS.

- [ ] **Step 5: Create the color variables partial**

Create `src/styles/partials/_colors.scss`:

```scss
$color-text: #1A1A1A;
$color-text-secondary: #6B6B6B;
$color-bg: #FAFAFA;
$color-accent: #1B2A47;
$color-border: #E5E5E5;
```

- [ ] **Step 6: Replace the Patrick Hand SC font-face with a Montserrat variable**

Replace the full contents of `src/styles/partials/_fonts.scss` (currently):

```scss
@font-face {
    font-family: "Patrick Hand SC";
    src: url("../assets/fonts/PatrickHandSC-Regular.ttf");
}
```

with:

```scss
$font-family-base: 'Montserrat', 'Helvetica Neue', Arial, sans-serif;
```

- [ ] **Step 7: Delete the now-unused font file**

Delete `src/assets/fonts/PatrickHandSC-Regular.ttf`. If `src/assets/fonts/` is now empty, delete the empty directory too.

Known transitional state: `src/styles/partials/_landing.scss` (not touched by this task) still has `font-family: "Patrick Hand SC", sans-serif;` in two places. Since the font file is now deleted, that rule falls back to the browser's default sans-serif — not Montserrat — until Task 6 fully rewrites `_landing.scss` to use `$font-family-base`. This is expected and intentional (Task 6 is explicitly scoped to that rewrite); do not fix `_landing.scss` in this task.

- [ ] **Step 8: Update `main.scss`'s app layout for a stacked nav + content structure**

In `src/styles/main.scss`, change the `.app` rule (currently lines 16-19):

```scss
.app {
  display: flex;
  justify-content: center;
}
```

to:

```scss
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
}
```

(This lets the sticky nav added in Task 4 stack full-width above the centered content column, instead of sitting beside it in a row.)

- [ ] **Step 9: Run the full test suite and the build**

Run: `npm test -- --watchAll=false`
Expected: PASS except the still-pre-existing, still-unrelated `src/App.test.tsx` failure noted in Task 2.

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 10: Manual visual check**

Run: `npm start`. Confirm in the browser that:
- The page background is white/off-white and text renders in Montserrat (open devtools' computed styles on any text node and confirm `font-family` resolves to Montserrat, or simply confirm the geometric-sans look versus the old handwritten font).
- No 404s for the font file in the network tab (it's now loaded from Google Fonts, not a local file).

- [ ] **Step 11: Commit**

```bash
git add src/styles/partials/_colors.scss src/styles/partials/_fonts.scss src/styles/main.scss public/index.html src/publicHtml.test.ts
git rm src/assets/fonts/PatrickHandSC-Regular.ttf
git commit -m "feat: switch typography to Montserrat and adopt neutral/navy color palette"
```

---

## Task 4: Sticky Nav component with EN/ES toggle

**Files:**
- Create: `src/components/Nav.tsx`
- Create: `src/components/Nav.test.tsx`
- Create: `src/styles/partials/_nav.scss`
- Modify: `src/styles/main.scss`
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`
- Modify: `src/components/Landing.tsx:28-30` (remove the old inline header)
- Delete: `src/assets/logo.svg`

**Interfaces:**
- Consumes: `renderWithI18n` (Task 2), translation keys `navWork`, `navContact`, `logoAlt`, `documentTitle` (Task 2), `$color-*` variables (Task 3)
- Produces: `Nav` component (mounted by `App.tsx`, no props), anchor targets `#top` (on `.app`), `#work` and `#contact` (defined by later tasks — clicking these links is a no-op until Tasks 6/7 add the matching `id`s, which is expected at this point in the sequence)

- [ ] **Step 1: Write the failing Nav test**

Create `src/components/Nav.test.tsx`:

```tsx
import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Nav from './Nav';

test('renders English nav labels by default and switches to Spanish on toggle click', async () => {
    renderWithI18n(<Nav />);

    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));

    expect(await screen.findByRole('link', { name: 'Trabajo' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Contacto' })).toBeInTheDocument();
});

test('marks the active language button and updates it on click', async () => {
    renderWithI18n(<Nav />);

    expect(screen.getByRole('button', { name: 'EN' })).toHaveClass('nav__lang-btn_active');
    expect(screen.getByRole('button', { name: 'ES' })).not.toHaveClass('nav__lang-btn_active');

    fireEvent.click(screen.getByRole('button', { name: 'ES' }));

    expect(await screen.findByRole('button', { name: 'ES' })).toHaveClass('nav__lang-btn_active');
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=Nav`
Expected: FAIL (`Cannot find module './Nav'`).

- [ ] **Step 3: Implement the Nav component**

Create `src/components/Nav.tsx`:

```tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import Logo from '../assets/images/logo.jpg';

const Nav = () => {
    const { t, i18n } = useTranslation();

    const changeLanguage = (lng: 'en' | 'es') => {
        i18n.changeLanguage(lng);
    };

    return (
        <nav className="nav">
            <a href="#top" className="nav__logo-link">
                <img className="nav__logo" src={Logo} alt={t('logoAlt')} />
            </a>
            <div className="nav__links">
                <a href="#work" className="nav__link">{t('navWork')}</a>
                <a href="#contact" className="nav__link">{t('navContact')}</a>
            </div>
            <div className="nav__lang-toggle">
                <button
                    type="button"
                    className={`nav__lang-btn${i18n.language === 'en' ? ' nav__lang-btn_active' : ''}`}
                    onClick={() => changeLanguage('en')}
                >
                    EN
                </button>
                <button
                    type="button"
                    className={`nav__lang-btn${i18n.language === 'es' ? ' nav__lang-btn_active' : ''}`}
                    onClick={() => changeLanguage('es')}
                >
                    ES
                </button>
            </div>
        </nav>
    );
};

export default Nav;
```

- [ ] **Step 4: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=Nav`
Expected: PASS (2 tests).

- [ ] **Step 5: Style the nav**

Create `src/styles/partials/_nav.scss`:

```scss
@import './breakpoints';
@import './colors';
@import './fonts';

.nav {
    position: sticky;
    top: 0;
    z-index: 10;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: .75rem 2rem;
    background-color: $color-bg;
    border-bottom: 1px solid $color-border;
    font-family: $font-family-base;

    @include tablet {
        flex-wrap: wrap;
        justify-content: center;
        padding: .75rem 1rem;
    }

    @include mobile {
        flex-wrap: wrap;
        justify-content: center;
        padding: .75rem 1rem;
    }

    &__logo-link {
        display: flex;
        align-items: center;
        line-height: 0;
    }

    &__logo {
        height: 2.75rem;
        width: auto;

        @include mobile {
            height: 2.25rem;
        }
    }

    &__links {
        display: flex;
        gap: 1.5rem;
    }

    &__link {
        color: $color-text;
        text-decoration: none;
        font-weight: 500;
        font-size: 1rem;

        &:hover,
        &:focus-visible {
            color: $color-accent;
        }
    }

    &__lang-toggle {
        display: flex;
        gap: .4rem;
    }

    &__lang-btn {
        border: none;
        background: none;
        font-family: inherit;
        font-size: .875rem;
        font-weight: 600;
        color: $color-text-secondary;
        cursor: pointer;
        padding: .2rem .3rem;

        &:hover,
        &:focus-visible {
            color: $color-accent;
        }

        &_active {
            color: $color-accent;
            text-decoration: underline;
            text-underline-offset: .2rem;
        }
    }
}
```

Add the import to `src/styles/main.scss` (alongside the existing partial imports at the top of the file):

```scss
@import './partials/nav';
```

- [ ] **Step 6: Mount Nav in `App.tsx` and add the language side effects**

Replace the full contents of `src/App.tsx`:

```tsx
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Nav from './components/Nav';
import Landing from './components/Landing';
import "./styles/main.scss"

function App() {
    const { t, i18n } = useTranslation();

    useEffect(() => {
        document.documentElement.lang = i18n.language;
        document.title = t('documentTitle');
    }, [i18n.language, t]);

    return (
        <div className="app" id="top">
            <Nav />
            <Landing />
        </div>
    );
}

export default App;
```

- [ ] **Step 7: Replace the stale App test**

Replace the full contents of `src/App.test.tsx`:

```tsx
import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from './test-utils/renderWithI18n';
import App from './App';

test('renders the nav and hero heading', () => {
    renderWithI18n(<App />);

    expect(screen.getByRole('link', { name: 'Work' })).toBeInTheDocument();
    expect(screen.getByText('Welcome to my portfolio.')).toBeInTheDocument();
});
```

- [ ] **Step 8: Remove the old inline header and logo from Landing**

In `src/components/Landing.tsx`, remove the `HeaderLogo` import (line 6) and the `<header>` block (lines 28-30):

```tsx
            <header className='landing__header'>
                <img className="landing__header-logo" src={HeaderLogo} alt="logo with capital letters HV" />
            </header>

```

Nav now owns the logo, so this block and its import are deleted, not replaced.

- [ ] **Step 9: Delete the old SVG logo**

Delete `src/assets/logo.svg` — nothing imports it anymore.

- [ ] **Step 10: Run the full test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS with no failures (the stale App test failure from Task 2 is now resolved).

- [ ] **Step 11: Manual check**

Run: `npm start`. Confirm the new logo (JPG) renders in a sticky nav bar at the top, the EN/ES toggle switches the nav's own text, and there's no visible leftover header/old-logo above the hero text. Clicking "Work"/"Contact" is expected to do nothing yet (their target sections don't exist until Tasks 6-7).

- [ ] **Step 12: Commit**

```bash
git add src/components/Nav.tsx src/components/Nav.test.tsx src/styles/partials/_nav.scss src/styles/main.scss src/App.tsx src/App.test.tsx src/components/Landing.tsx
git rm src/assets/logo.svg
git commit -m "feat: add sticky nav with logo, anchor links, and EN/ES toggle"
```

---

## Task 5: Contact section component

**Files:**
- Create: `src/components/Contact.tsx`
- Create: `src/components/Contact.test.tsx`
- Create: `src/styles/partials/_contact.scss`
- Modify: `src/styles/main.scss`

**Interfaces:**
- Consumes: `renderWithI18n` (Task 2), translation keys `contactTitle`, `linkedinAlt` (Task 2), `$color-*` variables (Task 3)
- Produces: `Contact` component (no props), mounted into the page by `Landing.tsx` in Task 6

- [ ] **Step 1: Write the failing Contact test**

Create `src/components/Contact.test.tsx`:

```tsx
import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Contact from './Contact';

test('renders contact details with a mailto link and LinkedIn link', () => {
    renderWithI18n(<Contact />);

    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'villaverdepeiro@gmail.com' })).toHaveAttribute(
        'href',
        'mailto:villaverdepeiro@gmail.com'
    );
    expect(screen.getByText('Vancouver BC, Canada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /LinkedIn/i })).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/hector-villaverde-9a24019/'
    );
});

test('renders in Spanish when the language is es', async () => {
    renderWithI18n(<Contact />, 'es');

    expect(await screen.findByRole('heading', { name: 'Contacto' })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=Contact`
Expected: FAIL (`Cannot find module './Contact'`).

- [ ] **Step 3: Implement the Contact component**

Create `src/components/Contact.tsx`:

```tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import LinkedInLogo from '../assets/linkedin_blue.svg';

const Contact = () => {
    const { t } = useTranslation();

    return (
        <section className="section" id="contact">
            <h2 className="section__title">{t('contactTitle')}</h2>
            <div className="section__title-underline"></div>
            <div className="contact">
                <a className="contact__email" href="mailto:villaverdepeiro@gmail.com">villaverdepeiro@gmail.com</a>
                <span className="contact__location">Vancouver BC, Canada</span>
                <a
                    className="contact__linkedin"
                    href="https://www.linkedin.com/in/hector-villaverde-9a24019/"
                    target="_blank"
                    rel="noreferrer"
                >
                    <img className="contact__linkedin-icon" src={LinkedInLogo} alt={t('linkedinAlt')} />
                </a>
            </div>
        </section>
    );
};

export default Contact;
```

- [ ] **Step 4: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=Contact`
Expected: PASS (2 tests).

- [ ] **Step 5: Style the Contact section**

Create `src/styles/partials/_contact.scss`:

```scss
@import './colors';

.contact {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: .75rem;
    text-align: center;

    &__email {
        color: $color-accent;
        text-decoration: none;
        font-size: 1.125rem;
        font-weight: 500;

        &:hover,
        &:focus-visible {
            text-decoration: underline;
        }
    }

    &__location {
        color: $color-text-secondary;
    }

    &__linkedin {
        margin-top: .5rem;
        display: inline-flex;
    }

    &__linkedin-icon {
        height: 1.75rem;
        width: 1.75rem;
    }
}
```

Add the import to `src/styles/main.scss`:

```scss
@import './partials/contact';
```

- [ ] **Step 6: Run the full test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS, no new failures.

- [ ] **Step 7: Commit**

```bash
git add src/components/Contact.tsx src/components/Contact.test.tsx src/styles/partials/_contact.scss src/styles/main.scss
git commit -m "feat: add Contact section component"
```

---

## Task 6: Restructure Landing (translated hero content) and remove the About section

**Files:**
- Modify: `src/components/Landing.tsx` (full rewrite)
- Create: `src/components/Landing.test.tsx`
- Modify: `src/components/images.tsx:48-51,245-262` (drop `aboutImgs` and its imports)
- Delete: `src/components/About.tsx`
- Delete: `src/assets/images/about-me/` (`Personal-interests-1.jpg`, `Personal-interests-2.jpg`, `Personal-interests-3.jpg`, `Personal-interests-4.jpg`, `hero-about-me.png`)
- Modify: `src/styles/partials/_landing.scss` (full rewrite)
- Modify: `src/styles/partials/_section.scss` (full rewrite — drop About-only styles)
- Delete: `src/styles/partials/_utils.scss`
- Modify: `src/styles/main.scss` (drop the `utils` import)

**Interfaces:**
- Consumes: `renderWithI18n` (Task 2), translation keys `heroHeading`, `bioParagraph1`, `servicesIntro`, `servicesNeeds`, `availability`, `approach`, `ctaPrefix`, `ctaLinkText` (Task 2), `Contact` component (Task 5), `$color-*` variables (Task 3)
- Produces: `SectionProps` interface (unchanged shape: `{ handleImgClick: (img: GalleryImage) => void }`), still exported from `Landing.tsx` for `Work.tsx` (Task 7) to import; `id="work"` target expected on the section `Work.tsx` renders (added in Task 7 — until then, the Work anchor is a no-op, same as noted in Task 4)

- [ ] **Step 1: Write the failing Landing test**

Create `src/components/Landing.test.tsx`:

```tsx
import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Landing from './Landing';

test('renders the hero heading and bio paragraph', () => {
    renderWithI18n(<Landing />);

    expect(screen.getByRole('heading', { name: 'Welcome to my portfolio.' })).toBeInTheDocument();
    expect(
        screen.getByText(/With more than 20 years performing as manufacturers' representative/)
    ).toBeInTheDocument();
});

test('renders all six service needs as list items', () => {
    renderWithI18n(<Landing />);

    [
        'Sales representation and territory development',
        'New customers and account management',
        'Market entry strategies for Canada and Mexico',
        'Distribution channel development',
        'Product sourcing',
        'Commercial consulting',
    ].forEach((need) => {
        expect(screen.getByText(need)).toBeInTheDocument();
    });
});

test('the closing CTA links to the Contact section', () => {
    renderWithI18n(<Landing />);

    expect(screen.getByRole('link', { name: 'have a conversation.' })).toHaveAttribute('href', '#contact');
});

test('does not render the old About section content', () => {
    renderWithI18n(<Landing />);

    expect(screen.queryByText(/I collect basketballs/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'About me' })).not.toBeInTheDocument();
});

test('clicking a work gallery photo opens the photo viewer with its caption', () => {
    renderWithI18n(<Landing />);

    fireEvent.click(screen.getByAltText('Tradeshow'));

    expect(screen.getByText('Tradeshow')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=Landing`
Expected: FAIL — the "six service needs" and "CTA links to Contact" and "no About content" assertions fail against the current hardcoded English markup.

- [ ] **Step 3: Remove the About component's images from `images.tsx`**

In `src/components/images.tsx`, remove the four about-me image imports (currently lines 48-51):

```tsx
import aboutImg1 from "../assets/images/about-me/Personal-interests-1.jpg"
import aboutImg2 from "../assets/images/about-me/Personal-interests-2.jpg"
import aboutImg3 from "../assets/images/about-me/Personal-interests-3.jpg"
import aboutImg4 from "../assets/images/about-me/Personal-interests-4.jpg"
```

and remove the `aboutImgs` export (currently lines 245-262):

```tsx
export const aboutImgs: GalleryImage[] = [
    {
        img: aboutImg1,
        description: "I collect basketballs - and I will take any opportunity to use them."
    },
    {
        img: aboutImg2,
        description: "I love riding my BMX bike."
    },
    {
        img: aboutImg3,
        description: "Don't be surprised if you run into me at a baseball game!"
    },
    {
        img: aboutImg4,
        description: "Calvin and Hobbes is one of my favourite comics - a bedtime classic."
    }
]
```

`workImgs` and the `GalleryImage` interface stay unchanged.

- [ ] **Step 4: Delete the About component and its images**

Delete `src/components/About.tsx`.
Delete `src/assets/images/about-me/Personal-interests-1.jpg`, `Personal-interests-2.jpg`, `Personal-interests-3.jpg`, `Personal-interests-4.jpg`, and `hero-about-me.png`. Delete the now-empty `src/assets/images/about-me/` directory.

- [ ] **Step 5: Rewrite Landing.tsx**

Replace the full contents of `src/components/Landing.tsx`:

```tsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import "../styles/main.scss";
import Work from "./Work";
import Contact from "./Contact";
import PhotoViewer from './PhotoViewer';
import { GalleryImage } from './images';

export interface SectionProps {
    handleImgClick: (img: GalleryImage) => void;
}

const Landing = () => {
    const { t } = useTranslation();
    const [clickedImg, setClickedImg] = useState<GalleryImage | null>(null);

    const handleImgClick = (img: GalleryImage) => {
        setClickedImg(img);
    }

    const handleClosePhotoViewer = () => {
        setClickedImg(null);
    }

    const servicesNeeds = t('servicesNeeds', { returnObjects: true }) as string[];

    return (
        <section className='landing'>
            <main className='landing__main'>
                <h1 className='landing__main-heading'>{t('heroHeading')}</h1>
                <div className='landing__main-bio'>
                    <p>{t('bioParagraph1')}</p>
                    <p>{t('servicesIntro')}</p>
                    <ul className='landing__main-services-list'>
                        {servicesNeeds.map((need, i) => (
                            <li key={i}>{need}</li>
                        ))}
                    </ul>
                    <p>{t('availability')}</p>
                    <p>{t('approach')}</p>
                    <p>
                        {t('ctaPrefix')}
                        <a className='landing__main-cta-link' href="#contact">{t('ctaLinkText')}</a>
                    </p>
                </div>
                <Work handleImgClick={handleImgClick} />
                <Contact />
            </main>
            {clickedImg &&
                <PhotoViewer
                    img={clickedImg}
                    handleClosePhotoViewer={handleClosePhotoViewer}
                />
            }
        </section>
    )
}

export default Landing;
```

- [ ] **Step 6: Rewrite `_landing.scss`**

Replace the full contents of `src/styles/partials/_landing.scss`:

```scss
@import './fonts';
@import './breakpoints';
@import './colors';

.landing {
    font-family: $font-family-base;
    font-size: 18px;
    line-height: 1.6;
    color: $color-text;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 60rem;
    padding: 3rem 4rem 5rem 4rem;
    overflow: hidden;

    @include tablet {
        font-size: 16px;
        padding: 2rem 1rem 5rem 1rem;
    }

    @include mobile {
        font-size: 16px;
        padding: 2rem 1rem 5rem 1rem;
    }

    &__main {
        width: 100%;

        &-heading {
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
        }

        &-bio {
            max-width: 38rem;

            & p {
                margin-bottom: 1.25rem;
            }
        }

        &-services-list {
            list-style-type: none;
            margin: 0 0 1.25rem 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: .4rem;

            & li {
                padding-left: 1.2rem;
                position: relative;

                &::before {
                    content: "";
                    position: absolute;
                    left: 0;
                    top: .6em;
                    width: .4rem;
                    height: .4rem;
                    border-radius: 50%;
                    background-color: $color-accent;
                }
            }
        }

        &-cta-link {
            color: $color-accent;
            text-decoration: none;
            font-weight: 600;

            &:hover,
            &:focus-visible {
                text-decoration: underline;
            }
        }
    }
}
```

- [ ] **Step 7: Rewrite `_section.scss` to drop About-only styles**

Replace the full contents of `src/styles/partials/_section.scss`:

```scss
@import './breakpoints';
@import './colors';

.section {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-top: 4rem;
    scroll-margin-top: 5rem;

    &__title {
        font-size: 1.75rem;
        font-weight: 700;
        width: fit-content;

        &-underline {
            width: 9.62rem;
            height: .187rem;
            display: block;
            margin-bottom: 3rem;
            margin-top: .2rem;
            border-radius: 2px;
            background-color: $color-accent;
        }
    }

    &__body {
        display: flex;
        justify-content: space-between;
        gap: 2rem;
        width: 100%;

        @include tablet {
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }

        @include mobile {
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }

        &-wrapper {
            width: 28rem;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;

            @include tablet {
                width: 100%;
            }

            @include mobile {
                width: 100%;
            }
        }
    }

    &__text {
        width: 20rem;

        @include tablet {
            padding-left: 1rem;
        }

        @include mobile {
            padding-left: 1rem;
        }
    }

    &__img {
        width: 100%;

        &-wrapper {
            width: 19rem;

            @include tablet {
                width: 15rem;
            }

            @include mobile {
                width: 15rem;
            }
        }
    }

    &__gallery {
        list-style-type: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-wrap: wrap;
        gap: .5rem;
        max-height: 27.2rem;
        overflow: auto;

        @include tablet {
            width: 100%;
            justify-content: center;
            align-items: center;
        }

        @include mobile {
            width: 100%;
            justify-content: center;
            align-items: center;
        }

        &-item {
            max-width: 8.5rem;
            max-height: 8.5rem;
            overflow: hidden;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;

            &-img {
                width: 100%;
                transform: scale(175%);
                border-radius: 4px;
            }

            @include tablet {
                max-width: 45%;
            }

            @include mobile {
                max-width: 45%;
            }
        }
    }
}
```

(Dropped: `&_layout_inverted`, `&__list`, `&__list-item`, and the `&-underline&_color_one`/`_two` modifiers — these existed only for the now-deleted About section. `Work.tsx` in Task 7 will stop referencing the removed underline-color modifier class.)

- [ ] **Step 8: Delete the now-unused utils partial**

Delete `src/styles/partials/_utils.scss` (its only consumer, `About.tsx`, was just deleted).

In `src/styles/main.scss`, remove the line:

```scss
@import './partials/utils';
```

- [ ] **Step 9: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=Landing`
Expected: PASS (5 tests).

- [ ] **Step 10: Run the full test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS, no failures anywhere in the suite.

- [ ] **Step 11: Manual check**

Run: `npm start`. Confirm: the hero renders the new professional bio and bullet list, the CTA sentence's last words are a link that jumps to Contact, there is no About/personal-interests content anywhere on the page, and the Contact section (from Task 5) now appears at the bottom of the page with its navy title rule.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat: restructure Landing with translated hero content; remove About section"
```

---

## Task 7: Translate the Work section and PhotoViewer close button

**Files:**
- Modify: `src/components/Work.tsx` (full rewrite)
- Create: `src/components/Work.test.tsx`
- Modify: `src/components/PhotoViewer.tsx`
- Create: `src/components/PhotoViewer.test.tsx`

**Interfaces:**
- Consumes: `renderWithI18n` (Task 2), translation keys `workTitle`, `workIntro`, `closeButtonAlt` (Task 2), `SectionProps` from `Landing.tsx` (Task 6, unchanged shape)
- Produces: `id="work"` anchor target (completes the nav link wired in Task 4)

- [ ] **Step 1: Write the failing Work test**

Create `src/components/Work.test.tsx`:

```tsx
import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import Work from './Work';

test('renders the translated intro paragraph and heading in Spanish', async () => {
    renderWithI18n(<Work handleImgClick={() => {}} />, 'es');

    expect(await screen.findByRole('heading', { name: 'Mi trabajo' })).toBeInTheDocument();
    expect(
        screen.getByText(/Este álbum es un recuento de algunos de los productos/)
    ).toBeInTheDocument();
});

test('forwards a click on a gallery photo to handleImgClick', () => {
    const handleImgClick = jest.fn();
    renderWithI18n(<Work handleImgClick={handleImgClick} />);

    fireEvent.click(screen.getByAltText('Tradeshow'));

    expect(handleImgClick).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=Work`
Expected: FAIL — the current `Work.tsx` renders hardcoded English text ("My work") and the Spanish assertions don't match.

- [ ] **Step 3: Rewrite Work.tsx**

Replace the full contents of `src/components/Work.tsx`:

```tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import WorkImg from "../assets/images/work/hero-work.png";
import { workImgs } from './images';
import { SectionProps } from './Landing';

const Work = ({ handleImgClick }: SectionProps) => {
    const { t } = useTranslation();

    return (
        <section className='section' id="work">
            <h2 className="section__title">{t('workTitle')}</h2>
            <div className="section__title-underline"></div>
            <div className='section__body'>
                <div className="section__body-wrapper">
                    <div className="section__img-wrapper">
                        <img className="section__img" src={WorkImg} alt="hand holding a shiny apple" />
                    </div>
                    <p className="section__text">{t('workIntro')}</p>
                </div>
                <div className="section__body-wrapper">
                    <ul className="section__gallery">
                        {workImgs.map((img, i) => (
                            <li key={i} className='section__gallery-item' onClick={() => handleImgClick(img)}>
                                <img className='section__gallery-item-img' src={img.img} alt={img.description} />
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    )
};

export default Work;
```

- [ ] **Step 4: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=Work`
Expected: PASS (2 tests).

- [ ] **Step 5: Write the failing PhotoViewer test**

Create `src/components/PhotoViewer.test.tsx`:

```tsx
import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithI18n } from '../test-utils/renderWithI18n';
import PhotoViewer from './PhotoViewer';

test('renders a translated close button label', async () => {
    renderWithI18n(
        <PhotoViewer img={{ img: 'test.jpg', description: 'Test photo' }} handleClosePhotoViewer={() => {}} />,
        'es'
    );

    expect(await screen.findByAltText('Cerrar')).toBeInTheDocument();
});
```

- [ ] **Step 6: Run it and confirm it fails**

Run: `npm test -- --watchAll=false --testPathPattern=PhotoViewer`
Expected: FAIL (current close button alt text is hardcoded `"close"`, not translated).

- [ ] **Step 7: Translate the close button in PhotoViewer.tsx**

Replace the full contents of `src/components/PhotoViewer.tsx`:

```tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { GalleryImage } from './images';
import CloseSvg from "../assets/close.svg";

interface PhotoViewerProps {
    img: GalleryImage;
    handleClosePhotoViewer: () => void;
}

const PhotoViewer = ({ img, handleClosePhotoViewer }: PhotoViewerProps) => {
    const { t } = useTranslation();

    return (
        <div className='photo-viewer'>
            <div className='photo-viewer__img-text-wrapper'>
                <img src={img.img} alt={img.description} className="photo-viewer__img" />
                <div className="photo-viewer__text-wrapper">
                    <span className="photo-viewer__text">{img.description}</span>
                </div>
                <button className="photo-viewer__close-btn" onClick={handleClosePhotoViewer}>
                    <img src={CloseSvg} alt={t('closeButtonAlt')} className="photo-viewer__close-img" />
                </button>
            </div>
            <div className="photo-viewer__overlay"></div>
        </div>
    )
}

export default PhotoViewer;
```

- [ ] **Step 8: Run the test again and confirm it passes**

Run: `npm test -- --watchAll=false --testPathPattern=PhotoViewer`
Expected: PASS.

- [ ] **Step 9: Run the full test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS, no failures anywhere in the suite.

- [ ] **Step 10: Commit**

```bash
git add src/components/Work.tsx src/components/Work.test.tsx src/components/PhotoViewer.tsx src/components/PhotoViewer.test.tsx
git commit -m "feat: translate Work section intro and PhotoViewer close button"
```

---

## Task 8: Final integration verification

**Files:** none (verification only; fixes for anything found go in small follow-up commits)

**Interfaces:**
- Consumes: the entire app as built by Tasks 1-7
- Produces: nothing (terminal task)

- [ ] **Step 1: Run the full automated test suite**

Run: `npm test -- --watchAll=false`
Expected: PASS, 0 failures.

- [ ] **Step 2: Run a production build**

Run: `npm run build`
Expected: build succeeds with no errors and no new warnings introduced by this work.

- [ ] **Step 3: Grep for leftover references to removed content**

Run each of the following and confirm no matches:
```bash
grep -ri "resume" src
grep -rEi "Patrick.?Hand.?SC" src
grep -ri "about-me" src
grep -rn "logo.svg" src
grep -rn "hectorvillaverde@shaw.ca" src
```

- [ ] **Step 4: Manual QA pass**

Run: `npm start` and, in the browser:
- Confirm the nav is sticky while scrolling, shows the new logo, and "Work"/"Contact" scroll smoothly to their sections (accounting for the sticky nav — content shouldn't be hidden behind it).
- Toggle EN → ES and confirm every piece of visible text changes (nav, hero, bullet list, Work intro, Contact heading) and the `<html lang>` attribute and browser tab title update.
- Reload the page after switching to Spanish and confirm it stays in Spanish (persisted via `localStorage`).
- Click the CTA link at the end of the hero bio and confirm it scrolls to Contact.
- Click a Work gallery photo and confirm PhotoViewer opens with the correct image and caption, and the close button closes it.
- Click the Contact section's email (opens mail client) and LinkedIn icon (opens LinkedIn in a new tab) — confirm both hrefs are correct.
- Resize the browser to tablet (≤768px) and mobile (≤400px) widths and confirm the nav, hero, gallery, and Contact section all remain usable with no horizontal overflow.

- [ ] **Step 5: Fix anything found, then commit**

If Step 3 or Step 4 turn up any issue, fix it, re-run the relevant checks, and commit:

```bash
git add -A
git commit -m "fix: address issues found in final QA pass"
```

If nothing was found, no commit is needed for this task.
