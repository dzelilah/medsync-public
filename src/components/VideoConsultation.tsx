"use client";

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import stompService from '../utils/socket';
import { IMessage } from '@stomp/stompjs';

interface VideoConsultationProps {
  receiverId: string;
  receiverName: string;
  receiverType: 'doctor' | 'patient';
  onEndCall: () => void;
}

export default function VideoConsultation({ receiverId, receiverName, onEndCall }: VideoConsultationProps) {
  const { user, token } = useAuth();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  useEffect(() => {
    if (!user || !token) return;

    const peerConfig = {
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    };

    peerConnectionRef.current = new RTCPeerConnection(peerConfig);

    const pc = peerConnectionRef.current;

    const setupStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        stream.getTracks().forEach(track => pc.addTrack(track, stream));
      } catch (error) {
        console.error("Error accessing media devices.", error);
      }
    };
    
    setupStream();
    
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        stompService.sendMessage('/app/video/ice-candidate', {
          to: receiverId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };
    
    const connectAndSubscribe = async () => {
        await stompService.connect(token);
        
        stompService.subscribe(`/user/${user.id}/queue/video`, (message: IMessage) => {
            const data = JSON.parse(message.body);
            switch (data.type) {
                case 'offer':
                    handleReceiveOffer(data.offer);
                    break;
                case 'answer':
                    handleReceiveAnswer(data.answer);
                    break;
                case 'ice-candidate':
                    handleNewICECandidate(data.candidate);
                    break;
                default:
                    break;
            }
        });
    };

    connectAndSubscribe();

    const handleReceiveOffer = async (offer: RTCSessionDescriptionInit) => {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      stompService.sendMessage('/app/video/answer', { to: receiverId, answer });
    };

    const handleReceiveAnswer = async (answer: RTCSessionDescriptionInit) => {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const handleNewICECandidate = async (candidate: RTCIceCandidateInit) => {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    };
    
    // Clean up on component unmount
    return () => {
      pc.close();
      stompService.disconnect();
    };

  }, [user, token, receiverId]);
  
  const startCall = async () => {
    if (!peerConnectionRef.current) return;
    const pc = peerConnectionRef.current;
    
    try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        stompService.sendMessage('/app/video/offer', { to: receiverId, offer });
    } catch (error) {
        console.error("Error creating offer:", error);
    }
  };

  const toggleMute = () => {
    if (!localVideoRef.current?.srcObject) return;
    const stream = localVideoRef.current.srcObject as MediaStream;
    stream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    if (!localVideoRef.current?.srcObject) return;
    const stream = localVideoRef.current.srcObject as MediaStream;
    stream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
    setIsCameraOff(!isCameraOff);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white p-4">
        <div className="relative flex-1 grid grid-cols-2 gap-2">
            <div>
                <video ref={localVideoRef} autoPlay muted className="w-full h-full object-cover rounded-lg" />
                <div className="absolute bottom-2 left-2 text-sm bg-black bg-opacity-50 p-1 rounded">{user?.name} (You)</div>
            </div>
            <div>
                <video ref={remoteVideoRef} autoPlay className="w-full h-full object-cover rounded-lg bg-gray-800" />
                <div className="absolute bottom-2 right-2 text-sm bg-black bg-opacity-50 p-1 rounded">{receiverName}</div>
            </div>
        </div>
        <div className="flex justify-center items-center gap-4 mt-4">
            <button onClick={startCall} className="bg-green-600 p-3 rounded-full hover:bg-green-700">
                Start Call
            </button>
            <button onClick={toggleMute} className={`p-3 rounded-full ${isMuted ? 'bg-red-600' : 'bg-gray-600'}`}>
                {isMuted ? 'Unmute' : 'Mute'}
            </button>
            <button onClick={toggleCamera} className={`p-3 rounded-full ${isCameraOff ? 'bg-red-600' : 'bg-gray-600'}`}>
                {isCameraOff ? 'Cam On' : 'Cam Off'}
            </button>
            <button onClick={onEndCall} className="bg-red-600 p-3 rounded-full hover:bg-red-700">
                End Call
            </button>
        </div>
    </div>
  );
} 