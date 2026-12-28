/**
 * The two video streams of a call: your camera and mic, and theirs.
 *  - With Agora keys on the backend, 'call:started' brings a pass and both join a private Agora channel.
 *  - Without them, the video goes directly between the two browsers (WebRTC) and the backend passes the setup messages.
 * Either way the backend decides when the clock starts and stops.
 */
import { useEffect, useRef, useState } from 'react';
import type { CallSession } from '../../services/realtime';
import { AgoraPass, joinAgora } from './agoraCall';
import type { FilterId } from './filters/filters';
import { createFilterTrack, FilterStatus, FilterTrack } from './filters/filterTrack';
import { createVeil } from './veil';

/** Why the camera didn't open, and what to do about it. */
const cameraHelp = (e?: unknown) => {
  if (!window.isSecureContext) {
    const dev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV;
    return `Browsers only allow the camera on a secure address. Open ${dev ? `https://${window.location.hostname}:5174` : `https://${window.location.host}`} instead.`;
  }
  const name = (e as { name?: string })?.name;
  if (name === 'NotAllowedError') return 'Your camera is blocked. Allow it for this site in your browser settings, then tap the camera button.';
  if (name === 'NotFoundError') return 'No camera found on this device.';
  return 'Your camera didn’t start. Close other apps that use it, then tap the camera button.';
};

/** Camera and mic; if one is missing or refused, whatever is left. */
const openMedia = async (): Promise<{ stream: MediaStream | null; error?: unknown }> => {
  let error: unknown;
  const video = { facingMode: 'user' };
  for (const want of [{ video, audio: true }, { video: false, audio: true }, { video, audio: false }]) {
    try {
      return { stream: await navigator.mediaDevices.getUserMedia(want), error };
    } catch (e) {
      error ??= e; // then try the next combination
    }
  }
  return { stream: null, error };
};

