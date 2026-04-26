import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './dialog';
import { Button } from './button';

export function SignInModal() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [callback, setCallback] = useState<((e?: string) => void) | null>(null);

  useEffect(() => {
    function handler(ev: any) {
      const cb = ev?.detail?.onSubmit as ((e?: string) => void) | undefined;
      setCallback(() => cb || null);
      setEmail('');
      setOpen(true);
    }
    window.addEventListener('truthlens:dev-login', handler as EventListener);
    return () => window.removeEventListener('truthlens:dev-login', handler as EventListener);
  }, []);

  return (
    <Dialog open={open} onOpenChange={(v) => setOpen(v)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in (development)</DialogTitle>
          <DialogDescription>Enter the email to mock-login as. This only affects local development.</DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full px-3 py-2 rounded border border-gray-200"
          />
        </div>

        <DialogFooter>
          <div className="flex gap-2 ml-auto">
            <Button
              onClick={() => {
                setOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                try {
                  callback?.(email || undefined);
                } catch (e) {
                  // ignore
                }
                setOpen(false);
              }}
              className="bg-primary text-white"
            >
              Sign in
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default SignInModal;
