# Collective Cards

Collective Cards is a responsive greeting card website celebrating Black women in technology. Visitors can browse illustrated cards by occasion, open an envelope to read a message, and explore the stories behind the portraits.

![Birthday card preview featuring an illustrated portrait, balloons, and a sharing option](image/previews/moments-centered.jpg)

## Explore the site

- **Find the Perfect Moment** — Preview a card and share it through your device’s share menu where supported, or download the image.
- **Cards With Meaning** — Open a birthday, congratulations, or appreciation envelope to reveal a folded card with a red ribbon. Click outside the card, select the close button, or press `Esc` to return to the envelope.
- **Stories** — Explore illustrated portraits of women in technology through an animated gallery.
- **Feedback** — Watch the booklet turn its pages automatically, or click the book to turn a page yourself.

The envelopes and booklet also respond to `Enter` and `Space` when focused. The site respects the browser’s reduced-motion preference.

## Run locally

This is a static site built with HTML, CSS, and JavaScript. It includes Bootstrap, jQuery, and other front-end libraries. No package installation or build step is required.

From the project root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser. Press `Ctrl+C` in the terminal to stop the server.

Alternatively, if you use the **Live Server** extension in VS Code, right-click [index.html](index.html) and choose **Open with Live Server**.

Google Fonts and the CDN version of Animate.css require an internet connection.

## Project guide

| File or folder | What to edit |
| --- | --- |
| [index.html](index.html) | Page sections, card messages, links, and form fields |
| [css/custom.css](css/custom.css) | Main layout, banner, envelopes, and card animations |
| [css/responsive.css](css/responsive.css) | Responsive layout adjustments |
| [js/custom.js](js/custom.js) | Card previews, sharing, and feedback form handling |
| [js/feedback.js](js/feedback.js) | Canvas booklet, page timing, and typing effects |
| [js/stories.js](js/stories.js) and [js/curated.js](js/curated.js) | Portrait gallery and curated section animations |
| [image/](image/) | Illustrations, portraits, card designs, and previews |
| [fonts/](fonts/) | Locally hosted fonts |

To adjust the feedback booklet, edit `WAIT` and `TURN` in [js/feedback.js](js/feedback.js). Each spread stays open for 1,500 ms, and the page turn takes 1,400 ms. The left and right page images live in [image/book/](image/book/).

## Project status

The card previews and image sharing work in the browser. The **Personalise Card** links are placeholders for a future editor. The feedback form displays a thank-you message and clears the fields locally. It does not send or store submissions.
