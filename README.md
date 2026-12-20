# Accomplice of the Year

[![make.fun bounty](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)
[![rank](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/Oksidasi13/guard-dog-heist-01/rank.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)
[![reward](https://make.fun/badge/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a/Oksidasi13/guard-dog-heist-01/reward.svg)](https://make.fun/bounty/u-ikancesi-world-s-worst-guard-dog-the-snack-heist-525e4e1a)

A wordless comedic scene for the make.fun bounty "World's Worst Guard Dog:
The Snack Heist": a huge, beaming guard dog proudly hands yet another cookie
to a tiny raccoon sitting on the kitchen counter, cheeks already stuffed,
cookie jar tipped over, cabinet door hanging open and empty. Tail wagging,
eyebrows raised, thumbs up — he has never been prouder of his work.

The image is drawn entirely in code. `main.ts` (Node standard library only,
no dependencies) rasterizes flat shapes with thick outlines into a pixel
buffer at 2x resolution, downscales for anti-aliasing, and encodes a
1024x1024 PNG with a small pure-JS PNG writer using `node:zlib`. There is no
text, lettering, or numbering anywhere in the image.

## Run

```sh
node main.ts
```

Writes `entry.png` (1024x1024, well under 1 MiB) to `$MAKEFUN_OUTPUT_DIR`
or `/output`. Output is deterministic: repeated runs are byte-identical.

## License

MIT
