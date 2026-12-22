/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-img-element -- the app has its own root layout, so leaving this page is a full load either way; the pictures are already sized WebP */
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { moonPhase, moonPath } from "@/lib/sky"

export const dynamic = "force-dynamic"

const LOG = [
  { object: "Orion Nebula", rating: 5, note: "Nebula in Orion. Grey-green wings either side of the Trapezium at 80x." },
  { object: "Saturn", rating: 4, note: "Planet in Pisces. Rings almost edge-on, Titan well to the west." },
  { object: "Double Cluster", rating: 4, note: "Open clusters in Perseus. Both fit in one binocular field." },
  { object: "Andromeda Galaxy", rating: 3, note: "Galaxy in Andromeda. Bright core, the rest lost to a gibbous Moon." },
  { object: "Albireo", rating: 5, note: "Double star in Cygnus. Gold and blue, split cleanly at 60x." },
]

const QUESTIONS = [
  ["Do I need an account for the star map?", "No. The star map opens in the browser for anyone. An account is for your log, favourites, posts and the events calendar."],
  ["Which sky does the map show?", "The one over the place you choose, at this moment. Search for a city, enter coordinates or use your own position."],
  ["Is my observing place stored?", "Only in your browser. If you use it, OpenStreetMap receives the coordinates once to name the nearest town."],
  ["Which engine draws the star map?", "Stellarium Web Engine, the open source planetarium. Object descriptions come from Wikipedia."],
  ["Does the star map work on a phone?", "Yes. Drag to look around, pinch to zoom and tap an object to read about it."],
]

