export type AcmerDesktopConfig = {
  serverBaseUrl: string
  wikiPort: number
  gatewayPort: number
  vaultRoot: string
  wikiDataDir: string
  credentialsPath: string
  isDev: boolean
  isPackaged: boolean
  onboarded: boolean
}

export type AcmerDesktopStatus = {
  wikiOk: boolean
  gatewayUrl: string
  error?: string
}

export type AcmerDesktopLocalPaths = {
  vaultRoot: string
  wikiDataDir: string
  credentialsPath: string
  configPath: string
  serverBaseUrl: string
}

declare global {
  interface Window {
    acmerDesktop?: {
      getConfig: () => Promise<AcmerDesktopConfig>
      getStatus: () => Promise<AcmerDesktopStatus>
      getLocalPaths: () => Promise<AcmerDesktopLocalPaths>
      pickVault: () => Promise<{ canceled: true } | { canceled: false; path: string }>
      setVault: (vaultRoot: string) => Promise<{ config: AcmerDesktopConfig; error?: string }>
      setServerUrl: (serverBaseUrl: string) => Promise<{ config: AcmerDesktopConfig }>
      openPath: (targetPath: string) => Promise<{ ok: true }>
      revealInFolder: (targetPath: string) => Promise<{ ok: true }>
    }
  }
}

/** True when running inside the Electron shell (preload injected). */
export function isAcmerDesktop(): boolean {
  return typeof window !== 'undefined' && !!window.acmerDesktop
}

export async function getDesktopWikiHint(): Promise<string | null> {
  if (!window.acmerDesktop) return null
  try {
    const status = await window.acmerDesktop.getStatus()
    if (status.wikiOk) return null
    return status.error || '本机 Wiki 引擎未就绪：请检查笔记目录是否存在。'
  } catch {
    return '无法读取桌面 Wiki 状态。'
  }
}
