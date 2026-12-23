# Build session transcript (handed over)

handed_over: the agent harness that built this entry keeps no uploadable session log file for these sessions, so this Markdown record of the build is handed over instead. It summarizes only what actually happened; no dialogue is invented, and it contains no passwords, codes, e-mail addresses, or other private details.

## What was asked

The entrant asked their AI assistant to check make.fun daily, look only at free bounties (no entry fees, no betting), build whatever a chosen bounty requires directly, and ask for confirmation before submitting anything. After a first kart-racer entry was submitted, the entrant said a few more small entries would be fine, and the assistant picked three free $2 minis, including this one (u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984).

## Building

A coding subagent verified from the make.fun API that the bounty was open with no entry fee, read its requirements (public GitHub repo, OSI license, root entrypoint, .makefun/owner.json naming the account wallet, transcript bundle), then wrote the entry from scratch: Reads messy international phone numbers, one per line, and writes each in E.164 form. It strips spacing, dashes, dots, slashes and parentheses, understands +, 00 and 011 international prefixes, trunk prefixes (including a trunk digit written after the country code, e.g. +44 (0)20 ...), Italy's kept leading zero, extensions and vanity letters, and detects the country from a compact built-in table of calling codes and national-number lengths. National-format numbers without a country code are matched by length and leading-digit patterns for the common cases. No network, no dependencies, well under 1 MiB.

The package was assembled with README (make.fun badges), MIT LICENSE, .makefun/owner.json and this handed-over transcript, and tested locally for correctness and speed before being shown to the entrant for confirmation. Nothing was submitted before that confirmation.
