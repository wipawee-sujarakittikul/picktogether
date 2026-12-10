export const copyText = async (text: string, fallbackLabel: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    window.prompt(fallbackLabel, text)
    return false
  }
}
