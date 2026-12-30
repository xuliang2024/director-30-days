// Shared by the React player, interactive canvas rounds, and the first-day frames.
// Keep playback in the click handler so mobile browsers retain the user gesture.
class WatchCard extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return
    this.innerHTML = `
      <section class="watch-brief">
        <div class="watch-kicker">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
          </svg>
          <span>看片任务</span><i></i><span class="watch-label"></span>
        </div>
        <h2 class="watch-question"></h2>
        <p class="watch-hint"></p>
        <div class="watch-buttons">
          <button type="button" class="watch-start" id="start">
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20"><path fill="currentColor" d="M4 3.3Q4 1.5 5.6 2.4L17 9Q18.5 10 17 11L5.6 17.6Q4 18.5 4 16.7Z"/></svg>
            <span></span>
          </button>
          <button type="button" class="watch-secondary" hidden></button>
        </div>
      </section>
      <div class="watch-cue" tabindex="-1" hidden><b>留意</b><span></span></div>`
  }

  prepare({ label, question, hint, action, onPlay, alternative, onReview, reminder }) {
    this.hidden = false
    const brief = this.querySelector('.watch-brief'),
      cue = this.querySelector('.watch-cue')
    brief.hidden = false
    cue.hidden = true
    this.querySelector('.watch-label').textContent = label
    this.querySelector('.watch-question').textContent = question
    this.querySelector('.watch-hint').textContent = hint
    this.querySelector('.watch-start span').textContent = action
    const begin = (fn) => {
      this.remind(reminder || question)
      fn()
      cue.focus({ preventScroll: true })
      // In a nested lesson the bottom controls can otherwise fall below the mobile nav.
      this.scrollIntoView({ block: 'start', behavior: 'instant' })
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
