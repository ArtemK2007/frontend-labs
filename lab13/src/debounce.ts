export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs = 250,
): (...args: Args) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => callback(...args), delayMs);
  };
}
