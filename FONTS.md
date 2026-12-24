# Fonts and licences

All bundled fonts are licensed under the SIL Open Font License 1.1, which allows embedding in PDFs and redistribution. Licence texts are in `public/fonts/licenses/`. Fonts were downloaded unmodified from the google/fonts repository, with two exceptions: LXGW WenKai GB Lite is the unmodified file from its own repository, and Noto Sans SC is the google/fonts variable font fixed at the Regular weight (`fonttools varLib.instancer NotoSansSC[wght].ttf wght=400 --update-name-table`), which makes the download 10.6 MB instead of 17.8 MB.

| File | Font | Used for | Upstream |
|---|---|---|---|
| NotoNaskhArabic.ttf | Noto Naskh Arabic | Arabic, Persian, Urdu and Shahmukhi (Naskh option) | github.com/notofonts/arabic |
| Vazirmatn.ttf | Vazirmatn | Persian, Arabic | github.com/rastikerdar/vazirmatn |
| NotoSansHebrew.ttf | Noto Sans Hebrew | Hebrew | github.com/notofonts/hebrew |
| NotoSerifHebrew.ttf | Noto Serif Hebrew | Hebrew | github.com/notofonts/hebrew |
| NotoSansThaiLooped.ttf | Noto Sans Thai Looped | Thai | github.com/notofonts/thai |
| Sarabun-Regular.ttf | Sarabun | Thai | github.com/cadsondemak/Sarabun |
| Andika-Regular.ttf | Andika (SIL) | Vietnamese and the Latin and Cyrillic languages | software.sil.org/andika |
| NotoSans.ttf | Noto Sans | Vietnamese, the Latin, Cyrillic and Greek languages, interface labels |
| NotoSerif.ttf | Noto Serif | Greek, Russian | github.com/notofonts/latin-greek-cyrillic | github.com/notofonts/latin-greek-cyrillic |
| NotoSansEthiopic.ttf | Noto Sans Ethiopic | Amharic | github.com/notofonts/ethiopic |
| AbyssinicaSIL-Regular.ttf | Abyssinica SIL | Amharic | software.sil.org/abyssinica |
| NanumGothic-Regular.ttf | Nanum Gothic | Korean | hangeul.naver.com |
| NanumMyeongjo-Regular.ttf | Nanum Myeongjo | Korean | hangeul.naver.com |
| KleeOne-Regular.ttf | Klee One | Japanese | github.com/fontworks-fonts/Klee |
| NotoSansJP.ttf | Noto Sans JP | Japanese | github.com/notofonts/noto-cjk |
| LXGWWenKaiGBLite-Regular.ttf | LXGW WenKai GB Lite 1.530 | Mandarin Chinese | github.com/lxgw/LxgwWenKaiGB-Lite |
| NotoSansSC-Regular.ttf | Noto Sans SC | Mandarin Chinese | github.com/notofonts/noto-cjk |
| NotoSansDevanagari.ttf | Noto Sans Devanagari | Hindi | github.com/notofonts/devanagari |
| TiroDevanagariHindi-Regular.ttf | Tiro Devanagari Hindi | Hindi | github.com/TiroTypeworks/Indigo |
| NotoSansGurmukhi.ttf | Noto Sans Gurmukhi | Punjabi (Gurmukhi) | github.com/notofonts/gurmukhi |
| MuktaMahee-Regular.ttf | Mukta Mahee | Punjabi (Gurmukhi) | github.com/EkType/Mukta |
| NotoNastaliqUrdu.ttf | Noto Nastaliq Urdu | Urdu, Punjabi (Shahmukhi) | github.com/notofonts/nastaliq |
| Gulzar-Regular.ttf | Gulzar | Urdu, Punjabi (Shahmukhi) | github.com/googlefonts/gulzar |

Code dependencies: HarfBuzz/harfbuzzjs (MIT), pdf-lib (MIT), bidi-js (MIT), React (MIT), pinyin-pro (MIT).

## Stroke-order data
`public/strokes/ja/` holds stroke paths and stroke-number positions extracted unchanged from **KanjiVG** (https://kanjivg.tagaini.net), copyright Ulrich Apel, licensed under **Creative Commons Attribution-Share Alike 3.0**. The licence text is in `public/strokes/ja/LICENSE-KanjiVG.txt`, and the source commit is recorded in `public/strokes/ja/index.json`. The extracted data in that folder is distributed under the same CC BY-SA 3.0 licence. The rest of Script Studio is not a derivative of it and keeps its own licence. The app credits KanjiVG wherever stroke order is shown.

`public/strokes/zh/` holds stroke centre lines for 9,574 Chinese characters from **Make Me a Hanzi** (https://github.com/skishore/makemeahanzi), taken from the hanzi-writer-data 2.0.1 npm package. The data derives from fonts copyright 1999 Arphic Technology Co., Ltd. and is licensed under the **Arphic Public License**; the licence text is in `public/strokes/zh/ARPHICPL.TXT`. Script Studio's changes (outlines left out, centre lines rescaled to a 109 x 109 box, December 2026) are stated in every file, made by `scripts/build-strokes-zh.py`, and distributed under the same licence. The rest of Script Studio keeps its own licence.
