import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  preview: string | null;
  onClear: () => void;
}

export function ImageUploader({ onImageSelected, preview, onClear }: ImageUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onImageSelected(acceptedFiles[0]);
      }
    },
    [onImageSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  if (preview) {
    return (
      <div className="relative rounded-xl overflow-hidden border-2 border-primary/20 shadow-lg">
        <img src={preview} alt="Menu preview" className="w-full max-h-80 object-cover" />
        <button
          onClick={onClear}
          className="absolute top-3 right-3 bg-foreground/70 text-background rounded-full p-1.5 hover:bg-foreground/90 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300",
        isDragActive
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-muted/50"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          {isDragActive ? (
            <Image className="h-8 w-8 text-primary animate-pulse" />
          ) : (
            <Upload className="h-8 w-8 text-primary" />
          )}
        </div>
        <div>
          <p className="font-semibold text-lg">
            {isDragActive ? "Drop your menu here!" : "Upload Menu Photo"}
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Drag & drop or click • JPG, PNG, WebP • Max 10MB
          </p>
        </div>
      </div>
    </div>
  );
}
