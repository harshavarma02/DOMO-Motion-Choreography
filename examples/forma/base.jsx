import React, { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './base.css'
import { Exhibit } from './entry.jsx'

function Site() {
  const [open, setOpen] = useState(true)
  const [note, setNote] = useState(false)
  return <>
    <header>
      <b>Forma / 26</b>
      <button id="expand" aria-expanded={note} onClick={() => setNote(!note)}>Curator’s note</button>
      <button id="mount" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'} show</button>
    </header>
    <main>
      <div className="intro">
        <p>Print gallery / Vol. 03</p>
        <h1>Studies in form</h1>
        <a id="enter" href="#exhibit">Explore the editions ↓</a>
      </div>
      {note && <aside>Three experiments with repetition and negative space.</aside>}
      {open && <Exhibit />}
      <footer><a id="after" href="#enter">Back to introduction ↑</a></footer>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><Site /></StrictMode>)
