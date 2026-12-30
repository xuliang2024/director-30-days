// All three players share this question, including the two nested first-day frames.
// A nested frame sizes itself to its content, so vh inside it would grow on every resize.
class WatchCard extends HTMLElement {
  connectedCallback() {
    const host = window.frameElement?.ownerDocument.defaultView
    if (host) {
      const outer = host.frameElement?.ownerDocument.defaultView || host
      const size = () => {
        document.documentElement.style.setProperty('--view-height', outer.innerHeight + 'px')
        document.documentElement.classList.toggle('short-view', outer.innerHeight <= 490)
      }
      size()
      outer.addEventListener('resize', size)
      this.stopSizing = () => outer.removeEventListener('resize', size)
      window.addEventListener('pagehide', this.stopSizing, { once: true })
    }
    if (this.firstElementChild) return
    this.innerHTML = `
      <section class="watch-brief">
        <p class="watch-label"></p>
        <h2 class="watch-question"></h2>
        <p class="watch-hint"></p>
        <div class="watch-buttons">
          <button type="button" class="watch-start" id="start">
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20"><path fill="currentColor" d="M4 3.3Q4 1.5 5.6 2.4L17 9Q18.5 10 17 11L5.6 17.6Q4 18.5 4 16.7Z"/></svg>
            <span></span>
            <small hidden></small>
          </button>
          <button type="button" class="watch-secondary" hidden></button>
        </div>
      </section>
      <div class="watch-cue" tabindex="-1" hidden><span></span></div>`
  }

  disconnectedCallback() {
    if (this.stopSizing) {
      this.stopSizing()
      window.removeEventListener('pagehide', this.stopSizing)
    }
  }

  prepare({ label, duration, question, hint, action, onPlay, alternative, onReview, reminder }) {
    this.hidden = false
    const brief = this.querySelector('.watch-brief'),
      cue = this.querySelector('.watch-cue')
    brief.hidden = false
    cue.hidden = true
    this.querySelector('.watch-label').textContent = label
    this.querySelector('.watch-question').textContent = question
    this.querySelector('.watch-hint').textContent = hint
    this.querySelector('.watch-start span').textContent = action
    const time = this.querySelector('.watch-start small')
    time.hidden = !duration
    time.textContent = duration || ''
    const begin = (fn) => {
      this.remind(reminder || question)
      fn()
      cue.focus({ preventScroll: true })
      const stage = this.closest('[data-watch-stage]') || this
      stage.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    this.querySelector('.watch-start').onclick = () => begin(onPlay)
    const alt = this.querySelector('.watch-secondary')
    alt.hidden = !alternative
    alt.textContent = alternative || ''
    alt.onclick = alternative ? () => begin(onReview) : null
  }

  remind(text) {
    this.hidden = false
    this.querySelector('.watch-brief').hidden = true
    this.querySelector('.watch-cue span').textContent = text
    this.querySelector('.watch-cue').hidden = false
  }
}
customElements.define('watch-card', WatchCard)
