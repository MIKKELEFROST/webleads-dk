// /viden/historien-om-google-css: the history of Google CSS, from Froogle to the EU case, the CSS scheme,
// the court cases and the DMA. Build: node scripts/services/build.mjs google-css-historie
//
// Every fact here is checked against the sources listed at the bottom of the page (Commission and Court
// press releases, Google's own help pages, Search Central). Follow scripts/services/showcase/google-css-fakta.md
// word for word: no free listings, no Shopping tab, no other real CSS providers or shops by name, the 20%
// only next to the estimate sentence. When something new happens, add it to the chapter, the timeline and
// the sources, and move UPDATED.
// Styles: assets/css/show/google-css-historie.css. Behaviour (the contents list follows the reader):
// assets/js/show/google-css-historie.js.

const UPDATED = ['2026-12-08', '8. december 2026'];
const PUBLISHED = '2026-12-08';

// The chapters, in order: [id, heading, body]. The number in front of each heading comes from the order.
const CHAPTERS = [
  ['hvad-er-en-css', 'Hvad er en CSS?', `
        <p>CSS står for Comparison Shopping Service, på dansk en prissammenligningstjeneste. I Danmark bliver Shopping-annoncer på Google altid sat ind gennem en CSS. Har butikken ikke valgt en anden, er det Googles egen CSS, Google Shopping.</p>
        <p>Du kan se det på annoncen. Under butikkens navn, pris, levering og bedømmelse står en lille linje: »Af Google«, eller »Af« og navnet på en anden CSS. Billede, titel og pris ser ens ud. Den linje er den eneste synlige forskel.</p>
        <figure class="art-ad" aria-label="To ens Shopping-annoncer, der kun er forskellige i den sidste linje">
          <span class="tag-eks">Eksempel</span>
          <div class="art-ad__row">
            <div class="art-ad__card" aria-hidden="true">
              <span class="art-ad__img">👟</span>
              <b>Løbesko, let model</b>
              <span class="art-ad__price">899 kr.</span>
              <span class="art-ad__shop">Din webshop</span>
              <span class="art-ad__meta">Levering 1–2 dage · ★★★★★ (128)</span>
              <span class="art-ad__by">Af Google</span>
            </div>
            <div class="art-ad__card is-b" aria-hidden="true">
              <span class="art-ad__img">👟</span>
              <b>Løbesko, let model</b>
              <span class="art-ad__price">899 kr.</span>
              <span class="art-ad__shop">Din webshop</span>
              <span class="art-ad__meta">Levering 1–2 dage · ★★★★★ (128)</span>
              <span class="art-ad__by">Af Webleads Shopping</span>
            </div>
          </div>
          <figcaption>Samme annonce, to CSS’er. Kun den sidste linje viser, hvem der har sat den ind.</figcaption>
        </figure>
        <p>At det er sådan, skyldes en sag, der begyndte for mere end 20 år siden. Her er den fra start til slut.</p>`],

  ['froogle', '2002–2008: Froogle, Googles første prissammenligning', `
        <p>Google lancerede sin produktsøgning i USA i december 2002 under navnet Froogle, et ordspil på det engelske frugal (sparsommelig). Butikkernes produkter kom gratis med, og man kunne søge efter en vare og sammenligne priser.</p>
        <p>I 2004 kom Froogle til Europa. Her fandtes der allerede mange prissammenligningstjenester, og Froogle fik svært ved at slå igennem. EU-Kommissionen citerer et internt Google-dokument fra 2006 for sætningen »Froogle simply doesn’t work«: Froogle virker simpelthen ikke.</p>
        <p>Tjenesten skiftede navn til Google Product Search, i USA i 2007 og i Europa i 2008.</p>`],

  ['google-rykker-op', '2008–2013: Google rykker sin egen tjeneste op', `
        <p>Fra 2008 ændrede Google strategi i Europa, skriver EU-Kommissionen. I stedet for at gøre sin prissammenligning bedre end konkurrenternes brugte Google sin plads som den dominerende søgemaskine. Det skete på to måder:</p>
        <ul>
          <li><strong>Googles egen tjeneste kom øverst.</strong> Når du søgte efter et produkt, viste Google sin egen prissammenligning øverst eller tæt på toppen, i bokse med billeder og priser.</li>
          <li><strong>Konkurrenterne røg ned.</strong> De andre prissammenligningstjenester stod som almindelige blå links, og Googles algoritmer skubbede dem ned. Selv den bedst placerede konkurrent stod i gennemsnit først på side fire. Googles egen tjeneste var ikke omfattet af de algoritmer.</li>
        </ul>
        <p>Det betød meget, for næsten ingen bladrer om på side to. Ifølge Kommissionen får de ti øverste resultater på side 1 tilsammen ca. 95% af klikkene, mens det første resultat på side 2 kun får ca. 1%.</p>
        <p>Google begyndte i Tyskland og Storbritannien i januar 2008. Frankrig fulgte i 2010, Italien, Holland og Spanien i 2011 og Tjekkiet i februar 2013. I november 2013 kom Danmark med, sammen med Østrig, Belgien, Norge, Polen og Sverige.</p>
        <div class="art__fact">
          <strong>45×</strong>
          <p>Så meget steg trafikken til Googles egen prissammenligning i Storbritannien. I Tyskland steg den 35 gange. Nogle konkurrenter mistede fra den ene dag til den anden 85% af trafikken i Storbritannien, op til 92% i Tyskland og 80% i Frankrig.</p>
        </div>
        <p>Samtidig skiftede Google forretningsmodel. I 2012 blev Google Product Search til Google Shopping i USA, og nu kom kun butikker med, der betalte. I Europa har tjenesten heddet Google Shopping siden 2013.</p>`],

  ['klagerne', '2010–2016: Klagerne og EU’s undersøgelse', `
        <p>Konkurrenterne klagede, blandt de første en britisk og en tysk prissammenligningstjeneste. I november 2010 åbnede EU-Kommissionen en undersøgelse af, om Google misbrugte sin dominerende stilling i søgning.</p>
        <p>Sagen trak ud i årevis. Kommissionen sendte sine formelle klagepunkter til Google i april 2015 og igen i juli 2016. Undervejs analyserede den 5,2 terabyte faktiske søgeresultater fra Google, ca. 1,7 mia. søgninger, og sendte spørgeskemaer til flere hundrede virksomheder.</p>`],

  ['boeden', '27. juni 2017: Rekordbøden', `
        <p>Den 27. juni 2017 kom afgørelsen: Google havde misbrugt sin dominerende stilling som søgemaskine ved at give sin egen prissammenligning en ulovlig fordel. Bøden var på 2.424.495.000 euro, ca. 18 mia. kr. Den blev regnet ud fra Googles omsætning på prissammenligning i de 13 lande, sagen gjaldt. Danmark var et af dem.</p>
        <blockquote class="art__quote">
          <p>»Google har misbrugt sin dominans som søgemaskine ved at fremhæve sin egen prissammenligning i søgeresultaterne og skubbe konkurrenternes ned.«</p>
          <cite>Margrethe Vestager, EU’s konkurrencekommissær, 27. juni 2017 (oversat)</cite>
        </blockquote>
        <p>Bøden fik overskrifterne, men kravet var vigtigere. Google skulle stoppe inden for 90 dage og give konkurrerende prissammenligningstjenester samme behandling som sin egen: de samme metoder til at placere og vise dem på søgesiden. Ellers kunne Google få tvangsbøder på op til 5% af moderselskabet Alphabets gennemsnitlige daglige omsætning på verdensplan.</p>
        <p>Kommissionen bestemte ikke, hvordan Google skulle gøre det. Det var Googles eget ansvar at finde en løsning.</p>`],

  ['css-ordningen', 'Efter 2017: Sådan opstod CSS-ordningen', `
        <p>Fristen udløb den 28. september 2017, og Googles løsning blev en auktion. Konkurrerende prissammenligningstjenester kunne nu byde på pladserne i Shopping-feltet på søgesiden, og Google Shopping skulle byde i den samme auktion. Google sagde selv, at Google Shopping ville »konkurrere på lige vilkår og fungere, som om det var en separat virksomhed«. Alle CSS’er kan byde for de butikker, de repræsenterer, og annoncerne vises i det samme Shopping-felt.</p>
        <p>Det er derfor, der står »Af Google« eller »Af« og en anden CSS under annoncerne. Og det er derfor, du som butik kan vælge, hvilken CSS der sætter dine annoncer ind. Ifølge Google sætter over 700 CSS-grupper i dag annoncer ind.</p>
        <p>For butikken ligger forskellen i buddet. Googles egen CSS trækker en margin fra dit bud, før det kommer med i auktionen. Med en anden CSS tæller hele buddet. Hvor stor er marginen? Op til 20%. Google oplyser ikke marginens størrelse; 20% er branchens skøn.</p>
        <p>Ikke alle var tilfredse. Flere konkurrenter mente, at løsningen ikke gav reel lige behandling, og kritikken har fulgt ordningen siden.</p>`],

  ['retssagerne', '2021–2024: Google taber i retten', `
        <p>Google ankede afgørelsen. Den 10. november 2021 gav EU-Retten Kommissionen ret på de fleste punkter og fastholdt bøden. Google fik kun medhold i én del: Det var ikke bevist, at praksis havde skadet konkurrencen på selve markedet for almindelig søgning.</p>
        <p>Google ankede igen, nu til EU-Domstolen. Den 10. september 2024 afviste Domstolen anken. Dermed var sagen endelig, næsten 14 år efter at Kommissionen åbnede den.</p>
        <p>Domstolen slog fast, at det ikke er ulovligt at være dominerende, og at det heller ikke altid er ulovligt at favorisere sine egne produkter. Men i denne sag var Googles adfærd diskriminerende og lå uden for almindelig konkurrence på ydelser.</p>`],

  ['erstatning', 'Erstatning: Konkurrenterne kræver penge', `
        <p>Allerede i 2017 skrev Kommissionen, at virksomheder, der var ramt, kunne kræve erstatning ved domstolene i EU-landene. Det har flere gjort, og sagerne bygger på afgørelsen fra 2017.</p>
        <ul>
          <li><strong>November 2025, Berlin:</strong> En tysk domstol gav to tyske prissammenligningstjenester omkring 570 mio. euro i erstatning tilsammen. Google har sagt, at selskabet anker.</li>
          <li><strong>Juli 2026, Stockholm:</strong> En svensk domstol gav en svensk prissammenligningstjeneste omkring 1,7 mia. euro.</li>
          <li><strong>Flere sager kører,</strong> blandt andet i Italien og Holland.</li>
        </ul>`],

  ['dma', '2023–2026: Nye regler og en ny bøde', `
        <p>Mens retssagerne kørte, fik EU en ny lov: Digital Markets Act, DMA. Den gælder for de største digitale platforme, som EU kalder gatekeepere. Den 6. september 2023 udpegede Kommissionen blandt andre Alphabet, Googles moderselskab, og fra marts 2024 skulle reglerne overholdes. En af dem lyder: En gatekeeper må ikke rangere sine egne tjenester højere end tilsvarende tjenester fra andre.</p>
        <p>Kommissionen åbnede en undersøgelse af Google Søgning i marts 2024 og kom med sin foreløbige vurdering i marts 2025. Den 23. juli 2026 kom afgørelsen: Google favoriserede stadig sine egne tjenester, blandt andet shopping, hoteller, transport og sport, ved at vise dem øverst eller med flere billeder og filtre end konkurrenternes. Bøden var på 460 mio. euro, og Google skulle bringe overtrædelsen til ophør inden for 60 dage. Samme dag fik Google en bøde på 430 mio. euro i en anden DMA-sag om Google Play.</p>
        <p>Den 8. september 2026 begyndte Google at vise visse søgninger anderledes i EØS. Ifølge Googles egen dokumentation kan en produktsøgning nu vise et felt med resultater fra flere sammenligningstjenester, også CSS’er, og et felt med butikker direkte. Google kalder dem aggregator- og leverandørfunktionen. Shopping-annoncerne bliver stadig sat ind gennem en CSS.</p>`],

  ['din-webshop', 'Hvad betyder det for din webshop i dag?', `
        <p>Kort sagt: Du kan selv vælge, hvem der sætter dine Shopping-annoncer ind.</p>
        <ul>
          <li><strong>Vælger du ikke selv,</strong> er det Googles egen CSS. Den trækker en margin fra dit bud, før det kommer med i auktionen.</li>
          <li><strong>Med Webleads Shopping tæller hele buddet.</strong> Det samme klik kan blive billigere, eller du kan få flere klik for samme budget, eller lidt af begge. Auktionen sætter stadig prisen, så hvor meget du får ud af det, afhænger af auktionen.</li>
          <li><strong>Dine kampagner kører videre.</strong> Annoncer, kampagner og budget er dine egne, og du betaler stadig Google for klikkene. Dit bureau kan fortsætte som i dag.</li>
          <li><strong>Webleads Shopping er gratis.</strong> Der er intet abonnement og intet gebyr pr. klik.</li>
          <li><strong>Under dine annoncer</strong> står der »Af Webleads Shopping« i stedet for »Af Google«.</li>
        </ul>
        <div class="art__cta">
          <div>
            <h3>Vil du se, hvad et skifte kan betyde for dig?</h3>
            <p>Læs om Google CSS hos Webleads, eller skriv til os, så kigger vi på dine Shopping-annoncer.</p>
          </div>
          <div class="art__cta-btns">
            <a class="btn btn--accent" href="/services/google-css" data-magnet data-event="Artikel: Læs om Google CSS">Læs om Google CSS →</a>
            <a class="art__cta-link" href="#kontakt" data-event="Artikel: Skriv til os">Skriv til os</a>
          </div>
        </div>`]
];

