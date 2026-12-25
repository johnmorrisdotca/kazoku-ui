# Languages on a site

How a family website supports more than one language. It applies to every site built with Next.js. Packages and their demos keep their own typed word tables and depend on no one else's packages, so only the [language codes](#language-codes) apply to them.

## The decision

| Question | Rule |
|---|---|
| Library | [next-intl](https://next-intl.dev) |
| Address of a public page | One address per language: English at `/about`, Japanese at `/ja/about` |
| Address of a page behind sign-in | The same address in every language. The language comes from the account |
| First visit | Show the language of the address. Offer the browser's language in one line, and do not redirect |
| Words | One JSON file per language and topic, in ICU message format, with English as the source |
| Missing words | A type error for an unknown key, and a failed check for a missing translation |
| Language codes | Standard BCP 47 tags, such as `ja` and `zh-Hant` |

## Why an address per language

- **Search.** Google recommends [different URLs for each language version](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) of a page rather than cookies or browser settings. Its crawler does not send a language preference, so it may never see the other languages of a page that has one address.
- **Sharing.** A copied link opens in the language that the sender was reading.
- **Speed and cost.** Each language version can be built once and served from the cache. A page whose words depend on a cookie or a request header is either rendered for each visit or needs a hidden rewrite to a page per language.

Pages behind sign-in are not in search results and are not shared with strangers, so they do not need this.

## Why next-intl

| Option | npm downloads a week | For a Next.js site |
|---|---:|---|
| react-i18next | 30.5 million | The most used in React. It works with any framework, so routing, static pages and server components need more setup |
| next-intl | 10.8 million | Made for Next.js. Includes routing, language links, server components, dates, numbers and plurals |
| react-intl | 5.2 million | Messages and formats only, without routing |
| Lingui | 3.4 million | Small bundles, with an extra compile step |
| Paraglide | 1.6 million | Small bundles, with generated code |
| next-i18next | 0.8 million | A layer over i18next for Next.js |

Downloads are for the week before 2026-12-25, from the npm registry. They count installs, not sites.

next-intl is MIT licensed. Its messages are plain JSON in ICU format, which translation tools and other libraries read, so the words can move if the library is ever replaced. A library written for one site has to be documented, tested and kept up to date with each Next.js version by that site alone.

## Setup

```ts
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ja", "fr"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
});
```

1. **Routes.** Put public pages under `app/[locale]` and list every language in `generateStaticParams`, so that they are built once.
2. **Proxy.** Match pages only. Leave out images, scripts, data files and API routes, so that they do not run server code.
3. **Links between languages.** Each public page has a canonical address, an `hreflang` link to every language version including its own, and an `x-default` link to English.
4. **`<html lang>`** has the same code as the address.
5. **Picker.** Use the [language picker](language-picker.md). A choice goes to the same page in that language, and is saved on the account if the visitor is signed in.
6. **Emails** use the account's language.
7. **Server first.** Translate in server components. Send a client component only the messages it needs, not the whole file.

## Words

- Store them as `messages/<language>/<topic>.json`. Split a topic when its file becomes hard to review.
- Name a key after its purpose (`checkout.pay`), not its English text.
- Keep a sentence in one message, with placeholders for names, numbers and links. Word order differs between languages, so sentences cannot be joined from pieces.
- Use ICU plurals for counts, and next-intl's formatters for dates and numbers.
- Declare the English messages as the `Messages` type, so that TypeScript rejects an unknown key.
- Add a check to the normal test run: every language has the same keys and the same placeholders as English.
- Record which translations a reader of the language has reviewed. Beside an unreviewed or changed one, keep a literal English back-translation, so that an owner who does not read the language can approve it.

Do not offer a language until all of its public pages are translated.

## Language codes

`en`, `ja`, `fr`, `de`, `es`, `ko`, `zh-Hans` and `zh-Hant`. Add a region only if a site has two versions of one language, such as `en-CA` and `en-US`. `jp` is a country code, not a language code: Japanese is `ja` in addresses, files, `lang` and stored settings.

## Existing sites

Every existing site moves to these rules, one site at a time, and each site is released by itself:

1. Correct the language codes everywhere, and convert the language that members have saved.
2. Give public pages an address per language, with the links between them.
3. Move the words to next-intl and remove the site's own language library. Keep its record of reviewed translations.

Old addresses, cookies and codes need no redirects or fallbacks, because the sites are new. If a site already has many visitors from search, redirect its old addresses.

A site that is not built with Next.js follows the same rules for addresses, words and codes. It can use [use-intl](https://next-intl.dev/docs/environments/core-library), the part of next-intl that works without Next.js.

## Check

- Open a public page in a private window with the browser set to another language. It stays in the language of its address.
- Copy a Japanese address and open it in a fresh session. It is Japanese.
- View the source without JavaScript: the text, `lang`, canonical link and `hreflang` links all match the address.
- The build output lists the public pages as static in every language.
- Remove one message from one language. The check fails.
