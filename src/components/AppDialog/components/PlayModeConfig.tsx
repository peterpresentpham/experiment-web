import { Bluetooth, Settings } from 'lucide-react';
import OptionGroup from 'src/components/input/OptionGroup';
import { useCaroConnectionContext } from 'src/context/caro-connection.context';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { TPlayMode } from 'src/types/caro.type';
import { useCaroConfigContext } from '../CaroConfigDialog/caroConfig.context';

export default function PlayModeConfig() {
  const {
    playMode,
    fn: { setPlayMode },
  } = useCaroConfigContext();
  const { peer } = useCaroConnectionContext();
  const { config: text } = useMessages(caroMessages);

  function onChangePlayMode(playMode: TPlayMode) {
    setPlayMode(playMode);
    if (playMode != 'online' && peer) peer.destroy();
  }

  return (
    <div className="mt-2 rounded-sm border p-2">
      <p className="text-sm font-bold">{text.playMode}</p>
      <OptionGroup
        className="mt-2"
        label={text.playMode}
        options={[
          { value: 'offline', label: text.offline },
          { value: 'online', label: text.online },
          { value: 'machine', label: text.machine },
        ]}
        value={playMode}
        onChange={onChangePlayMode}
      />
      {playMode == 'online' && (
        <div className="mt-1 text-justify text-xs">
          {text.onlineHint.before} <Bluetooth className="inline" size={14} />{' '}
          {text.onlineHint.middle} <Settings className="inline" size={14} />
          {text.onlineHint.after}
        </div>
      )}
    </div>
  );
}
