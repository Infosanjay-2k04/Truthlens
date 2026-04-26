import React from 'react';
import { Link } from 'wouter';
import { Icons } from '@/components/ui/icons';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="glass-panel p-12 rounded-3xl flex flex-col items-center max-w-md text-center border-destructive/20 box-glow-red">
        <Icons.AlertTriangle className="w-20 h-20 text-destructive mb-6 animate-pulse" />
        <h1 className="text-6xl font-display font-black text-foreground mb-4">404</h1>
        <h2 className="text-xl font-medium text-foreground/80 mb-8">Signal Lost. Page Not Found.</h2>
        <p className="text-muted-foreground mb-8">
          The node you are looking for has been moved, deleted, or never existed in this sector of the grid.
        </p>
        <Link href="/" className="px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl flex items-center gap-2 transition-all">
          <Icons.Activity className="w-5 h-5" />
          RETURN TO SCANNER
        </Link>
      </div>
    </div>
  );
}
