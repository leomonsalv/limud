import { createContext, useEffect, useState, type ReactNode } from 'react'

export type Tema = 'claro' | 'oscuro' | 'sistema'

export interface ContextoTemaTipo {
  tema: Tema
  cambiarTema: (tema: Tema) => void
}

export const ContextoTema = createContext<ContextoTemaTipo | undefined>(undefined)

interface ProveedorTemaProps {
  children: ReactNode
  temaPorDefecto?: Tema
}

export function ProveedorTema({ children, temaPorDefecto = 'sistema' }: ProveedorTemaProps) {
  const [tema, setTema] = useState<Tema>(() => {
    return (localStorage.getItem('limud_tema') as Tema) || temaPorDefecto
  })

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')

    if (tema === 'sistema') {
      const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.add(sistemaOscuro ? 'dark' : 'light')
      return
    }

    root.classList.add(tema === 'oscuro' ? 'dark' : 'light')
  }, [tema])

  const cambiarTema = (nuevoTema: Tema) => {
    localStorage.setItem('limud_tema', nuevoTema)
    setTema(nuevoTema)
  }

  return (
    <ContextoTema.Provider value={{ tema, cambiarTema }}>
      {children}
    </ContextoTema.Provider>
  )
}
