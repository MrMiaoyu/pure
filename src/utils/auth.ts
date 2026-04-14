const TOKEN_KEY = 'token'

const isLogin = (): boolean => {
  return !!localStorage.getItem(TOKEN_KEY)
}

const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY)
}

const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token)
}

const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY)
}

export { clearToken, getToken, isLogin, setToken }
