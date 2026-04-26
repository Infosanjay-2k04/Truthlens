import React from 'react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from './dropdown-menu';
import { Icons } from './icons';

export function DevMenu() {
  const SettingsIcon = Icons.Settings;
  const devMode = typeof window !== 'undefined' && localStorage.getItem('truthlens.devMode') === '1';

  const toggle = () => {
    try {
      const next = !devMode;
      if (next) localStorage.setItem('truthlens.devMode', '1');
      else localStorage.removeItem('truthlens.devMode');
      window.dispatchEvent(new Event('truthlens:dev-mode-changed'));
    } catch (e) {}
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 text-gray-700">
          <SettingsIcon className="w-5 h-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Developer</DropdownMenuLabel>
        <DropdownMenuItem onSelect={toggle}>
          <span className="flex-1">Dev mode</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">{devMode ? 'ON' : 'OFF'}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { window.location.href = '/annotator'; }}>Open Annotator</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default DevMenu;
