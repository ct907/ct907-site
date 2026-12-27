# Frame sender (unlisted)

Telegram Mini App that turns pasted text or a photo into a six-colour 480x720 frame and uploads it to the picture frame's mailbox (a Google Apps Script). Not linked from the site, not in `sitemap.xml`, `noindex`.

- Open it only from the bot's button. The bot's `MINIAPP_URL` script property should be `https://ct907.com/frame/?s=<URL-encoded Apps Script /exec address>`. The page remembers the address after the first open.
- It holds no secrets. Uploads are accepted only with Telegram's signed login for the owner's account.
- `eink_pipeline.js` is a copy of the dithering and frame-packing script from the frame firmware (`hueleaf-photo-frame/firmware/main/web_server/www/`). Keep the two in step.
- Tool page: plain UI font on purpose, like `editor/`.
