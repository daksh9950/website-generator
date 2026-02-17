import { useRef, useEffect } from "react";

interface MenuPreviewProps {
  html: string;
}

export function MenuPreview({ html }: MenuPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
      }
    }
  }, [html]);

  return (
    <div className="rounded-xl overflow-hidden border-2 border-border shadow-lg bg-card">
      <div className="bg-muted px-4 py-2 flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-destructive/60" />
          <div className="w-3 h-3 rounded-full bg-primary/40" />
          <div className="w-3 h-3 rounded-full bg-accent/60" />
        </div>
        <span className="text-xs text-muted-foreground ml-2">Preview</span>
      </div>
      <iframe
        ref={iframeRef}
        title="Menu Preview"
        className="w-full h-[500px] bg-background"
        sandbox="allow-same-origin"
      />
    </div>
  );
}
