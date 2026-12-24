import React, { useLayoutEffect, useRef } from 'react'
import './entry.css'

const prints = ['Orbit', 'Interval', 'Echo']

function connect(track) {
  const stage = track.querySelector('#stage')
  const frame = track.querySelector('#window')
  const rail = track.querySelector('#rail')
  const fill = track.querySelector('#fill')
  const controller = new AbortController()
  const { signal } = controller
  const clamp = x => Math.max(0, Math.min(travel, x))
  let travel = 0, inset = 0

  function draw() {
    if (!travel) return
    const distance = clamp(inset - track.getBoundingClientRect().top)
    rail.style.transform = 'translateX(' + -distance + 'px)'
    fill.style.transform = 'scaleX(' + distance / travel + ')'
  }

  function reveal(link) {
    if (!link || !rail.contains(link)) return
    const card = link.closest('article').getBoundingClientRect()
    const start = window.scrollY + track.getBoundingClientRect().top - inset
    if (travel) {
      const center = card.left - rail.getBoundingClientRect().left + card.width / 2
      window.scrollTo(0, start + clamp(center - frame.getBoundingClientRect().width / 2))
      draw()
    } else {
      // Keep the print with its caption. If they cannot fit, protect focus.
      const room = window.innerHeight - inset
      const target = card.height <= room ? card : link.getBoundingClientRect()
      window.scrollBy(0, target.top - inset - (room - target.height) / 2)
    }
  }

  function measure() {
    // CSS decides when this layout fits, including live motion preferences.
    inset = document.querySelector('header').getBoundingClientRect().height
    const pinned = getComputedStyle(stage).position === 'sticky'
    travel = pinned ? Math.max(0, rail.getBoundingClientRect().width - frame.getBoundingClientRect().width) : 0
    track.style.height = travel ? stage.getBoundingClientRect().height + travel + 'px' : ''
    if (!travel) {
      rail.style.transform = ''
      fill.style.transform = ''
    }
    draw()
  }

  function navigate() {
    reveal(document.getElementById(location.hash.slice(1)))
  }

  const sizes = new ResizeObserver(() => {
    measure()
    if (document.activeElement.matches(':focus-visible')) reveal(document.activeElement)
  })
  for (const node of [stage, frame, rail]) sizes.observe(node)
  const content = new MutationObserver(draw)
  content.observe(track.parentElement, { childList: true })
  window.addEventListener('scroll', draw, { passive: true, signal })
  window.addEventListener('hashchange', navigate, { signal })
  window.addEventListener('load', navigate, { once: true, signal })
  rail.addEventListener('focusin', e => {
    if (e.target.matches(':focus-visible')) reveal(e.target)
  }, { signal })
  rail.addEventListener('click', e => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey &&
        e.target.closest('a')?.hash === location.hash) {
      e.preventDefault()
      navigate()
    }
  }, { signal })
  measure()
  if (document.readyState === 'complete') navigate()
  return () => {
    controller.abort()
    sizes.disconnect()
    content.disconnect()
  }
}

export function Exhibit() {
  const track = useRef(null)
  useLayoutEffect(() => connect(track.current), [])
  return <section ref={track} id="exhibit" aria-labelledby="edition-title">
    <div id="stage">
      <h2 id="edition-title">Selected editions</h2>
      <div id="meter" aria-hidden="true"><div id="fill" /></div>
      <div id="window"><div id="rail">
        {prints.map((name, i) => <article className="print" key={name}>
          <div className="art" aria-hidden="true" />
          <h3>{name}</h3>
          <a href={'#edition-' + (i + 1)} id={'edition-' + (i + 1)}><span>View {name}</span></a>
        </article>)}
      </div></div>
    </div>
  </section>
}
