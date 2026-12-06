"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import { Camera, CameraOff, ScanLine, Search, AlertTriangle } from "lucide-react";
import { extractQrToken } from "@/utils/qrParser";

export default function ScanQRPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const tick = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        });

        if (code && code.data) {
          const token = extractQrToken(code.data);
          if (token) {
            stopCamera();
            router.push(`/emergency/${encodeURIComponent(token)}`);
            return;
          } else {
            setCameraError(
              "QR code detected, but it is not a recognized QR Safety ID link."
            );
          }
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setCameraError(
          "Camera permission was denied. Please grant camera access in your browser and try again."
        );
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        setCameraError("No camera device was detected on this device.");
      } else {
        setCameraError("Unable to start camera. You can enter the QR URL or token below.");
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const token = extractQrToken(manualInput);
    if (!token) {
      setManualError("Please enter a valid emergency QR URL or token identifier.");
      return;
    }
    router.push(`/emergency/${encodeURIComponent(token)}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-emergency-600 text-white flex items-center justify-center mx-auto">
          <ScanLine className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-navy-800">Scan Emergency QR Code</h1>
        <p className="text-sm text-slate-600">
          Point your camera at a person&apos;s Safety QR code to open their consent-approved
          emergency profile. No login required.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="relative aspect-video w-full rounded-2xl bg-navy-900 overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${scanning ? "block" : "hidden"}`}
          />
          <canvas ref={canvasRef} className="hidden" />
          {!scanning && (
            <div className="text-center text-navy-100 p-6 space-y-3">
              <Camera className="w-12 h-12 mx-auto opacity-80" />
              <p className="text-sm">Camera preview is paused</p>
            </div>
          )}
          {scanning && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-white/80 rounded-2xl shadow-[0_0_0_9999px_rgba(6,24,43,0.45)]" />
            </div>
          )}
        </div>

        {cameraError && (
          <div className="p-3.5 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{cameraError}</span>
          </div>
        )}

        <div className="flex justify-center">
          {!scanning ? (
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-semibold text-sm transition"
            >
              <Camera className="w-4 h-4" />
              Enable Camera &amp; Scan
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-semibold text-sm transition"
            >
              <CameraOff className="w-4 h-4" />
              Stop Camera
            </button>
          )}
        </div>
      </div>

      {/* Manual token fallback */}
      <form
        onSubmit={handleManualSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3"
      >
        <h2 className="font-bold text-navy-800 text-sm">Or Enter QR Token / Link Manually</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Paste https://.../emergency/TOKEN or token"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold"
          >
            <Search className="w-4 h-4" />
            Open Profile
          </button>
        </div>
        {manualError && <p className="text-xs text-emergency-600">{manualError}</p>}
      </form>
    </div>
  );
}
