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
      toast.info(t("scan.notQr"), { description: t("scan.notQrDesc") });
      return;
    }
    stopCamera();
    toast.success(t("scan.scannedToast"), { description: t("scan.scannedDesc", { id }) });
    navigate(`/records/${id}`);
  };

  const startCamera = async () => {
    if (!videoRef.current) return;
    setCameraState("starting");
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
      if (name === "NotAllowedError" || name === "SecurityError" || name === "NotFoundError" || name === "OverconstrainedError") {
        setCameraState("denied");
      } else {
        setCameraState("error");
      }
    }
  };

  const submitManual = () => {
    const err = patientIdErrorKey(manualValue);
    if (err) {
      setManualError(t(`records.lookupErr.${err}`));
      return;
    }
    const id = manualValue.trim();
    toast.success(t("scan.lookingUp"), { description: t("scan.scannedDesc", { id }) });
    navigate(`/records/${id}`);
  };

  const onPickFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("scan.imagesOnly"), { description: t("scan.imagesOnlyDesc") });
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
        toast.error(t("scan.noQrFound"), { description: t("scan.noQrFoundDesc") });
      } finally {
        setDecoding(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const cameraDisabled = cameraState === "denied" || cameraState === "error";
  const denied = cameraState === "denied";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={t("scan.title")} description={t("scan.desc")} />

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
              <Camera className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.camera")}
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex-1">
              <Keyboard className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.manual")}
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex-1">
              <ImagePlus className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.upload")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="camera" className="mt-4 space-y-3">
            {cameraDisabled ? (
              <div className="flex flex-col items-center gap-3 rounded-card border border-dashed px-6 py-12 text-center">
                <CameraOff className="size-[18px] text-muted-foreground" strokeWidth={1.5} aria-hidden />
                <p className="text-sm font-medium leading-5">
                  {denied ? t("scan.cameraDenied") : t("scan.cameraError")}
                </p>
                <p className="max-w-sm text-sm leading-5 text-muted-foreground">
                  {denied ? t("scan.cameraDeniedDesc") : t("scan.cameraErrorDesc")}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setTab("manual")}>
                    <Keyboard className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.enterIdManually")}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setTab("upload")}>
                    <ImagePlus className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.uploadQrImage")}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative overflow-hidden rounded-card border bg-black">
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="aspect-video w-full object-cover"
                    aria-label={t("scan.cameraPreview")}
                  />
                  {cameraState === "scanning" ? (
                    <div className="pointer-events-none absolute inset-6 sm:inset-12" aria-hidden>
                      {/* scanner corner brackets: symmetric, so physical classes are safe here */}
                      <span className="absolute left-0 top-0 size-9 rounded-tl-lg border-l-[3px] border-t-[3px] border-white" />
                      <span className="absolute right-0 top-0 size-9 rounded-tr-lg border-r-[3px] border-t-[3px] border-white" />
                      <span className="absolute bottom-0 left-0 size-9 rounded-bl-lg border-b-[3px] border-l-[3px] border-white" />
                      <span className="absolute bottom-0 right-0 size-9 rounded-br-lg border-b-[3px] border-r-[3px] border-white" />
                      <span className="absolute inset-x-0 bottom-3 text-center text-xs font-medium text-white/90">
                        {t("scan.alignQr")}
                      </span>
                    </div>
                  ) : null}
                  {cameraState !== "scanning" ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                      <p className="flex items-center gap-2 text-sm text-white/85">
                        <ScanLine className="size-4" strokeWidth={1.5} aria-hidden />
                        {cameraState === "starting" ? t("scan.startingCamera") : t("scan.cameraOff")}
                      </p>
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {cameraState === "scanning" ? (
                    <Button variant="outline" onClick={stopCamera}>
                      <Square className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.stopCameraBtn")}
                    </Button>
                  ) : (
                    <Button onClick={startCamera} disabled={cameraState === "starting"}>
                      <Camera className="size-4" strokeWidth={1.5} aria-hidden />
                      {cameraState === "starting" ? t("scan.startingCamera") : t("scan.startCamera")}
                    </Button>
                  )}
                  <p className="text-xs leading-4 text-muted-foreground">{t("scan.httpsHint")}</p>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="manual" className="mt-4 space-y-3">
            <div className="space-y-1">
              <div className="flex gap-2">
                <Input
                  value={manualValue}
                  onChange={(e) => {
                    setManualValue(e.target.value.replace(/\D/g, "").slice(0, 12));
                    setManualError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && submitManual()}
                  inputMode="numeric"
                  placeholder={t("scan.manualPh")}
                  aria-label={t("records.patientIdLabel")}
                  aria-invalid={Boolean(manualError)}
                  className="tabular-nums"
                />
                <Button onClick={submitManual}>{t("scan.manualBtn")}</Button>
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
              {t("scan.useDemoId", { id: DEMO_ID })}
            </button>
          </TabsContent>

          <TabsContent value="upload" className="mt-4 space-y-3">
            <div className="flex flex-col items-center gap-3 rounded-card border border-dashed px-6 py-10 text-center">
              {preview ? (
                <img src={preview} alt={t("scan.qrPreviewAlt")} className="max-h-40 rounded-control border" />
              ) : (
                <ImagePlus className="size-[18px] text-muted-foreground" strokeWidth={1.5} aria-hidden />
              )}
              <p className="text-sm leading-5 text-muted-foreground">
                {decoding ? t("scan.decoding") : t("scan.pickPhoto")}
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
                <ImagePlus className="size-4" strokeWidth={1.5} aria-hidden /> {t("scan.uploadBtn")}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      <p className="text-xs leading-4 text-muted-foreground">{t("scan.deepLinkNote")}</p>
    </div>
  );
}
