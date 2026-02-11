import React, { useEffect, useRef, useState } from "react";
import Peer from "simple-peer";
import { useLocation, useNavigate } from "react-router-dom";
import { socket } from "../../type/socket";

interface PeerRef {
  peerID: string;
  peer: Peer.Instance;
}

const Room: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    email: string;
    roll: string;
    roomId: string;
  };

  if (!state) {
    navigate("/");
    return null;
  }

  const { email, roll, roomId } = state;

  const [peers, setPeers] = useState<Peer.Instance[]>([]);
  const peersRef = useRef<PeerRef[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const localVideo = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    initMedia();

    return () => {
      socket.disconnect();
    };
  }, []);

  const initMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;

      if (localVideo.current) {
        localVideo.current.srcObject = stream;
      }

      socket.emit("join-room", { roomId, email, roll });

      socket.on("all-users", (users: any[]) => {
        const peersArr: Peer.Instance[] = [];

        users.forEach((user) => {
          const peer = createPeer(user.id, stream);
          peersRef.current.push({ peerID: user.id, peer });
          peersArr.push(peer);
        });

        setPeers(peersArr);
      });

      socket.on("user-joined", (user: any) => {
        const peer = addPeer(user.id, stream);
        peersRef.current.push({ peerID: user.id, peer });
        setPeers((prev) => [...prev, peer]);
      });

      socket.on("signal", ({ from, data }) => {
        const peerObj = peersRef.current.find(p => p.peerID === from);
        peerObj?.peer.signal(data);
      });

      socket.on("user-left", (id: string) => {
        peersRef.current = peersRef.current.filter(p => p.peerID !== id);
        setPeers(peersRef.current.map(p => p.peer));
      });

    } catch (err) {
      console.error(err);
      alert("Camera/Microphone permission denied");
    }
  };

  const createPeer = (remoteId: string, stream: MediaStream) => {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
    });

    peer.on("signal", (data) => {
      socket.emit("signal", { to: remoteId, data });
    });

    return peer;
  };

  const addPeer = (remoteId: string, stream: MediaStream) => {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
    });

    peer.on("signal", (data) => {
      socket.emit("signal", { to: remoteId, data });
    });

    return peer;
  };

  const shareScreen = async () => {
    if (!streamRef.current) return;

    const screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
    });

    const screenTrack = screenStream.getTracks()[0];
    const videoTrack = streamRef.current.getVideoTracks()[0];

    peersRef.current.forEach(({ peer }) => {
      peer.replaceTrack(videoTrack, screenTrack, streamRef.current!);
    });

    screenTrack.onended = () => {
      peersRef.current.forEach(({ peer }) => {
        peer.replaceTrack(screenTrack, videoTrack, streamRef.current!);
      });
    };
  };

  const recordCall = () => {
    if (!streamRef.current) return;

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(streamRef.current);

    recorder.ondataavailable = (e) => chunks.push(e.data);

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "recording.webm";
      a.click();
    };

    recorder.start();

    setTimeout(() => recorder.stop(), 10000);
  };

  return (
    <div>
      <h2>Room: {roomId}</h2>
      <p>{email} ({roll})</p>

      <video ref={localVideo} autoPlay playsInline muted />

      <div>
        {peers.map((peer, i) => (
          <Video key={i} peer={peer} />
        ))}
      </div>

      <button onClick={shareScreen}>Share Screen</button>
      <button onClick={recordCall}>Record</button>
      <button onClick={() => navigate("/")}>Leave</button>
    </div>
  );
};

const Video: React.FC<{ peer: Peer.Instance }> = ({ peer }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    peer.on("stream", (stream) => {
      if (ref.current) ref.current.srcObject = stream;
    });

    return () => {
      peer.removeAllListeners("stream");
    };
  }, [peer]);

  return <video ref={ref} autoPlay playsInline />;
};

export default Room;
