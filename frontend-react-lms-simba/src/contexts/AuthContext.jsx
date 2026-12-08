import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/index.js'
import { onUnauthorized } from '../services/http.js'

export const AuthContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession())
  // Mode API: sesi harus dipulihkan dari /auth/me sebelum rute dilindungi dirender.
  const [ready, setReady] = useState(!authService.needsRestore)

  useEffect(() => {
    if (!authService.needsRestore) return undefined
    let alive = true
    authService.restore()
      .then((u) => { if (alive) setUser(u) })
      .catch(() => { if (alive) setUser(null) })
      .finally(() => { if (alive) setReady(true) })
    return () => { alive = false }
  }, [])

  // 401 di tengah sesi (kedaluwarsa/dinonaktifkan) → kembali ke halaman masuk.
  useEffect(() => onUnauthorized(() => { authService.clear?.(); setUser(null) }), [])

  const login = useCallback(async (identifier, password, opts) => {
    const u = await authService.login(identifier, password, opts)
    setUser(u)
    return u
  }, [])
  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const updateUser = useCallback((patch) => setUser(authService.updateSession(patch)), [])

  const value = useMemo(() => ({ user, ready, loading: !ready, login, logout, updateUser }), [user, ready, login, logout, updateUser])
  return <AuthContext.Provider value={value}>{ready ? children : <div className="grid min-h-screen place-items-center text-sm text-slate-500">Memuat sesi…</div>}</AuthContext.Provider>
}
