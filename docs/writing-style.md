# Writing style

How to write the English of a package: its README, guides, API comments, demo and `package.json` description.

**The test for every sentence:** would a programmer say it like this to a colleague, and would it look normal in the README of a well-known package? If you have to read a sentence twice, rewrite it. For a term that is new to you, look at two or three well-known packages on the same subject and use their word.

New or changed English is read by an editor who did not write it, before a release.

## Words

| Instead of | Write |
|---|---|
| `race`, `rival`, `contender` | benchmark, compared with, other package |
| `ahead`, `behind`, `wins`, `loses` (in a benchmark) | faster, slower, larger, smaller |
| `edition` (of code or a page) | version |
| `quick`, `quicker`, `quickest` (code) | fast, faster, fastest |
| `dear`, `dearer` | expensive, more expensive |
| `works out`, `worked out` | calculates, finds, decides |
| `gives back`, `hands back`, `answers with` | returns |
| `says nothing`, `stays silent` | returns `undefined`, shows nothing |
| `made ready`, `ready-made` | prepared, loaded; built-in, included |
| `held to` | limited to, checked against, must match |
| `carries`, `wears`, `holds`, `keeps` (for "has") | has, includes, stores |
| `refuses`, `trusts nothing it reads` | rejects, throws; validates its input |
| `honest` | accurate, exact; or say what is approximate |
| `likeness`, `alike` | similarity, similar; portrait |
| `in one go` | at once, in one call |
| `go through` (a list) | loop over, scan |
| `let go of`, `given back` (memory) | freed, released |
| `typed text`, `what was typed` | input, query |
| `place` (in a list or text) | index, position |
| `mends` | fixes |
| `planted faults` | mutation tests |
| `Japanese twin` (of a page) | Japanese version |
| `ours`, `we` (for the package) | the package's name; "we" is for people |
| `powerful`, `robust`, `seamless`, `comprehensive`, `effortless`, `blazing` | nothing, or the fact behind the word |

## Sentences

| Rule | Instead of | Write |
|---|---|---|
| State the fact. No riddles or sayings. | "The quickest comparison is the one you do not make." | It skips most comparisons. |
| Code returns, throws, accepts, ignores and defaults to. It does not trust, believe, know, ask or answer. | "`playTrain` refuses a move the rules do not allow, so the server never has to believe the client." | `playTrain` rejects illegal moves, so the server does not rely on the client. |
| One or two facts per sentence. Split a sentence of more than about 25 words. Put a list of options in a table. | "It takes a list, which may be frozen, or a function, and with neither it is empty." | It accepts a list or a function. The default is an empty list. |
| The usual case first, then the exceptions. | "Unless `quiet` is set, in which case nothing is written, it logs each step." | It logs each step. Set `quiet` to turn this off. |
| Say what it does, not what it does not do. | "The engines draw nothing; what a person hears and presses is the player's." | The engines provide the data. Your player handles sound and controls. |
| A title says what is on the page. | "Forgiving matching" | Case, accents and swapped letters |
| No advertising. Give a number or an example. | "A powerful, comprehensive solution" | Twelve chart types in 9 KB |
| Few dashes. Use a full stop, a comma or brackets. | "It is small — 4 KB — and fast." | It is small (4 KB) and fast. |
| Canadian spelling: colour, centre, licence (noun). Names in code keep their own spelling. | "Set the center color." | Set the centre colour. |

## Facts, measurements and methods

This applies to every package whose pages state facts, measurements or methods. Before each release, and whenever a result or a method changes, one person who did not write the pages reads all of them as a scientist would. They check that:

- each term is defined, and has the same meaning on every page;
- each number matches the file it comes from;
- no claim goes further than what was measured;
- the method is described well enough for someone else to repeat it;
- the limits and the uncertainty are stated;
- each source exists, and says what it is cited for.

Write the date and the findings in the release's ticket. The English stays plain: scientific means exact, not formal.

Put what readers need most among the first things on the home page, in the README and in the docs. If the package is compared with others, that is the comparison. Do not put it only behind a tab or at the end of a long page.

## The check

`kazoku-wording` finds the words and phrases that are almost always wrong. It reads the README, `docs/guides`, `docs/api*.md`, the unreleased part of the changelog, the `package.json` description and the English text of the demo. It skips code, links, quotations, block quotes and credits.

```sh
pnpm exec kazoku-wording
# README.md:41: "works out" -> calculates, finds, decides
# Warning: 1 listed word. Style guide: https://github.com/johnmorrisdotca/kazoku-ui/blob/main/docs/writing-style.md
```

It prints warnings and exits with 0. The settings are in `package.json`:

```json
{
  "family": {
    "wording": {
      "allow": { "race": "a horse race is the subject of the game" },
      "pages": ["docs/rules.md"],
      "error": true
    }
  }
}
```

- `allow`: listed words that are correct in this package, each with a reason.
- `pages`: more pages to read.
- `error`: exit with 1 if a listed word is found. Set it after the package's texts have been edited.

The list is [`src/wording/words.json`](../src/wording/words.json). Add a word only if it is wrong almost everywhere. If a word is often correct, add it to the table above instead.
