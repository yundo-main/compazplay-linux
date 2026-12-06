import { ShellState, VirtualPackage, VirtualProcess } from './types';
import { createBaseLinuxFS } from './vfs';

export function createDefaultProcesses(): VirtualProcess[] {
  return [
    { pid: 1, ppid: 0, user: 'root', cpu: 0.1, mem: 0.4, stat: 'Ss', start: '08:00', time: '0:04', command: '/sbin/init' },
    { pid: 221, ppid: 1, user: 'www-data', cpu: 0.3, mem: 1.2, stat: 'S', start: '08:00', time: '0:02', command: 'nginx: worker process' },
    { pid: 412, ppid: 1, user: 'root', cpu: 0.0, mem: 0.5, stat: 'Ss', start: '08:01', time: '0:01', command: '/usr/sbin/sshd -D' },
    { pid: 501, ppid: 1, user: 'root', cpu: 0.0, mem: 0.2, stat: 'Ss', start: '08:01', time: '0:00', command: '/usr/sbin/cron -f' },
    { pid: 710, ppid: 1, user: 'yundo', cpu: 1.4, mem: 3.1, stat: 'Sl', start: '09:00', time: '0:12', command: 'node /home/yundo/workspace/projects/webapp/app.js' },
    { pid: 888, ppid: 1, user: 'yundo', cpu: 94.2, mem: 18.5, stat: 'R', start: '09:15', time: '4:31', command: 'python3 runaway_worker.py --stress' },
    { pid: 1024, ppid: 412, user: 'yundo', cpu: 0.0, mem: 0.3, stat: 'Ss', start: '09:20', time: '0:00', command: '-bash' },
  ];
}

export function createDefaultPackages(): VirtualPackage[] {
  return [
    { name: 'bash', version: '5.2.21-2ubuntu4', description: 'GNU Bourne Again SHell', installed: true },
    { name: 'coreutils', version: '9.4-3ubuntu6', description: 'GNU core utilities', installed: true },
    { name: 'curl', version: '8.5.0-2ubuntu10', description: 'command line tool for transferring data with URL syntax', installed: true },
    { name: 'git', version: '2.43.0-1ubuntu7', description: 'fast, scalable, distributed revision control system', installed: true },
    { name: 'nginx', version: '1.24.0-2ubuntu7', description: 'high performance web server and reverse proxy', installed: true },
    { name: 'nano', version: '7.2-2ubuntu1', description: 'small, friendly text editor inspired by Pico', installed: true },
    { name: 'vim', version: '9.1.0016-1ubuntu7', description: 'Vi IMproved - enhanced vi editor', installed: true },
    { name: 'htop', version: '3.3.0-4build1', description: 'interactive processes viewer', installed: false },
    { name: 'jq', version: '1.7.1-3build1', description: 'lightweight and flexible command-line JSON processor', installed: false },
    { name: 'tree', version: '2.1.1-2ubuntu3', description: 'displays an indented directory tree, in color', installed: true },
    { name: 'tmux', version: '3.4-1ubuntu0.1', description: 'terminal multiplexer', installed: false },
    { name: 'python3', version: '3.12.3-0ubuntu2', description: 'interactive high-level object-oriented language', installed: true },
  ];
}

export function createInitialShellState(startCwd = '/home/yundo'): ShellState {
  return {
    fs: createBaseLinuxFS(),
    cwd: startCwd,
    prevCwd: '/home/yundo',
    user: 'yundo',
    group: 'yundo',
    hostname: 'shellia-lab',
    env: {
      USER: 'yundo',
      HOME: '/home/yundo',
      SHELL: '/bin/bash',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
      PWD: startCwd,
      LANG: 'ko_KR.UTF-8',
      EDITOR: 'nano',
      TERM: 'xterm-256color',
    },
    aliases: {
      ll: 'ls -la',
      la: 'ls -a',
    },
    umask: 0o022,
    processes: createDefaultProcesses(),
    nextPid: 1100,
    packages: createDefaultPackages(),
    aptUpdated: false,
    history: [],
    commandLog: [],
    lastExitCode: 0,
  };
}
