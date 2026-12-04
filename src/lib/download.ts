export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string,
): void {
  if (typeof document === 'undefined') {
    throw new Error('Downloads are only available in the browser.')
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)

  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
}

export async function copyText(content: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(content)
    return
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard access is only available in the browser.')
  }

  const field = document.createElement('textarea')
  field.value = content
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()

  try {
    const copied = document.execCommand('copy')
    if (!copied) throw new Error('The browser rejected the copy command.')
  } finally {
    field.remove()
  }
}
