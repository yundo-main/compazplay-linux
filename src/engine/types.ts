export type NodeType = 'file' | 'dir' | 'symlink';

export interface BaseNode {
  name: string;
  type: NodeType;
  permissions: number; // e.g., 0o755, 0o644
  owner: string;
  group: string;
  mtime: string;
}

export interface FileNode extends BaseNode {
  type: 'file';
  content: string;
  archiveEntries?: Record<string, string>; // for virtual tar/zip archives
}

export interface DirNode extends BaseNode {
  type: 'dir';
  children: Record<string, FSNode>;
}

export interface SymlinkNode extends BaseNode {
  type: 'symlink';
  target: string;
}

export type FSNode = FileNode | DirNode | SymlinkNode;

export interface VirtualProcess {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  mem: number;
  stat: string;
  start: string;
  time: string;
  command: string;
  isBackgroundJob?: boolean;
  jobId?: number;
}

export interface VirtualPackage {
  name: string;
  version: string;
  description: string;
  installed: boolean;
}

export interface CommandHistoryEntry {
  id: number;
  command: string;
  cwd: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  timestamp: string;
}

export interface EditorSession {
  filePath: string;
  content: string;
  editorName: 'nano' | 'vi';
}

export interface ShellState {
  fs: DirNode;
  cwd: string;
  prevCwd: string;
  user: string;
  group: string;
  hostname: string;
  env: Record<string, string>;
  aliases: Record<string, string>;
  umask: number;
  processes: VirtualProcess[];
  nextPid: number;
  packages: VirtualPackage[];
  aptUpdated: boolean;
  history: string[];
  commandLog: CommandHistoryEntry[];
  lastExitCode: number;
}

export interface ExecResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  clearScreen?: boolean;
  openEditor?: EditorSession;
}

export interface MissionStepCheck {
  id: string;
  label: string;
  check: (state: ShellState) => boolean;
}

export interface MissionOptionInfo {
  flag: string;
  desc: string;
}

export interface Mission {
  id: string;
  chapterId: string;
  title: string;
  difficulty: '입문' | '기초' | '실전';
  summary: string;
  concept: {
    explanation: string;
    syntax: string;
    options?: MissionOptionInfo[];
    tip?: string;
  };
  objective: string;
  checks: MissionStepCheck[];
  hints: string[];
  quickCommands: string[];
  setup?: (state: ShellState) => void;
}

export interface Chapter {
  id: string;
  number: number;
  region: string;
  title: string;
  subtitle: string;
  category: string;
  missions: Mission[];
}

export interface CommandDoc {
  name: string;
  category: string;
  summary: string;
  syntax: string;
  flags: { flag: string; desc: string }[];
  examples: { cmd: string; desc: string }[];
}
