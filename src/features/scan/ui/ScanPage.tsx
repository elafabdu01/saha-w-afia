"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { Camera, CameraOff, ImagePlus, Keyboard, ScanLine, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppRouter } from "@/core/router";
import { useI18n } from "@/core/i18n";
import { patientIdErrorKey } from "@/core/utils/validate";
import { PageHeader } from "@/shared/components/PageHeader";

type CameraState = "idle" | "starting" | "scanning" | "denied" | "error";

const DEMO_ID = "249874672148";

export default function ScanPage() {
  const { navigate } = useAppRouter();
  const { t } = useI18n();
  const [tab, setTab] = useState("camera");

  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [cameraMessage, setCameraMessage] = useState("");

  // manual tab
  const [manualValue, setManualValue] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  // upload tab
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [decoding, setDecoding] = useState(false);

  const getReader = () => {
    readerRef.current ??= new BrowserMultiFormatReader();
    return readerRef.current;
  };

  const stopCamera = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setCameraState("idle");
  };

  useEffect(() => () => controlsRef.current?.stop(), []);

  const handleDecoded = (text: string) => {
    const id = text.trim();
    if (!/^\d{12}$/.test(id)) {
      toast.info("Not a patient QR", {
        description: "Health cards encode a 12-digit patient ID — keep scanning.",
      });
      return;
    }
    stopCamera();
    toast.success("Patient scanned", { description: `Opening records for patient ${id}.` });
    navigate(`/records/${id}`);
  };

  const startCamera = async () => {
    if (!videoRef.current) return;
    setCameraState("starting");
    setCameraMessage("");
    try {
      controlsRef.current = await getReader().decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result) => {
          if (result) handleDecoded(result.getText());
        }
      );
      setCameraState("scanning");
    } catch (err) {
      const name = (err as { name?: string })?.name ?? "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setCameraState("denied");
        setCameraMessage("Camera permission was denied.");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setCameraState("denied");
        setCameraMessage("No camera was found on this device.");
      } else {
        setCameraState("error");
        setCameraMessage("The camera could not be started in this context.");
      }
    }
  };

  const submitManual = () => {
    const err = patientIdErrorKey(manualValue);
    if (err) {
      setManualError(t(`records.lookupErr.${err}`));
      return;
    }
    toast.success("Looking up patient", { description: `Opening records for ${manualValue.trim()}.` });
    navigate(`/records/${manualValue.trim()}`);
  };

  const onPickFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Images only", { description: "Pick a PNG or JPG of the QR code." });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setPreview(dataUrl);
      setDecoding(true);
      try {
        const result = await getReader().decodeFromImageUrl(dataUrl);
        handleDecoded(result.getText());
      } catch {
        toast.error("No QR code found", {
          description: "Try a sharper, well-lit photo of the health card.",
        });
      } finally {
        setDecoding(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const cameraDisabled = cameraState === "denied";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Scan Patient QR"
        description="Point the camera at a health card — or fall back to manual ID entry and image upload."
      />

      <Card className="p-4 sm:p-6">
        <Tabs
          value={tab}
          onValueChange={(v) => {
            if (v !== "camera") stopCamera();
            setTab(v);
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="camera" className="flex-1">
              <Camera className="size-4" aria-hidden /> Camera
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex-1">
              <Keyboard className="size-4" aria-hidden /> Enter ID
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex-1">
              <ImagePlus className="size-4" aria-hidden /> Upload QR
            </TabsTrigger>
          </TabsList>

          <TabsContent value="camera" className="mt-4 space-y-3">
            {cameraDisabled ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                  <CameraOff className="size-6 text-muted-foreground" aria-hidden />
                </span>
                <p className="font-medium">Camera unavailable</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  {cameraMessage ||
                    "This context can't open a camera."}{" "}
                  The web fallbacks below do the same job.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setTab("manual")}>
                    <Keyboard className="size-4" aria-hidden /> Enter ID manually
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setTab("upload")}>
                    <ImagePlus className="size-4" aria-hidden /> Upload a QR image
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative overflow-hidden rounded-2xl border bg-black">
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="aspect-video w-full object-cover"
                    aria-label="Camera preview"
                  />
                  {cameraState === "scanning" ? (
                    <div className="pointer-events-none absolute inset-6 sm:inset-12" aria-hidden>
                      <span className="absolute left-0 top-0 size-9 rounded-tl-lg border-l-[3px] border-t-[3px] border-white" />
                      <span className="absolute right-0 top-0 size-9 rounded-tr-lg border-r-[3px] border-t-[3px] border-white" />
                      <span className="absolute bottom-0 left-0 size-9 rounded-bl-lg border-b-[3px] border-l-[3px] border-white" />
                      <span className="absolute bottom-0 right-0 size-9 rounded-br-lg border-b-[3px] border-r-[3px] border-white" />
                      <span className="absolute inset-x-0 bottom-3 text-center text-xs font-medium text-white/90">
                        Align the patient QR inside the frame
                      </span>
                    </div>
                  ) : null}
                  {cameraState !== "scanning" ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                      <p className="flex items-center gap-2 text-sm text-white/85">
                        <ScanLine className="size-4" aria-hidden />
                        {cameraState === "starting" ? "Starting camera…" : "Camera is off"}
                      </p>
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {cameraState === "scanning" ? (
                    <Button variant="outline" onClick={stopCamera}>
                      <Square className="size-4" aria-hidden /> Stop camera
                    </Button>
                  ) : (
                    <Button onClick={startCamera} disabled={cameraState === "starting"}>
                      <Camera className="size-4" aria-hidden />
                      {cameraState === "starting" ? "Starting…" : "Start camera"}
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Needs an HTTPS page and camera permission — the fallbacks work everywhere.
                  </p>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="manual" className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <Input
                  value={manualValue}
                  onChange={(e) => {
                    setManualValue(e.target.value.replace(/\D/g, "").slice(0, 12));
                    setManualError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && submitManual()}
                  inputMode="numeric"
                  placeholder={`Patient ID — e.g. ${DEMO_ID}`}
                  aria-label="Patient ID"
                  aria-invalid={Boolean(manualError)}
                />
                <Button onClick={submitManual}>Look up</Button>
              </div>
              {manualError ? (
                <p className="text-xs text-destructive" role="alert">
                  {manualError}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              className="text-xs text-primary hover:underline"
              onClick={() => setManualValue(DEMO_ID)}
            >
              Use the demo patient ID ({DEMO_ID})
            </button>
          </TabsContent>

          <TabsContent value="upload" className="mt-4 space-y-3">
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-10 text-center">
              {preview ? (
                <img src={preview} alt="Selected QR image preview" className="max-h-40 rounded-xl border" />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                  <ImagePlus className="size-6 text-muted-foreground" aria-hidden />
                </span>
              )}
              <p className="text-sm text-muted-foreground">
                {decoding ? "Decoding…" : "Pick a photo or screenshot of a patient health card."}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  onPickFile(e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
              />
              <Button
                variant="outline"
                disabled={decoding}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-4" aria-hidden /> Choose QR image
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      <p className="text-xs text-muted-foreground">
        Scans resolve to{" "}
        <span className="font-mono">#/records/&lt;patient-id&gt;</span> deep links, so the same
        QR opens the same history on any device.
      </p>
    </div>
  );
}
