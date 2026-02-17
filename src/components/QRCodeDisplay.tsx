import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";

interface QRCodeDisplayProps {
  url: string;
}

export function QRCodeDisplay({ url }: QRCodeDisplayProps) {
  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    toast("Link copied!", { description: "Share it with your customers" });
  };

  const downloadQR = () => {
    const svg = document.querySelector("#vendor-qr svg");
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    const img = new window.Image();
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 512, 512);
      const a = document.createElement("a");
      a.download = "menu-qr-code.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-card rounded-xl border border-border shadow-md">
      <h3 className="font-semibold text-lg">Your QR Code</h3>
      <div id="vendor-qr" className="bg-background p-4 rounded-xl">
        <QRCodeSVG value={url} size={180} level="H" fgColor="hsl(20, 14%, 10%)" />
      </div>
      <div className="flex gap-2 w-full">
        <Button onClick={copyUrl} variant="outline" className="flex-1 gap-2">
          <Copy className="h-4 w-4" /> Copy Link
        </Button>
        <Button onClick={downloadQR} variant="outline" className="flex-1 gap-2">
          <Download className="h-4 w-4" /> Download
        </Button>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-primary hover:underline flex items-center gap-1"
      >
        Open Live Site <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