// Short facts for the band under the heading
const STATS = [
  ['Side 4', 'Her stod den bedst placerede konkurrent i gennemsnit i Googles søgning.'],
  ['2,42 mia. €', 'Bøden fra EU-Kommissionen i 2017. Det svarer til ca. 18 mia. kr.'],
  ['2010–2024', 'Fra EU åbnede sagen, til EU-Domstolen gjorde den endelig.']
];

// The timeline: [date, text, key]
const TIMELINE = [
  ['Dec. 2002', 'Google lancerer Froogle i USA.'],
  ['2004', 'Froogle kommer til Europa.'],
  ['Jan. 2008', 'Google begynder at rykke sin egen prissammenligning op og konkurrenterne ned, først i Tyskland og Storbritannien.'],
  ['Nov. 2010', 'EU-Kommissionen åbner en undersøgelse efter klager fra konkurrenter.'],
  ['2012–2013', 'Tjenesten bliver til Google Shopping, og kun butikker, der betaler, kommer med. I Europa hedder den Google Shopping fra 2013.'],
  ['Nov. 2013', 'Praksis når Danmark.'],
  ['2015–2016', 'Kommissionen sender sine formelle klagepunkter til Google i april 2015 og juli 2016.'],
  ['27. juni 2017', 'Google får en bøde på 2,42 mia. euro og 90 dage til at give konkurrenterne samme behandling.', true],
  ['Sep. 2017', 'Fristen udløber, og CSS-ordningen starter. Andre CSS’er kan nu byde på Shopping-annoncerne i samme auktion som Google Shopping.', true],
  ['10. nov. 2021', 'EU-Retten fastholder bøden.'],
  ['6. sep. 2023', 'Alphabet bliver udpeget som gatekeeper under DMA. Reglerne gælder fra marts 2024.'],
  ['10. sep. 2024', 'EU-Domstolen afviser Googles anke. Sagen er endelig.', true],
  ['Nov. 2025', 'En domstol i Berlin giver to tyske prissammenligningstjenester erstatning.'],
  ['23. juli 2026', 'Google får en DMA-bøde på 460 mio. euro for at favorisere sine egne tjenester i søgningen.', true],
  ['Juli 2026', 'En domstol i Stockholm giver en svensk prissammenligningstjeneste erstatning.'],
  ['8. sep. 2026', 'Google ændrer visse søgninger i EØS med nye felter, hvor sammenligningstjenester og CSS’er kan komme med.']
];

