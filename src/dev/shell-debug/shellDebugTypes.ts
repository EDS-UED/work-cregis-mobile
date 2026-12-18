export type ShellDebugMenuToolId = 'clean' | 'model' | 'dev' | 'qa';

export type ShellDebugPanelToolId = Exclude<ShellDebugMenuToolId, 'clean'>;