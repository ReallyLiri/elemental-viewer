export const toggleTriState = (
  currentState: boolean | null
): boolean | null => {
  if (currentState === null) {
    return true
  } else if (currentState === true) {
    return false
  } else {
    return null
  }
}
