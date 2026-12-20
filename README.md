[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/tungviperls-rgb/log-secret-redactor-v4/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/tungviperls-rgb/log-secret-redactor-v4/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

# log-secret-redactor-v4

Fast log secret redactor: masks API keys (`sk_`/`pk_`/`mfk_` tokens), email
addresses and 16-digit card numbers in a log file, in that order, leaving
every other byte unchanged. Keys and cards use their regex patterns
directly (gated by a memchr search for `k_`); emails are found by scanning
only for the part from the `@` on and expanding the local part backwards,
which avoids the full email pattern's backtracking through every long
token that holds no `@`. It works on the latin1 view of the bytes, so
non-ASCII bytes pass through untouched.

## Run it

```sh
MAKEFUN_INPUT_DIR=/input MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Reads the single `<id>.in` file in the input directory and writes the
redacted log to `<id>.out` in the output directory (defaults `/input` and
`/output`).
