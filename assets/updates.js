'use strict'
;(() => {
  const group = document.querySelector('.switches')
  const list = document.querySelector('.notices')
  const buttons = Array.from(group.querySelectorAll('button'))
  const entries = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')))
  if (!entries.every(Boolean)) return
  function show(selected) {
    buttons.forEach((b, index) => {
      const active = b === selected
      b.setAttribute('aria-pressed', String(active))
      entries[index].classList.toggle('away', !active)
      entries[index].setAttribute('aria-hidden', String(!active))
    })
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b)))
  show(group.querySelector('[aria-pressed="true"]') || buttons[0])
  list.classList.add('is-active')
  group.hidden = false
})()
