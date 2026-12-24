// Eases an element in the first time it scrolls into view.
export function reveal(node, delay = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  node.classList.add('wait')
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    io.disconnect()
    node.style.transitionDelay = delay + 'ms'
    node.classList.remove('wait')
    node.classList.add('come')
  }, { threshold: 0.12 })
  io.observe(node)
  return { destroy: () => io.disconnect() }
}
