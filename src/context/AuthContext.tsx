import { createContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { User as SupabaseUser, Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: SupabaseUser | null
  session: Session | null
  loading: boolean
  isAnonymous: boolean
  isGuest: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  signInAsGuest: () => Promise<{ ok: boolean; error: string | null }>
  linkAccount: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  // isAnonymous: Supabase anonymous user (has user ID, data stored in DB)
  const isAnonymous = user?.is_anonymous ?? false
  // isGuest: No user at all (anonymous auth failed or not enabled)
  const isGuest = !user

  const signInAnonymously = useCallback(async () => {
    try {
      const { data, error } = await supabase.auth.signInAnonymously()
      if (error) {
        console.error('Anonymous sign-in not available:', error.message)
        return { data: null, error }
      }
      return { data, error: null }
    } catch (err) {
      console.error('Anonymous sign-in failed:', err)
      return { data: null, error: err as Error }
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()

        if (mounted) {
          if (session) {
            setSession(session)
            setUser(session.user)
          } else {
            setSession(null)
            setUser(null)
          }
          setLoading(false)
        }
      } catch (err) {
        console.error('Auth initialization error:', err)
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signInAsGuest = useCallback(async (): Promise<{ ok: boolean; error: string | null }> => {
    const { data, error } = await signInAnonymously()
    if (error || !data?.session) {
      return {
        ok: false,
        error:
          error?.message ??
          'Guest mode needs Anonymous sign-ins enabled in Supabase (Authentication → Sign In / Providers → Anonymous).',
      }
    }
    setSession(data.session)
    setUser(data.session.user)
    return { ok: true, error: null }
  }, [signInAnonymously])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error: error as Error | null }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    // Auto sign-in after signup
    if (!error && data.session) {
      setSession(data.session)
      setUser(data.session.user)
    }
    return { error: error as Error | null }
  }

  const linkAccount = async (email: string, password: string, fullName: string) => {
    // For anonymous users: Link to real account (preserves user ID and data)
    // For guest users: Create new account
    if (isAnonymous && user) {
      const { error } = await supabase.auth.updateUser({
        email,
        password,
        data: {
          full_name: fullName,
        },
      })
      return { error: error as Error | null }
    } else {
      // Guest user - create new account
      return signUp(email, password, fullName)
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
    try {
      localStorage.removeItem('tempo_skipped_login')
    } catch {
      /* ignore */
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAnonymous,
        isGuest,
        signIn,
        signUp,
        signOut,
        signInAsGuest,
        linkAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
