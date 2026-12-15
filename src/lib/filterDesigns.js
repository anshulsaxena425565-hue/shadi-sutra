export function filterDesigns(templates, category, style, query, sort) {
  const words = query.toLowerCase().trim().split(/\s+/)
  const list = templates.filter(t => {
    if (category !== 'All templates' && t.religion !== category) return false
    if (style !== 'All styles' && t.style !== style) return false
    const details = [t.name, t.religion, t.style, t.palette, t.tags].flat().join(' ').toLowerCase()
    return words.every(word => details.includes(word))
  })
  if (sort === 'Price: low to high') list.sort((a,b) => a.price - b.price)
  if (sort === 'Price: high to low') list.sort((a,b) => b.price - a.price)
  return list
}
