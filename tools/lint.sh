#!/bin/bash
# finds names used but never defined or imported (a missing import breaks the game only when that line runs)
cd "$(dirname "$0")/.." && npx --yes eslint@8 --no-eslintrc --env browser,es2022 --parser-options=ecmaVersion:2022 \
  --parser-options=sourceType:module --rule '{"no-undef":"error"}' --global __game src