const FAQS = [
  ['Hvorfor står der »Af Google« under Shopping-annoncer?', 'Fordi Googles egen CSS, Google Shopping, har sat annoncen ind. Siden 2017 kan andre CSS’er også sætte Shopping-annoncer ind, og så står deres navn der i stedet, for eksempel »Af Webleads Shopping«.'],
  ['Er CSS-ordningen et krav fra EU?', 'Ikke direkte. EU krævede i 2017, at Google behandlede konkurrerende prissammenligningstjenester lige så godt som sin egen. Hvordan det skulle ske, var op til Google. CSS-ordningen er Googles løsning.'],
  ['Hvor stor er marginen hos Googles egen CSS?', 'Googles egen CSS trækker en margin fra dit bud, før det kommer med i auktionen. Branchen regner med op til 20%. Google oplyser ikke marginens størrelse; 20% er branchens skøn.'],
  ['Gælder det også i Danmark?', 'Ja. Danmark var et af de 13 lande i EU-sagen. I Danmark bliver Shopping-annoncer på Google altid sat ind gennem en CSS, og du kan selv vælge hvilken.'],
  ['Er sagen slut?', 'Sagen fra 2017 er endelig efter EU-Domstolens dom i september 2024. Men erstatningssagerne kører stadig, og efter de nye DMA-regler fik Google en ny bøde i juli 2026.'],
  ['Hvad koster det at bruge Webleads Shopping?', 'Ingenting. Der er intet abonnement og intet gebyr pr. klik. Dit annoncebudget betaler du som i dag direkte til Google.', ['/services/google-css', 'Læs om Google CSS']]
];

