# Sociale medier: automatisk indhold

Der postes én gang om ugen, tirsdag kl. 10.00, og opslag og reel skiftes. Opslagsugerne er hver anden tirsdag regnet fra 27. oktober 2026 (27/10, 10/11, 24/11 osv.), og reel-ugerne er tirsdagene imellem.
Hvert nummer har et opslag (eller en karrusel) og en reel med samme budskab. Opslag-NN går ud i en opslagsuge, og reel-NN går ud 3 uger (21 dage) senere. Så kommer samme emne aldrig to uger i træk, og opslagene går ud i nummerorden, så farverne i gitteret passer.
En reel-uge uden reel springes over. Det gælder 12. januar 2027, fordi reel 24 om gavekort er rykket frem til 3. november, så den kommer før jul.

**5. januar til 2. marts 2027 er tirsdagene reserveret til de ni CSS-videoer** (rækkerne `css-NN`, se "CSS-videoerne" længere nede). Et nyt opslag må gerne gå ud samme tirsdag, for det ligger i gitteret. En ny reel-NN skal vente til den første reel-uge efter 2. marts.

**Regel: Alt står til kl. 10.00.** Make tjekker kalenderen én gang om dagen kl. 10.00, så noget sat til fx kl. 14.00 ville først gå ud næste dag kl. 10.00.
Indholdet lægges i indholdskalenderen i Google Sheets, og Make poster det på Instagram og Facebook.

