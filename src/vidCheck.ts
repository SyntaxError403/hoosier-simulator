import './vidCheck.css'

/** A fictional prop inspection. Never requests identity information or device access. */
export function vidCheck(onApprove: () => void, onEject: () => void) {
  const params = new URLSearchParams(location.search)
  let nextAllowed = false
  let open = false
  let timer = 0
  const panel = document.createElement('dialog')
  panel.className = 'vid-check'
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-label', 'Mike’s fictional ID check')
  panel.innerHTML = `<div class="vid-check-card"><small>THE VID · DOOR CHECK</small><h2>Mike needs a look.</h2><p>“ID out. Hold it steady while I check it.”</p><div class="vid-prop"><b>INDIANA · GAME ID</b><strong>CAMPUS VISITOR</strong><span>AGE 23 · VALID THROUGH 2030</span><span>SIM-1980-072 · FICTIONAL PROP</span><i></i></div><p class="vid-status" role="status" aria-live="polite">Present your fictional game ID to Mike.</p><progress max="6" value="0" aria-label="ID inspection progress"></progress><p class="vid-note">Game prop only. No real ID, personal information, or camera needed.</p><button type="button">Present game ID</button></div>`
  document.body.append(panel)
  const button = panel.querySelector('button')!
  const status = panel.querySelector<HTMLElement>('.vid-status')!
  const progress = panel.querySelector('progress')!
  let result: 'ready' | 'scanning' | 'approved' | 'denied' = 'ready'
  const stages = [
    'Reading card number and printed details…',
    'Checking date of birth · age 23 confirmed.',
    'Checking expiration · card is current.',
    'Inspecting portrait and holographic seal…',
    'Comparing barcode and printed record…',
    'Mike is making the final call…',
  ]
  panel.oncancel = () => {
    if (open) onEject()
  }
  button.onclick = () => {
    if (result === 'approved' || result === 'denied') {
      window.clearTimeout(timer)
      panel.close()
      open = false
      if (result === 'approved') onApprove()
      else onEject()
      return
    }
    result = 'scanning'
    button.disabled = true
    panel.classList.add('scanning')
    let i = 0
    status.textContent = stages[0]
    timer = window.setInterval(() => {
      progress.value = ++i
      if (i < stages.length) {
        status.textContent = stages[i]
        return
      }
      window.clearInterval(timer)
      const deny = !nextAllowed && (params.has('vidDeny') || (!params.has('study') && Math.random() < 0.2))
      nextAllowed = deny
      result = deny ? 'denied' : 'approved'
      panel.classList.remove('scanning')
      status.textContent = deny
        ? 'DENIED · Mike: “Can’t let you in this time. Back outside.”'
        : 'APPROVED · Details match. Mike: “You’re good. Grab a table.”'
      button.disabled = false
      if (deny) timer = window.setTimeout(() => button.click(), 2400)
      button.textContent = deny ? 'Head back outside' : 'Enter the Vid'
    }, 800)
  }
  return {
    show() {
      if (open) return
      open = true
      result = 'ready'
      progress.value = 0
      status.textContent = 'Present your fictional game ID to Mike.'
      button.textContent = 'Present game ID'
      button.disabled = false
      panel.showModal()
      button.focus()
    },
    hide() {
      window.clearInterval(timer)
      open = false
      panel.close()
      panel.classList.remove('scanning')
    },
  }
}
