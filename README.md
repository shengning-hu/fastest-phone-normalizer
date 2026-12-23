# fastest-phone-normalizer

[![make.fun · u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/shengning-hu/fastest-phone-normalizer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/shengning-hu/fastest-phone-normalizer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

Reads messy international phone numbers, one per line, and writes each in E.164 form. It strips spacing, dashes, dots, slashes and parentheses, understands +, 00 and 011 international prefixes, trunk prefixes (including a trunk digit written after the country code, e.g. +44 (0)20 ...), Italy's kept leading zero, extensions and vanity letters, and detects the country from a compact built-in table of calling codes and national-number lengths. National-format numbers without a country code are matched by length and leading-digit patterns for the common cases. No network, no dependencies, well under 1 MiB.

## Run it

```sh
printf '+44 (0)20 7946 0958\n011 86 138 0013 8000\n' | node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)</sub>
