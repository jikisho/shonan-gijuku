# レッスンの3Dアイコン

`public/art/*.webp` を書き出す道具。レッスンを増やす時は `models.js` に
`"{コースID}-{レッスンID}"` の名前で1つ足し、`python3 scripts/lesson-art/serve.py` を動かして
http://localhost:8792/ を開く。開くと全部が書き出される。`?only=名前` で1つだけ書き出せる。
