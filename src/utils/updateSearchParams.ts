export function updateSearchParams(update: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search)
  update(params)
  const query = params.toString()
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
  )
}
