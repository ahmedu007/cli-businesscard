# umair_ahmed

Umair Ahmed's terminal card. Zero dependencies, one file, runs on Node and Bun.

## Usage

```sh
npx umair_ahmed
# or
bunx umair170
```

Options:

```sh
npx umair170                 # interactive by default: w/g/l/x/e opens a link, q quits
npx umair170 --no-interactive  # print and exit
npx umair170 --instant       # no line-by-line reveal
npx umair170 --plain         # no colour (NO_COLOR is honoured too)
npx umair170 --json          # card data as JSON
```

Links are clickable (OSC 8) in terminals that support them.

## Standalone binary

No Node or Bun needed at runtime — Bun compiles the card into a single executable:

```sh
bun run build:binary      # ./umair_ahmed for this machine
bun run build:binaries    # Linux/macOS/Windows, x64 + arm64, into dist/
```

## Credits

Inspired by [Tierney's](https://github.com/bnb/bitandbang) original npm card idea.
Design matches [umair.dev](https://umair.dev).
