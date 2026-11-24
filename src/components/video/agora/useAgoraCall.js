import { useCallback, useEffect, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import { base44 } from "@/api/base44Client";

// Appel vidéo Agora : le jeton est demandé au serveur, qui vérifie que
// l'utilisateur fait bien partie du rendez-vous ou de la conversation.
export default function useAgoraCall(channelName) {
  const clientRef = useRef(null);
  const micTrackRef = useRef(null);
  const camTrackRef = useRef(null);
  const screenTrackRef = useRef(null);

  const [status, setStatus] = useState("connecting");
  const [error, setError] = useState(null);
  const [localTrack, setLocalTrack] = useState(null);
  const [remoteTrack, setRemoteTrack] = useState(null);
  const [remoteUser, setRemoteUser] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!channelName) return undefined;

    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;
    let cancelled = false;

    client.on("user-published", async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      if (mediaType === "video") {
        setRemoteTrack(user.videoTrack);
        setRemoteUser(user);
      }
      if (mediaType === "audio") {
        user.audioTrack?.play();
      }
    });

    client.on("user-unpublished", (_user, mediaType) => {
      if (mediaType === "video") setRemoteTrack(null);
    });

    client.on("user-left", () => {
      setRemoteTrack(null);
      setRemoteUser(null);
    });

    const start = async () => {
      try {
        const response = await base44.functions.invoke("agoraToken", { roomId: channelName });
        const { appId, token, error: serverError } = response.data || {};
        if (serverError || !appId) {
          throw new Error(serverError || "Service vidéo indisponible");
        }

        await client.join(appId, channelName, token || null, null);

        const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        micTrackRef.current = micTrack;
        camTrackRef.current = camTrack;

        if (cancelled) {
          micTrack.close();
          camTrack.close();
          return;
        }

        setLocalTrack(camTrack);
        await client.publish([micTrack, camTrack]);
        setStatus("connected");
      } catch (err) {
        console.error("Agora join error:", err);
        if (cancelled) return;
        setError(
          err?.name === "NotAllowedError" || err?.name === "PERMISSION_DENIED"
            ? "permission"
            : "connection"
        );
        setStatus("error");
      }
    };

    start();

    return () => {
      cancelled = true;
      micTrackRef.current?.close();
      camTrackRef.current?.close();
      screenTrackRef.current?.close();
      micTrackRef.current = null;
      camTrackRef.current = null;
      screenTrackRef.current = null;
      client.removeAllListeners();
      client.leave().catch(() => {});
    };
  }, [channelName]);

  const toggleMic = useCallback(() => {
    const track = micTrackRef.current;
    if (!track) return;
    const next = !micOn;
    track.setEnabled(next);
    setMicOn(next);
  }, [micOn]);

  const toggleCam = useCallback(() => {
    const track = camTrackRef.current;
    if (!track) return;
    const next = !camOn;
    track.setEnabled(next);
    setCamOn(next);
  }, [camOn]);

  const stopScreenShare = useCallback(async () => {
    const client = clientRef.current;
    const screen = screenTrackRef.current;
    if (!client || !screen) return;

    screenTrackRef.current = null;
    setSharing(false);
    screen.stop();
    screen.close();
    await client.unpublish(screen).catch(() => {});

    const cam = camTrackRef.current;
    if (cam) {
      await client.publish(cam).catch(() => {});
      setLocalTrack(cam);
    }
  }, []);

  const startScreenShare = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;

    try {
      const screen = await AgoraRTC.createScreenVideoTrack({ encoderConfig: "1080p_1" }, "disable");
      screenTrackRef.current = screen;
      setSharing(true);
      setLocalTrack(screen);

      const cam = camTrackRef.current;
      if (cam) await client.unpublish(cam).catch(() => {});
      await client.publish(screen);

      screen.on("track-ended", () => {
        stopScreenShare();
      });
    } catch (err) {
      console.error("Screen share error:", err);
    }
  }, [stopScreenShare]);

  const toggleScreenShare = useCallback(() => {
    if (screenTrackRef.current) return stopScreenShare();
    return startScreenShare();
  }, [startScreenShare, stopScreenShare]);

  const hangUp = useCallback(async () => {
    micTrackRef.current?.close();
    camTrackRef.current?.close();
    screenTrackRef.current?.close();
    micTrackRef.current = null;
    camTrackRef.current = null;
    screenTrackRef.current = null;
    await clientRef.current?.leave().catch(() => {});
  }, []);

  return {
    status,
    error,
    localTrack,
    remoteTrack,
    remoteUser,
    micOn,
    camOn,
    sharing,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    hangUp
  };
}