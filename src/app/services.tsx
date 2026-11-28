import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import type { AppRegistry } from '../config/registry'

const ServicesContext = createContext<AppRegistry | null>(null)

export function ServicesProvider({
  registry,
  children,
}: {
  registry: AppRegistry
  children: ReactNode
}) {
  return <ServicesContext.Provider value={registry}>{children}</ServicesContext.Provider>
}

export function useServices(): AppRegistry {
  const registry = useContext(ServicesContext)
  if (!registry) throw new Error('useServices 必须在 ServicesProvider 内使用')
  return registry
}