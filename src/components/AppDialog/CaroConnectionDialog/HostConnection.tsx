import { Link2 } from 'lucide-react';
import { Fragment } from 'react';
import { toast } from 'sonner';
import TitleBox from 'src/components/box/TitleBox';
import CopyClipboard from 'src/components/CopyClipboard';
import { Button } from 'src/components/shadcn/button';
import { useCaroConnectionContext } from 'src/context/caro-connection.context';
import { caroInviteUrl } from 'src/services/caro-invite.utils';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';

export default function HostConnection() {
  const {
    peer,
    roomCode,
    fn: { initConnection },
  } = useCaroConnectionContext();
  const { connection: text } = useMessages(caroMessages);

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(caroInviteUrl(roomCode));
      toast.success(text.inviteCopied);
    } catch (error) {
      console.error('Failed to copy the invite link:', error);
    }
  }

  return (
    <Fragment>
      {peer ? (
        <TitleBox
          className="mt-2 items-center"
          valueProps={{ className: 'flex items-center gap-1' }}
          title={text.roomCode}
          value={
            roomCode ? (
              <Fragment>
                <span className="font-mono text-lg tracking-widest">{roomCode}</span>
                <CopyClipboard copyText={roomCode} iconprops={{ size: 16 }} />
                <Button size="sm" className="ml-auto" onClick={() => void copyInvite()}>
                  <Link2 aria-hidden />
                  {text.copyInvite}
                </Button>
              </Fragment>
            ) : (
              <span className="text-sm">{text.creatingRoom}</span>
            )
          }
        />
      ) : (
        <Button onClick={() => initConnection('host')}>{text.connect}</Button>
      )}
    </Fragment>
  );
}
