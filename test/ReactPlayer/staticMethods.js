import { test } from 'zora';
import React from 'react';
import { create } from 'react-test-renderer';
import '../helpers/server-safe-globals';
import ReactPlayer from '../../src/index';
import Player from '../../src/Player';

test('canPlay()', (t) => {
  t.ok(ReactPlayer.canPlay('https://www.youtube.com/watch?v=oUFJJNQGwhk'));
  t.ok(ReactPlayer.canPlay('https://youtube.com/shorts/370kwJ-x5TY?feature=share'));
  t.ok(ReactPlayer.canPlay('https://vimeo.com/90509568'));
  t.ok(ReactPlayer.canPlay('https://home.wistia.com/medias/e4a27b971d'));
  t.ok(ReactPlayer.canPlay('http://clips.vorwaerts-gmbh.de/big_buck_bunny.mp4'));
  t.ok(ReactPlayer.canPlay('http://clips.vorwaerts-gmbh.de/big_buck_bunny.mp4#t=1'));
  t.notOk(ReactPlayer.canPlay('http://example.com/random/path'));
});

test('canEnablePIP() checks the first matching player', (t) => {
  const src = 'https://example.com/video.mp4';
  const customPlayer = {
    key: 'custom',
    player: 'video',
    canPlay: (url) => url === src,
  };

  t.ok(ReactPlayer.canEnablePIP(src));
  t.notOk(ReactPlayer.canEnablePIP('https://example.com/unknown'));
  ReactPlayer.addCustomPlayer(customPlayer);
  try {
    t.notOk(ReactPlayer.canEnablePIP(src));
    customPlayer.canEnablePIP = () => true;
    t.ok(ReactPlayer.canEnablePIP(src));
  } finally {
    ReactPlayer.removeCustomPlayers();
  }
  t.ok(ReactPlayer.canEnablePIP(src));
});

test('addCustomPlayer()', (t) => {
  const CustomPlayer = React.forwardRef(() => <video />);
  CustomPlayer.displayName = 'CustomPlayer';
  CustomPlayer.canPlay = (src) => /example\.com/.test(src);

  ReactPlayer.addCustomPlayer(CustomPlayer);
  const wrapper = create(<ReactPlayer src="http://example.com/random/path" />);
  t.ok(ReactPlayer.canPlay('http://example.com/random/path'));
  t.ok(wrapper.root.findByType(Player));
  t.equal(wrapper.root.findByType(Player).props.activePlayer, CustomPlayer);
  ReactPlayer.removeCustomPlayers();
  t.notOk(ReactPlayer.canPlay('http://example.com/random/path'));
});
