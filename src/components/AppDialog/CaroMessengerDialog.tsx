import { MessageCircle, Send } from 'lucide-react';
import IconDialogTrigger from 'src/components/AppDialog/components/IconDialogTrigger';
import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import IconButton from 'src/components/buttons/IconButton';
import { beVietnamPro } from 'src/configs/caro-messenger-font';
import { useCaroConnectionContext } from 'src/context/caro-connection.context';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { cn } from 'src/lib/utils';
import { createCaroMessage } from 'src/services/caro.utils';
import { useCaroChat } from 'src/states/messenger.state';
import { Dialog, DialogContent, DialogHeader } from '../shadcn/dialog';
import { Textarea } from '../shadcn/textarea';

export default function CaroMessengerDialog() {
  const { peer, connectionType } = useCaroConnectionContext();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const {
    chats,
    fn: { addChats },
  } = useCaroChat();
  const [message, setMessage] = useState('');
  const { messenger: text } = useMessages(caroMessages);

  function _sendMessage(message: string) {
    if (peer && message.length > 0) {
      addChats('yourChat', message);
      peer.send(createCaroMessage('chat', message));
      setMessage('');
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && message.trim() !== '' && !event.shiftKey) {
      event.preventDefault();
      _sendMessage(message);
    }
  }

  function onSendClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    _sendMessage(message);
  }

  useEffect(() => {
    if (messagesEndRef.current)
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
  }, [chats]);

  return connectionType == 'connected' ? (
    <Dialog>
      <IconDialogTrigger label={text.trigger} icon={MessageCircle} />
      <DialogContent className="flex h-3/4 flex-col">
        <DialogHeader className="h-fit">{text.title}</DialogHeader>
        <div className="flex h-[calc(100%-20px)] flex-col gap-4">
          <div ref={messagesEndRef} className="scroll-hidden flex-1 overflow-y-scroll">
            {chats.map((chat, index) => {
              if (chat.type == 'yourChat')
                return (
                  <div key={index} className="mt-3 ml-8 flex flex-col items-end">
                    <div className="mb-0.5 text-xs text-muted-foreground">{text.you}</div>
                    <div
                      className={cn(
                        'rounded-lg bg-accent px-3 py-1.5 text-accent-foreground',
                        beVietnamPro.className
                      )}
                    >
                      {chat.message}
                    </div>
                  </div>
                );
              else
                return (
                  <div key={index} className="mt-3 mr-8 flex flex-col items-start">
                    <div className="mb-0.5 text-xs text-muted-foreground">{text.friend}</div>
                    <div
                      className={cn('rounded-lg bg-secondary px-3 py-1.5', beVietnamPro.className)}
                    >
                      {chat.message}
                    </div>
                  </div>
                );
            })}
          </div>
          <div className="relative">
            <Textarea
              placeholder={text.placeholder}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              className={cn(beVietnamPro.className, 'pr-12 font-sans')}
              rows={1}
            />
            <IconButton
              aria-label={text.send}
              onClick={onSendClick}
              disabled={message.trim() === ''}
              className="absolute top-1/2 right-1 size-9 -translate-y-1/2"
            >
              <Send size={18} />
            </IconButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  ) : null;
}