const SOURCES = [
  ['EU-Kommissionen: Bøden til Google for at favorisere sin egen prissammenligning, 27. juni 2017 (IP/17/1784)', 'https://ec.europa.eu/commission/presscorner/detail/en/ip_17_1784'],
  ['EU-Domstolen: Dommen i sag C-48/22 P, Google og Alphabet mod Kommissionen, 10. september 2024', 'https://curia.europa.eu/jcms/upload/docs/application/pdf/2024-09/cp240135en.pdf'],
  ['EU-Kommissionen: Seks gatekeepere udpeget under DMA, 6. september 2023', 'https://digital-markets-act.ec.europa.eu/commission-designates-six-gatekeepers-under-digital-markets-act-2023-09-06_en'],
  ['EU-Kommissionen: Bøder på 890 mio. euro til Google efter DMA, 23. juli 2026', 'https://digital-strategy.ec.europa.eu/en/news/commission-fines-google-eu890-million-breaches-digital-markets-act'],
  ['Google Merchant Center Hjælp: Om annoncering med CSS’er', 'https://support.google.com/merchants/answer/12653197'],
  ['Google: Supporting a dynamic online shopping industry in Europe', 'https://blog.google/company-news/inside-google/around-the-globe/google-europe/supporting-a-dynamic-online-shopping-industry-in-europe/'],
  ['Google Search Central: Regionale forskelle i søgningen (aggregator- og leverandørfunktionen)', 'https://developers.google.com/search/docs/appearance/aggregator-features'],
  ['Search Engine Land: Google Product Search bliver til Google Shopping, 31. maj 2012', 'https://searchengineland.com/google-product-search-to-become-google-shopping-use-pay-to-play-model-122959'],
  ['Fortune (Reuters): Google åbner Shopping-auktionen for konkurrenterne, 27. september 2017', 'https://fortune.com/2017/09/27/google-antitrust-fines-europe/'],
  ['Euronews: Googles konkurrenter kræver erstatning, 28. juli 2026', 'https://euronews.com/next/2026/07/28/google-rivals-in-europe-line-up-for-damages-after-record-eu-fine']
];