function Chevron() {
  return (
    <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Logo() {
  return (
    <a className="nav__logo" href="#top"><span className="mark" data-mark="dots" aria-hidden="true" />SpaceMonkey</a>
  )
}

function SiteNav() {
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Skip to content</a>
        <Logo />
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <a className="nav__link" href="#map">Product <Chevron /></a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">At the telescope</p>
                  <a href="#map">Star map<span>The sky over any place</span></a>
                  <a href="#red-light">Red light<span>Keeps your eyes dark-adapted</span></a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Between nights</p>
                  <a href="#log">Observing log<span>What you saw, dated and rated</span></a>
                  <a href="#moon">Moon calendar<span>Every night by its Moon</span></a>
                </div>
                <a className="menu-card span-3 start-10" href="#red-light">
                  <div className="panel"><img className="frame__img" src="/img/map-red.webp" width={942} height={1062} loading="lazy" alt="The star map in red light" /></div>
                  <span className="t-card">Red light</span>
                  <span className="t-small muted">The whole app in one colour</span>
                </a>
              </div>
            </div>
          </div>
          <div className="nav__item"><a className="nav__link" href="#log">Log</a></div>
          <div className="nav__item"><a className="nav__link" href="#moon">Moon</a></div>
          <div className="nav__item"><a className="nav__link" href="#questions">Questions</a></div>
        </nav>
        <div className="nav__actions">
          <a className="nav__link" href="/auth">Sign in</a>
          <a className="btn btn--primary" href="/map">Open the star map</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}

/** The next thirty nights, from tonight, each with the Moon it will really have. */
function MoonRow({ from }: { from: Date }) {
  const nights = Array.from({ length: 30 }, (_, i) => new Date(from.getTime() + i * 86_400_000))
  return (
    <div className="moons fill" role="img" aria-label={`The Moon on each of the next thirty nights, starting with a ${moonPhase(from).name.toLowerCase()} tonight`}>
      {nights.map((night, i) => (
        <span key={i} className={i === 0 ? "is-today" : undefined}>
          <svg viewBox="-11 -11 22 22" aria-hidden="true">
            <circle className="shade" r="10" />
            <path className="lit" d={moonPath(night)} />
          </svg>
          {night.getUTCDate()}
        </span>
      ))}
    </div>
  )
}

export default async function LandingPage() {
  const session = await getServerSession(authOptions)
  if (session?.user) redirect("/home")

  return (
    <>
      {/* kind: software. deal: card-pastels (black and magenta on paper, the inks of a printed star chart), funnel, hero split,
          nav-mega, footer-dark, close-type, dark-band, buttons arrow, mark dots, ground sand, letters-assemble, line-carries-colour */}
      <SiteNav />
      <main id="top">
        <section className="hero hero--split" data-enter="" aria-labelledby="hero-h">
          <div className="wrap"><div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <h1 id="hero-h">Star map and log for stargazers</h1>
              <p className="hero__lead">See the real sky over any place on Earth, tap a star to learn its name, and log what you saw. 6 sky layers, no account needed.</p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/map">Open the star map</a>
                <a className="btn btn--secondary" href="#log">See the log</a>
              </div>
            </div>
            <div className="hero__media span-6 start-7">
              <img src="/img/sky-orion-tall.webp" width={1140} height={1290} alt="Orion, Lepus and Canis Major over New York, drawn by the star map" fetchPriority="high" data-source="client" data-subject="the app's own sky" />
            </div>
          </div></div>
        </section>

        <section className="section" id="map" aria-labelledby="map-h">
          <div className="wrap">
            <div className="grid">
              <h2 id="map-h" className="span-5">Tap any star and read about it</h2>
              <p className="t-lead span-6 start-7">Pick a place and the map turns to its sky. Select Sirius and you get its distance, brightness and position, with a short description from Wikipedia. Keep it as a favourite for next time.</p>
            </div>
            <div className="app-shot fill">
              <picture>
                <source media="(max-width: 639px)" srcSet="/img/map-app-phone.webp" />
                <img src="/img/map-app.webp" width={1920} height={828} loading="lazy" alt="The star map over New York with Sirius selected: a star of magnitude -1.44" data-source="client" data-subject="the star map" />
              </picture>
            </div>
          </div>
        </section>

        <section className="section" id="log" aria-labelledby="log-h">
          <div className="wrap">
            <div className="grid">
              <div className="span-5 stack-5">
                <h2 id="log-h">An observing log beside the star map</h2>
                <p className="t-lead">Name it, rate how well you saw it, add a note. Post the good nights to a community and compare.</p>
                <a className="link" href="/auth">Start your log</a>
              </div>
              <div className="log span-6 start-7" role="img" aria-label="Five entries in an observing log, from the Orion Nebula to Albireo">
                {LOG.map((entry) => (
                  <div className="log__row" key={entry.object}>
                    <b>{entry.object}</b>
                    <span className="mag">
                      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n > entry.rating ? "off" : undefined} style={{ width: 5 + n * 3, height: 5 + n * 3 }} />)}
                    </span>
                    <p>{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="moon" aria-labelledby="moon-h">
          <div className="wrap">
            <div className="grid">
              <h2 id="moon-h" className="span-5">Plan the month by its Moon</h2>
              <p className="t-lead span-6 start-7">A full Moon washes out galaxies; a new one leaves them alone. The events calendar draws the Moon on every night, and the Tonight page tells you when it gets properly dark.</p>
            </div>
            <MoonRow from={new Date()} />
          </div>
        </section>

        <section className="section" data-moment="letters-assemble" aria-labelledby="statement-h">
          <div className="wrap">
            <h2 id="statement-h" className="mo-la__type">Stars first, screen second</h2>
            <p className="mo-la__sub">Ten minutes on the map, then two hours at the eyepiece. The log can wait until you are back indoors.</p>
          </div>
        </section>

        <section className="section ground-inverse" id="red-light" data-moment="line-carries-colour" data-moment-opts='{"from": "base"}' aria-labelledby="red-h">
          <div className="wrap">
            <div className="grid fill">
              <div className="span-5 stack-5">
                <h2 id="red-h">Red light for the star map</h2>
                <p className="t-lead">Eyes take about half an hour to adapt to the dark, and one white screen undoes it. Switch to red light and the whole app turns a single red, the map included.</p>
              </div>
              <div className="red-shot span-6 start-7">
                <img src="/img/map-red.webp" width={942} height={1062} loading="lazy" alt="The star map in red light, with Orion and Sirius" data-source="client" data-subject="red light" />
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="questions" aria-labelledby="questions-h">
          <div className="wrap">
            <div className="grid">
              <div className="span-5 questions__side">
                <h2 id="questions-h">Questions about the star map</h2>
                <img src="/img/sky-close.webp" width={1500} height={1500} loading="lazy" alt="Orion's belt and sword, close up on the star map" data-source="client" data-subject="the app's own sky" />
              </div>
              <div className="faq span-6 start-7">
                {QUESTIONS.map(([question, answer]) => (
                  <div className="faq__item" key={question}><h3>{question}</h3><p>{answer}</p></div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">See what is up tonight</h2>
              <p>The map opens in your browser. Nothing to install.</p>
            </div>
            <a className="btn btn--primary btn--xl btn--wide" href="/map">Open the star map</a>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-4 stack-4">
                <Logo />
                <p className="footer__lede">A star map, an observing log and communities for stargazers.</p>
              </div>
              <div className="span-2 start-7 footer__col"><h3>Product</h3><ul><li><a href="#map">Star map</a></li><li><a href="#log">Observing log</a></li><li><a href="#red-light">Red light</a></li></ul></div>
              <div className="span-2 footer__col"><h3>Community</h3><ul><li><a href="/search">Find people</a></li><li><a href="/community">Read posts</a></li><li><a href="/events">Sky events</a></li></ul></div>
              <div className="span-2 footer__col"><h3>Account</h3><ul><li><a href="/auth">Sign in</a></li><li><a href="#questions">Questions</a></li></ul></div>
            </div>
            <div className="footer__legal"><span>&copy; 2026 SpaceMonkey</span></div>
          </div>
        </div>
      </footer>
    </>
  )
}
