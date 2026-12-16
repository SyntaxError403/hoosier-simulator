import './share.css'

export function setupSharing(reset: () => void) {
  const trigger = document.getElementById('share')!
  const panel = document.querySelector<HTMLDialogElement>('#sharePanel')!
  const caption = document.getElementById('shareCaption')!
  const copy = document.getElementById('copyCaption')!
  const label = copy.querySelector('span')!

  // Only share the public game. The current URL can contain a group invite.
  const url = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')!.content
  const facebook = new URL('https://www.facebook.com/sharer/sharer.php')
  facebook.searchParams.set('u', url)
  const x = new URL('https://x.com/intent/tweet')
  x.searchParams.set('text', caption.textContent!)
  x.searchParams.set('url', url)
  panel.querySelector<HTMLAnchorElement>('#shareFacebook')!.href = facebook.href
  panel.querySelector<HTMLAnchorElement>('#shareX')!.href = x.href

  function align() {
    const { bottom, right } = trigger.getBoundingClientRect()
    panel.style.top = bottom + 8 + 'px'
    panel.style.right = innerWidth - right + 'px'
  }
  trigger.onclick = () => {
    reset()
    label.textContent = 'Copy caption'
    align()
    panel.showModal()
  }
  window.addEventListener('resize', () => {
    if (panel.open) align()
  })
  document.getElementById('shareClose')!.onclick = () => panel.close()
  panel.onclick = event => {
    if (event.target !== panel) return
    const box = panel.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) panel.close()
  }
  // Facebook accepts a link preview but leaves its message field to the player.
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(caption.textContent!)
      label.textContent = 'Copied · Paste in Facebook'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(caption)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      label.textContent = 'Copy the selected text'
    }
  }
}
