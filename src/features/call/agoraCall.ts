/** Joins a call's Agora channel, sends our camera and mic, and collects the other person's. */
export interface AgoraPass {
  appId: string;
  channel: string;
  uid: number;
  token: string;
}

/** Returns how to leave the call, and how to send another video (revealed, or a camera allowed later). */
export const joinAgora = (pass: AgoraPass, media: MediaStream | null, onRemote: (s: MediaStream) => void, onProblem: (stuck: boolean) => void) => {
  let left = false;
  // The SDK keeps retrying quietly, so say something if it takes too long.
  const slow = window.setTimeout(() => onProblem(true), 10_000);
  let leave: () => Promise<unknown> = async () => {};
  let wanted = media?.getVideoTracks()[0] ?? null;
  let sync: () => Promise<unknown> = async () => {}; // sends `wanted`, once connected

  (async () => {
    // Loaded only when a call starts: the SDK is big.
    const { default: AgoraRTC } = await import('agora-rtc-sdk-ng');
    AgoraRTC.setLogLevel(3); // warnings and errors
    const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    leave = () => client.leave();
    if (left) return;

    const theirs = new Map<string, MediaStreamTrack>();
    const show = () => onRemote(new MediaStream([...theirs.values()]));
    client.on('user-published', async (user, kind) => {
      if (kind === 'datachannel') return;
      try {
        const track = kind === 'video' ? await client.subscribe(user, 'video') : await client.subscribe(user, 'audio');
        theirs.set(kind, track.getMediaStreamTrack());
        show();
      } catch (e) {
        if (!left) console.error('Agora: could not receive their', kind, e);
      }
    });
    client.on('user-unpublished', (_user, kind) => {
      theirs.delete(kind);
      show();
    });

    await client.join(pass.appId, pass.channel, pass.token, pass.uid);
    if (left) return void client.leave();
    window.clearTimeout(slow);
    onProblem(false);
    const first = wanted;
    let video = first && AgoraRTC.createCustomVideoTrack({ mediaStreamTrack: first });
    let sending = first;
    const audio = media?.getAudioTracks()[0];
    const mine = [
      ...(video ? [video] : []),
      ...(audio ? [AgoraRTC.createCustomAudioTrack({ mediaStreamTrack: audio })] : []),
    ];
    if (mine.length) await client.publish(mine);
    sync = async () => {
      if (left || !wanted || wanted === sending) return;
      sending = wanted;
      if (video) return video.replaceTrack(wanted, false);
      video = AgoraRTC.createCustomVideoTrack({ mediaStreamTrack: wanted });
      await client.publish(video);
    };
    await sync(); // changed while we were still connecting
  })().catch((e) => {
    if (left) return;
    console.error('Agora could not connect:', e);
    window.clearTimeout(slow);
    onProblem(true);
  });

  return {
    leave: () => {
      left = true;
      window.clearTimeout(slow);
      leave().catch(() => {});
    },
    setVideo: (t: MediaStreamTrack) => {
      wanted = t;
      sync().catch((e) => console.error('Agora: could not send the video', e));
    },
  };
};
