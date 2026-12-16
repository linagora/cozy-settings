declare module 'cozy-client/dist/models/applications' {
  export function getAppDisplayName(app: object, lang?: string): string
}

declare module 'cozy-client/dist/models/instance' {
  export function makeDiskInfos(
    usage: number | string,
    quota?: number | string
  ): import('cozy-client/types/models/instance').DiskInfos
}
