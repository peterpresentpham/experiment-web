'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useCaroConnectionContext } from 'src/context/caro-connection.context';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { roomInSearch } from 'src/services/caro-invite.utils';
import { useCaroStore } from 'src/states/caro.state';

const noopSubscribe = () => () => {};

/** Takes the room out of the address, so that a reload does not ask again. */
function forgetInvite() {
  window.history.replaceState(null, '', window.location.pathname);
}

/** Opened by an invite link (`?room=CODE`). Asks first: joining replaces the game in progress. */
export default function CaroInviteDialog() {
  const code = useSyncExternalStore(
    noopSubscribe,
    () => roomInSearch(window.location.search),
    () => null
  );
  const [step, setStep] = useState<'asking' | 'joining' | 'closed'>('asking');
  const {
    isTransportReady,
    fn: { initConnection, joinRoom },
  } = useCaroConnectionContext();
  const { setMetadata, reset } = useCaroStore((state) => state.fn);
  const { invite } = useMessages(caroMessages).connection;
  const { actions } = useMessages(commonMessages);

  const hasJoined = useRef(false);
  const isOpen = !!code && (step == 'asking' || (step == 'joining' && !isTransportReady));

  function close() {
    setStep('closed');
    forgetInvite();
  }

  function onJoin() {
    // Online mode loads the libraries; the room is joined once they are ready.
    setMetadata({ playMode: 'online' });
    reset(0);
    setStep('joining');
  }

  useEffect(() => {
    if (step != 'joining' || !isTransportReady || !code || hasJoined.current) return;
    hasJoined.current = true;
    initConnection('guest');
    joinRoom(code);
    // Only now: `code` is read from the address.
    forgetInvite();
  }, [step, isTransportReady, code, initConnection, joinRoom]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{invite.title}</DialogHeader>
        <p className="text-sm text-muted-foreground">{invite.text(code ?? '')}</p>
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            {actions.cancel}
          </Button>
          <Button isLoading={step == 'joining'} loadingText={invite.waiting} onClick={onJoin}>
            {invite.join}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
