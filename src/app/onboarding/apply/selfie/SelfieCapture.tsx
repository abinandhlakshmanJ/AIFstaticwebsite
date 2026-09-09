"use client";

import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Button } from "@/components/ui/primitives";
import { submitSelfie } from "../actions";

const videoConstraints = {
  width: 720,
  height: 720,
  facingMode: "user"
};

interface SelfieCaptureProps {
  existingSelfieUrl?: string;
}

export function SelfieCapture({ existingSelfieUrl }: SelfieCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(existingSelfieUrl || null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setImageSrc(imageSrc);
    }
  }, [webcamRef]);

  const retake = () => {
    setImageSrc(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageSrc) return;
    
    setIsSubmitting(true);
    
    try {
      const formData = new FormData();

      if (imageSrc.startsWith("data:")) {
        // Convert base64 to Blob manually to avoid "Failed to fetch" issues with large data URIs
        const byteString = atob(imageSrc.split(',')[1]);
        const mimeString = imageSrc.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: mimeString });
        const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
        formData.append("selfieFile", file);
      }
      
      await submitSelfie(formData);
    } catch (error) {
      console.error("Error submitting selfie", error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-6">
      <div className="rounded-xl border-2 border-dashed border-line bg-paper-2 overflow-hidden flex flex-col items-center justify-center p-4">
        {!imageSrc ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              className="w-full max-w-sm rounded-lg shadow-md mb-4"
              mirrored={true}
            />
            <Button type="button" onClick={capture}>
              Take Photo
            </Button>
            <p className="text-xs text-muted mt-3">Position your face clearly in the frame.</p>
          </>
        ) : (
          <>
            <img src={imageSrc} alt="Selfie preview" className="w-full max-w-sm rounded-lg shadow-md mb-4" />
            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={retake} disabled={isSubmitting}>
                Retake
              </Button>
            </div>
            <p className="text-xs text-muted mt-3">Liveness check runs automatically on submit.</p>
          </>
        )}
      </div>

      {imageSrc && (
        <form onSubmit={handleSubmit}>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit selfie & continue"}
          </Button>
        </form>
      )}
    </div>
  );
}