export const useCallConnection = (session: CallSession, muted: boolean, cameraOn: boolean) => {
  const [local, setLocal] = useState<MediaStream | null>(null);
  const [remote, setRemote] = useState<MediaStream | null>(null);
  /** Set while there is no camera: what to tell the member. */
  const [cameraProblem, setCameraProblem] = useState<string | null>(null);
  const addCamera = useRef<(t: MediaStreamTrack) => void>(() => {});
  /** Everyone starts blurred; each of you decides when to show your face. */
  const [revealed, setRevealed] = useState(false);
  const [theyRevealed, setTheyRevealed] = useState(false);
  const sendReal = useRef<() => void>(() => {});
  /** What you see of yourself: the camera, or the camera with a filter on. */
  const [selfView, setSelfView] = useState<MediaStream | null>(null);
  const [filter, setFilterId] = useState<FilterId>('none');
  const [filterStatus, setFilterStatus] = useState<FilterStatus | null>(null);
  const applyFilter = useRef<(id: FilterId) => void>(() => {});
  /** When the clock started (both sides ready); null while connecting. */
  const [startedAt, setStartedAt] = useState<number | null>(null);
  /** Set when the video service could not connect. */
  const [problem, setProblem] = useState<string | null>(null);
  /** They switched their camera off. */
  const [theirCameraOff, setTheirCameraOff] = useState(false);
  /** The safety check on their device is blurring your video. */
  const [hiddenForThem, setHiddenForThem] = useState(false);
  const cameraRef = useRef(cameraOn);
  cameraRef.current = cameraOn;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    local?.getAudioTracks().forEach((t) => (t.enabled = !muted));
  }, [muted, local]);

  // Off sends no picture at all. They are told once the call is live, also if it was off from the start.
  useEffect(() => {
    local?.getVideoTracks().forEach((t) => (t.enabled = cameraOn));
  }, [cameraOn, local]);
  const told = useRef(true);
  useEffect(() => {
    if (startedAt === null || told.current === cameraOn) return;
    told.current = cameraOn;
    session.send('call:camera', { on: cameraOn });
  }, [cameraOn, startedAt, session]);
  useEffect(() => {
    if (startedAt !== null && revealed) session.send('call:reveal');
  }, [revealed, startedAt, session]);

  useEffect(() => {
    let closed = false;
    let media: MediaStream | null = null;
    let previewTrack: MediaStreamTrack | null = null;
    let agoraCall: ReturnType<typeof joinAgora> | null = null;
    let live = false;
    // What leaves this device: the blurred stand-in until you reveal, then the camera itself.
    let veil: ReturnType<typeof createVeil> = null;
    let isRevealed = false;
    let filtered: FilterTrack | null = null;
    let filterId: FilterId = 'none';
    const camera = () => media?.getVideoTracks()[0];
    const outgoing = (camera: MediaStreamTrack) => (isRevealed ? filtered?.track ?? camera : (veil ??= createVeil(camera))?.track ?? null);
    const pc = new RTCPeerConnection({ iceServers: session.iceServers });
    const incoming = new MediaStream();
    const early: RTCIceCandidateInit[] = []; // candidates that arrive before the offer or answer

    pc.ontrack = (e) => {
      incoming.addTrack(e.track);
      setRemote(new MediaStream(incoming.getTracks()));
    };
    pc.onicecandidate = (e) => e.candidate && session.send('call:signal', { data: { candidate: e.candidate.toJSON() } });

    const offer = async (iceRestart = false) => {
      await pc.setLocalDescription(await pc.createOffer({ iceRestart }));
      session.send('call:signal', { data: { sdp: pc.localDescription } });
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' && session.initiator) offer(true).catch(() => {});
    };

    const onSignal = async (data: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit; again?: boolean }) => {
      if (data.again) {
        if (session.initiator) await offer();
      } else if (data.sdp) {
        await pc.setRemoteDescription(data.sdp);
        for (const c of early.splice(0)) await pc.addIceCandidate(c);
        if (data.sdp.type === 'offer') {
          await pc.setLocalDescription(await pc.createAnswer());
          session.send('call:signal', { data: { sdp: pc.localDescription } });
        }
      } else if (data.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(data.candidate);
        else early.push(data.candidate);
      }
    };
    // One at a time, in order.
    let work: Promise<unknown> = Promise.resolve();
    const inOrder = (job: () => Promise<unknown>) => {
      work = work.then(() => (closed ? undefined : job())).catch((e) => !closed && console.warn('Call setup problem', e));
    };

    const off = [
      session.on('call:camera', ({ on }) => setTheirCameraOff(!on)),
      session.on('call:reveal', () => setTheyRevealed(true)),
      session.on('call:safety', ({ hidden }) => setHiddenForThem(hidden)),
      session.on('call:signal', ({ data }) => inOrder(() => onSignal(data))),
      session.on('call:started', ({ agora }: { agora: AgoraPass | null }) => {
        setStartedAt(Date.now());
        live = true;
        if (agora) {
          const cam = camera();
          const video = cam && outgoing(cam);
          agoraCall = joinAgora(agora, new MediaStream([...(media?.getAudioTracks() ?? []), ...(video ? [video] : [])]), setRemote, (stuck) => setProblem(stuck ? 'Video couldn’t connect' : null));
          return;
        }
        if (session.initiator) inOrder(() => offer());
      }),
    ];

    /** Sends this video from now on, also when the call is already running. */
    const sendVideo = (track: MediaStreamTrack) => {
      if (agoraCall) return agoraCall.setVideo(track);
      const line = pc.getTransceivers().find((t) => t.receiver.track.kind === 'video');
      if (!line) return void pc.addTrack(track, media!);
      const already = line.sender.track !== null;
      if (!already) line.direction = 'sendrecv';
      inOrder(async () => {
        await line.sender.replaceTrack(track);
        if (already || !live) return; // same line, or the first offer is still to come
        if (session.initiator) await offer();
        else session.send('call:signal', { data: { again: true } }); // only one side makes offers
      });
    };
    sendReal.current = () => {
      isRevealed = true;
      const cam = camera();
      if (cam) sendVideo(filtered?.track ?? cam);
      const old = veil;
      veil = null;
      if (old) window.setTimeout(old.stop, 1000); // after the switch
    };

    /** After the source changed: what you see of yourself, and in the development preview "them" too. */
    const showSource = () => {
      setSelfView(filtered ? new MediaStream([filtered.track]) : media && new MediaStream(media.getVideoTracks()));
      if (previewTrack && camera()) {
        previewTrack.stop();
        previewTrack = (filtered?.track ?? camera()!).clone();
        setRemote(new MediaStream([previewTrack]));
      }
    };
    applyFilter.current = (id) => {
      filterId = id;
      setFilterId(id);
      const cam = camera();
      if (closed || !cam) return;
      if (id !== 'none' && filtered) return filtered.set(id);
      const old = filtered;
      filtered = null;
      if (id !== 'none') {
        filtered = createFilterTrack(cam, (s) => {
          setFilterStatus(s);
          if (s === 'failed') applyFilter.current('none');
        });
        filtered.set(id);
      } else if (!old) return;
      if (isRevealed) sendVideo(outgoing(cam)!);
      showSource();
      if (old) window.setTimeout(old.stop, 1000); // after the switch
    };

    // The camera was allowed later, from the button: send it on the call that is already running.
    addCamera.current = (track) => {
      if (closed) return track.stop();
      track.enabled = cameraRef.current;
      if (media) media.addTrack(track);
      else media = new MediaStream([track]);
      setLocal(new MediaStream(media.getTracks()));
      setCameraProblem(null);
      showSource();
      if (filterId !== 'none') applyFilter.current(filterId);
      const video = outgoing(track);
      if (video) sendVideo(video);
    };

    (navigator.mediaDevices ? openMedia() : Promise.resolve({ stream: null, error: undefined })).then(({ stream, error }) => {
      if (closed) return stream?.getTracks().forEach((t) => t.stop());
      media = stream;
      setLocal(stream);
      // The development preview has no second person: your own camera plays their part.
      const own = session.callId === 'preview' && stream?.getVideoTracks()[0];
      if (own) {
        previewTrack = own.clone();
        setRemote(new MediaStream([previewTrack]));
      }
      setSelfView(stream);
      setCameraProblem(stream?.getVideoTracks().length ? null : cameraHelp(error));
      stream?.getTracks().forEach((t) => {
        t.enabled = t.kind === 'audio' ? !mutedRef.current : cameraRef.current;
        const out = t.kind === 'audio' ? t : outgoing(t);
        if (out) pc.addTrack(out, stream);
      });
      // Still receive what we can't send ourselves.
      if (session.initiator) {
        for (const kind of ['audio', 'video'] as const) {
          if (!pc.getSenders().some((x) => x.track?.kind === kind)) pc.addTransceiver(kind, { direction: 'recvonly' });
        }
      }
      session.send('call:ready');
    });

    return () => {
      closed = true;
      off.forEach((f) => f());
      agoraCall?.leave();
      pc.close();
      media?.getTracks().forEach((t) => t.stop()); // camera light off
      previewTrack?.stop();
      veil?.stop();
      filtered?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.callId]);

  /** Asks for the camera again. True when it started. */
  const retryCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      addCamera.current(stream.getVideoTracks()[0]);
      return true;
    } catch (e) {
      setCameraProblem(cameraHelp(e));
      return false;
    }
  };

  /** Shows your face to them for the rest of this call. */
  const reveal = () => {
    if (revealed) return;
    sendReal.current();
    setRevealed(true);
  };

  /** Puts a funny filter on, or takes it off. */
  const setFilter = (id: FilterId) => {
    if (id !== 'none' && filterStatus === 'failed') setFilterStatus(null); // try again
    applyFilter.current(id);
  };

  return { selfView, filter, filterStatus, setFilter, remote, revealed, reveal, theyRevealed, cameraProblem, retryCamera, startedAt, problem, theirCameraOff, hiddenForThem };
};