- Kalender: [Webleads indholdskalender](https://docs.google.com/spreadsheets/d/1Xym5aLyCBlyNdFeZIep-lNPaBD5qZ_40oFXPjhtgQGI/edit), fanen `Kalender`
- Make: scenariet "Webleads | Indholdskalender → Instagram + Facebook" tjekker kalenderen hver dag kl. 10.00 (1 credit for tjekket, plus credits for det, der bliver postet)
- Medier: skal ligge i repoet under `brand/social/` og være pushet til `main`, så de er offentlige på `https://webleads.dk/brand/social/...` (Instagram kan kun hente fra en offentlig URL)

## Filer

| Mappe | Indhold |
|---|---|
| `scripts/social/opslag/NN-navn.html` | Skabelon for opslag NN (1080 × 1350). En karrusel har flere `.p` i samme fil, én pr. slide |
| `scripts/social/reels/story-NN-navn.html` + `base.css` | Skabelon for reel NN (1080 × 1920, CSS-animation) |
| `brand/social/posts/NN-navn.png` | Færdigt opslag (for en karrusel: første slide, til grid-preview) |
| `brand/social/karruseller/NN-navn/01.jpg …` | Slides til en karrusel (JPG, 2–10 stk.) |
| `brand/social/stories/story-NN-navn.mp4` | Færdig reel |
| `brand/social/stories/css-NN-navn.mp4` | CSS-video om Webleads Shopping, 28-35 sek. med tale og musik (se "CSS-videoerne") |
| `brand/social/posts/TEKSTER.md` | Instagram-tekster |
| `brand/social/facebook/FACEBOOK.md` | Facebook-tekster |

```bash
node scripts/social/render-opslag.mjs scripts/social/opslag/13-navn.html    # PNG + grid-preview, fejler ved OVERFLOW
node scripts/social/render-karrusel.mjs scripts/social/opslag/17-navn.html  # JPG-slides + forside-PNG, fejler ved OVERFLOW eller under 2/over 10 slides
node scripts/social/render-reel.mjs scripts/social/reels/story-13-navn.html 9  # MP4, 9 sek.
```

## Stil

- Byg altid videre på en eksisterende skabelon: samme CSS, fonte (Bricolage Grotesque 800 til overskrifter, DM Sans til tekst), logo og bundlinje med `webleads.dk`.
- Farver: orange `#e0552b`, sort `#111`, sand `#f2ede4`. Aldrig andre baggrunde.
- Farverækkefølge (gitteret danner diagonaler): opslag nr. `n` får farven `["orange","black","sand"][((n-1)%3 - floor((n-1)/3)) mod 3]`.
  13 sand, 14 orange, 15 sort · 16 sort, 17 sand, 18 orange · 19 orange, 20 sort, 21 sand · og så forfra. Derfor skal opslagene gå ud i nummerorden.
- Reels: overskriften står der fra første billede (ingen animation på `.line`), resten animerer ind (`a-fade`, `a-pop`), slut med CTA og logo. 8–10 sek.
- Korte sætninger, dansk, du-form. Ingen tankestreger som pynt. Ingen emojis i billederne.

## Emner: gentag aldrig noget, der er postet

Læs overskrifterne i `brand/social/posts/TEKSTER.md` og kalenderen, før du vælger et emne. Et nyt opslag, en karrusel eller en reel må ikke have samme emne eller budskab som noget, der er postet eller planlagt.
Brugt: intro, alt er med i prisen, sådan virker det (3 trin), før/efter, vores løfte, hvorfor Webleads, tilvalg med priser, teamet, månedlig betaling, alle fag, alt under ét tag, tjek din side, ingen tid (15 min.), findes på Google, ret selv i siden, content, automations, rettelser før lancering, annoncering, flytning af gammel side (domæne og mail), kontaktformular/kort/åbningstider, interne systemer, Instagram-feed og sociale medier på siden, webshop og gavekort.
Ikke brugt endnu: SEO som månedligt tilvalg (lokal SEO, søgeord, månedlig rapport), logo og farver, AI-chatbot alene, de enkelte i teamet (Alexander, Malthe, Anna, Mikkel), GDPR og cookies.

## Fakta: brug kun det, der står på webleads.dk

Læs `services/hjemmesider/index.html` (hjemmesider) og `scripts/services/data.mjs` (de andre services) før du skriver. Opslag om hjemmesider linker til `webleads.dk/services/hjemmesider`. Fakta der må bruges: hjemmesider i tre pakker (Simpel one page 2.995 kr., Normal hjemmeside 9.995 kr., SEO hjemmeside 29.995 kr.) ekskl. moms, betales én gang, klar på 7 dage (Simpel one page), ingen binding, du ejer siden, hvad der er med i prisen, tilvalg og priser (SEO 995 kr. i timen, annoncering 8.000 kr./md. for første kanal og 5.000 kr./md. pr. ekstra kanal, interne systemer fra 14.999 kr., automations fra 4.999 kr.), teamet (Alexander, Malthe, Anna, Mikkel), processen i 3 trin, FAQ-svarene.
Opfind aldrig kunder, anmeldelser, resultater, tal eller cases. Referencesiden er demodata og må ikke citeres.

## Tekster

Instagram: krog i første linje, 3–6 korte linjer og CTA "↓ Gratis tilbud via linket i bio." Ingen hashtags i teksten.
Første kommentar (kolonne N): 5–9 hashtags (altid `#webleads`). Make sætter dem som første kommentar på Instagram, lige efter opslaget.
Facebook: samme tekst, men CTA med klikbart link `https://webleads.dk/?utm_source=facebook&utm_medium=social&utm_campaign=opslag` (+ `#kontakt`, `#pris`, `#tilvalg` eller `#teamet`) og 2–3 hashtags i selve teksten.
Reels: kortere tekst end opslaget med samme nummer, samme CTA som Instagram. Facebook-teksten bruger `utm_campaign=reel`.
Karruseller: skriv "Swipe og se det hele." på Instagram. På Facebook bliver billederne vist som et album, så skriv "Se dem alle på billederne." i stedet.

## Kalenderen

Kolonner: `ID | Dato | Tid | Type | Kanal | Medie-URL | Tekst Instagram | Tekst Facebook | Status | Postet | Post-ID | Note | Tidspunkt (auto) | Første kommentar`

- Én ting pr. tirsdag. Et nyt nummer giver to rækker: `opslag-NN` på opslagsugens tirsdag og `reel-NN` 21 dage senere.
- `Dato` som `2026-11-10` (altid en tirsdag, uden apostrof, så den bliver en dato, som kolonne M regner med), `Tid` som `10:00`. `Tid` skal altid være `10:00`, også for reels (kolonnen har en rulleliste med kun den tid). Skriv den som tekst: `'10:00`.
- `Type`: `Opslag`, `Karrusel` eller `Reel`. `Kanal`: `Instagram + Facebook` (også for reels; de går ud som reel på begge). `Instagram` eller `Facebook` alene virker også.
- `Medie-URL`: ét link til et opslag (PNG/JPG) eller en reel (MP4). For en karrusel: 2–10 JPG-links, ét pr. linje i samme celle (Instagram tager kun JPG i karruseller).
- `Første kommentar` (N): hashtags, som Make poster som første kommentar på Instagram. Lad den være tom, hvis der ikke skal være en kommentar.
- `Status`: `Klar` (Make poster, når tidspunktet er nået) · `Sender` (Make er i gang, eller det fejlede midtvejs) · `Postet` · `Fejl` · `Pause` (springes over).
- Skriv aldrig i kolonne M. Den er en formel. Skriv A–L og N hver for sig.
- Find første tomme række ud fra kolonne A og skriv dér (ikke append, formlen i M fylder kolonnen).
- Regnearket er dansk: formler bruger semikolon og danske funktionsnavne.

## CSS-videoerne

Ni reels, der forklarer Webleads Shopping (vores gratis CSS) til webshops, der kører Google Ads. Én om ugen, tirsdag kl. 10.00, på samme måde som de andre reels.

| Dato | ID | Video | Fil i `brand/social/stories/` |
|---|---|---|---|
| 5/1 2027 | `css-01` | Annoncen | `css-01-annoncen.mp4` |
| 12/1 2027 | `css-04` | Find forskellen | `css-04-find-forskellen.mp4` |
| 19/1 2027 | `css-07` | Kassebonen | `css-07-kassebonen.mp4` |
| 26/1 2027 | `css-10` | Bomvejen | `css-10-bomvejen.mp4` |
| 2/2 2027 | `css-06` | Afgangstavlen | `css-06-afgangstavlen.mp4` |
| 9/2 2027 | `css-09` | Koden | `css-09-koden.mp4` |
| 16/2 2027 | `css-03` | Pizzabuddet | `css-03-pizzabuddet.mp4` |
| 23/2 2027 | `css-08` | Chatten | `css-08-chatten.mp4` |
| 2/3 2027 | `css-02` | Papirklip | `css-02-papirklip.mp4` |

- `Type` er `Reel`, `Kanal` er `Instagram + Facebook`, og teksterne står i `brand/social/posts/TEKSTER.md` og i kalenderen.
- Link: `shopping.webleads.dk/webshops` skrevet ud på Instagram, og med `utm_source=facebook&utm_medium=social&utm_campaign=reel&utm_content=css-NN` på Facebook.
- Ord og tal følger `scripts/services/showcase/google-css-fakta.md`. Står der 25% i teksten, står skønnet der også.
- Filerne er H.264 på højst 5 Mbit/s med AAC-lyd på 128 kbit/s, som Instagram vil have det. Første billede er omslaget på Instagram.
- Stemmerne er lavet med AI. Det står i teksten og i filens egne oplysninger (IPTC DigitalSourceType). Instagram vil have sit AI-mærke på en reel med en AI-stemme, der lyder ægte, og kan ellers vise den til færre. Make kan ikke sætte mærket, så det gøres i appen, når reelen er gået ud.
- Make læser højst 10 rækker med status `Klar` ad gangen, og det er de øverste. Hold derfor `Klar`-rækkerne i datorden, og læg ikke flere end 10 klar.

## Begrænsninger

Instagrams API kan ikke lave stories, link-stickers eller musik fra Instagrams bibliotek. Reels skal være 9:16 og 3–90 sek. for at kunne gå ud på Facebook. Derfor bliver de animerede videoer lagt op som reels (kun under Reels-fanen, ikke i gitteret). Vil du have dem som story med link-sticker, skal det gøres i appen.
