# DocsForge fox kit

- `animated/<mood>.webp`: looping, transparent, with the white sticker edge. Use these in a GitHub README, where JavaScript does not run:
  `<img src="animated/wag.webp" width="220" alt="DocsForge fox wagging its tail">`
- `svg/<colour>/<mood>.svg`, `png/<colour>/<mood>.png` (1024 px tall, transparent)
- `head/`: head only, for avatars and icons
- `fox.js`: the live version, no dependencies
- Colours: `purple` (light backgrounds), `sticker` (white edge, for dark backgrounds), `orange`
- Moods: idle, wag, jump, angry, roar, love, surprised, confused, sad, thinking, searching, forging, talking, done, alert, sleeping

```html
<div id="fox" style="width:240px;height:209px"></div>
<script src="fox.js"></script>
<script>
  const fox = Fox.mount(document.getElementById('fox'), { mood: 'idle', theme: 'sticker', follow: true });
  fox.set('searching');  // finding the docs root
  fox.set('forging');    // extracting to Markdown
  fox.set('done');       // saved
  fox.set('alert');      // harvest is INCOMPLETE
</script>
```

Movement stops for people who have reduced motion switched on.
