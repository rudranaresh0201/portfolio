// Eases an element in the first time it scrolls into view.
export function reveal(node) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  node.classList.add('wait')
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    io.disconnect(); node.classList.replace('wait', 'come')
  }, { rootMargin: '0px 0px -6% 0px' })
  io.observe(node)
  return { destroy: () => io.disconnect() }
}