export default function ({ lib, data, showcase }) {
  const { esc, faq, contact, faqLd, ORG } = lib;
  const own = showcase('google-css-historie');
  const u = `${data.SITE}/viden/historien-om-google-css`;
  const title = 'Historien om Google CSS: fra Froogle til EU-dom · Webleads';
  const description = 'Hvorfor står der »Af Google« under Shopping-annoncer, og hvorfor kan du vælge en anden CSS? Hele historien fra Froogle i 2002 til EU’s bøde, dommen i 2024 og DMA i 2026.';
  const h1 = 'Historien om Google CSS';

  // Reading time from the words in the chapters (about 200 words a minute)
  const words = CHAPTERS.map(c => c[2]).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  const no = i => String(i + 1).padStart(2, '0');

  const toc = `<aside class="art__toc" aria-label="Indhold">
          <details class="art__toc-box" data-art-toc open>
            <summary>Indhold</summary>
            <ol>
              ${CHAPTERS.map(([id, h], i) => `<li><a href="#${id}" data-art-link><span>${no(i)}</span>${esc(h)}</a></li>`).join('\n              ')}
              <li><a href="#tidslinje" data-art-link><span>↓</span>Tidslinjen</a></li>
              <li><a href="#kilder" data-art-link><span>↓</span>Kilder</a></li>
            </ol>
          </details>
        </aside>`;

  const article = `<section id="artikel" class="art" data-sec="artikel">
      <header class="art__head">
        <nav class="art__crumbs" aria-label="Brødkrumme"><a href="/">Forside</a><span aria-hidden="true">/</span><a href="/services/google-css">Google CSS</a><span aria-hidden="true">/</span><span aria-current="page">Historien</span></nav>
        <div class="kicker">Viden · Google CSS</div>
        <h1 class="art__h1">${esc(h1)}. <span class="dim">Fra A til Z.</span></h1>
        <p class="art__lead">Hvorfor står der »Af Google« under en Shopping-annonce, og hvorfor kan der stå et andet navn? Svaret er en EU-sag, der varede fra 2010 til 2024. Her er hele historien, kort og uden jurasprog.</p>
        <p class="art__meta">Opdateret <time datetime="${UPDATED[0]}">${UPDATED[1]}</time> · ${minutes} min. læsning · Af Webleads</p>
      </header>

      <ul class="art__stats" aria-label="Sagen i tre tal">
        ${STATS.map(([n, t], i) => `<li data-reveal="${i}"><strong>${esc(n)}</strong><span>${esc(t)}</span></li>`).join('\n        ')}
      </ul>

      <div class="art__body">
        ${toc}
        <article class="art__text">
          <div class="art__tldr">
            <div class="kicker">Kort fortalt</div>
            <ul>
              <li>Google startede sin egen prissammenligning i 2002. Fra 2008 viste Google den øverst i søgningen i Europa og skubbede konkurrenterne langt ned.</li>
              <li>I 2017 gav EU-Kommissionen Google en bøde på 2,42 mia. euro og krævede, at Google behandlede konkurrerende prissammenligningstjenester lige så godt som sin egen.</li>
              <li>Googles svar blev CSS-ordningen. Siden da kan andre CSS’er sætte Shopping-annoncer ind, og Googles egen CSS byder i samme auktion som dem.</li>
              <li>EU-Domstolen gjorde bøden endelig i 2024. I 2026 fik Google en ny bøde efter de nye DMA-regler.</li>
              <li>For din webshop betyder det, at du selv kan vælge CSS. Googles egen CSS trækker en margin fra dit bud, før det kommer med i auktionen. Med Webleads Shopping tæller hele buddet.</li>
            </ul>
          </div>
          ${CHAPTERS.map(([id, h, body], i) => `<section class="art__ch" aria-labelledby="${id}">
        <h2 id="${id}"><span class="art__no">${no(i)}</span>${esc(h)}</h2>${body}
          </section>`).join('\n          ')}
          <section class="art__ch art__src" aria-labelledby="kilder">
            <h2 id="kilder"><span class="art__no">↓</span>Kilder</h2>
            <p>Vi har tjekket fakta i artiklen mod disse kilder. Domstolenes og Kommissionens egne tekster går forud for presseomtale.</p>
            <ol>
              ${SOURCES.map(([t, h]) => `<li><a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('\n              ')}
            </ol>
          </section>
        </article>
      </div>
    </section>`;

  const timeline = `<section id="tidslinje" class="art-tl" data-sec="tidslinje">
      <div class="sec-head" data-reveal="0">
        <div class="sec-head__title">
          <div class="kicker">Tidslinjen</div>
          <h2 class="h2">Hele sagen.<br><span class="dim">På én side.</span></h2>
        </div>
        <p class="sec-head__lead">Fra Froogle i 2002 til de nye felter i søgningen i 2026.</p>
      </div>
      <ol class="art-tl__list">
        ${TIMELINE.map(([d, t, key], i) => `<li class="art-tl__item${key ? ' is-key' : ''}" data-reveal="${i % 3}"><time>${esc(d)}</time><p>${esc(t)}</p></li>`).join('\n        ')}
      </ol>
    </section>`;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ORG,
      {
        '@type': 'Article', '@id': `${u}#artikel`, headline: 'Historien om Google CSS: fra Froogle til EU-dom og DMA', description,
        url: u, mainEntityOfPage: u, inLanguage: 'da-DK', datePublished: PUBLISHED, dateModified: UPDATED[0],
        image: `${data.SITE}/assets/og/google-css.png`, author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] },
        about: ['Comparison Shopping Service', 'Google Shopping', 'Digital Markets Act'], wordCount: words,
        citation: SOURCES.map(s => s[1])
      },
      {
        '@type': 'BreadcrumbList', '@id': `${u}#sti`, itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Forside', item: `${data.SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Google CSS', item: `${data.SITE}/services/google-css` },
          { '@type': 'ListItem', position: 3, name: 'Historien om Google CSS', item: u }
        ]
      },
      faqLd(u, FAQS)
    ]
  };

  return {
    slug: 'google-css-historie', path: 'viden/historien-om-google-css/index.html',
    p: {
      pageType: 'artikel', slug: '', title, description, url: u,
      og: '/assets/og/google-css.png', ogAlt: 'Webleads: historien om Google CSS, fra Froogle til EU-dom.',
      subject: 'Google CSS',
      msg: 'Hej, jeg har læst om Google CSS på webleads.dk og vil gerne høre, om det kan betale sig for min webshop.',
      nav: [['Services', '/#services'], ['Google CSS', '/services/google-css'], ['Tidslinje', '#tidslinje'], ['Spørgsmål', '#faq']],
      css: own.css, js: own.js, ld
    },
    main: [
      article,
      timeline,
      faq(FAQS),
      contact({ h2: 'Vil du skifte CSS?', lead: 'Fortæl os om din webshop, så ser vi, om det kan betale sig at skifte til Webleads Shopping, og svarer inden for 24 timer.', base: 'Google CSS', value: 0, placeholder: 'Hvilken webshop har du, og kører du Shopping-annoncer i dag?' })
    ]
  };
}
