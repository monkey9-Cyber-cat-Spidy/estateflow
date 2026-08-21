import { UploadCloud, X } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

function FileUpload({
  accept,
  multiple = false,
  onFilesChange,
  label = "Click to upload or drag and drop",
  hint,
  disabled = false,
  className,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const arr = Array.from(files);
    setSelectedFiles(arr);
    onFilesChange(arr);
  };

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    const next = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(next);
    onFilesChange(next);
  };

  return (
    <div className={cn("w-full", className)}>
      <button
        type="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-ocid="file-upload.dropzone"
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border bg-muted px-6 py-10 text-center",
          "transition-colors duration-200 cursor-pointer outline-none",
          "hover:border-primary hover:bg-muted/70",
          "focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          isDragOver && "border-primary bg-primary/5",
          disabled && "pointer-events-none opacity-50 cursor-not-allowed",
        )}
      >
        <UploadCloud
          className={cn(
            "size-8 shrink-0 transition-colors duration-200",
            isDragOver ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden
        />
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">{label}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
        aria-hidden
        tabIndex={-1}
      />

      {selectedFiles.length > 0 && (
        <ul className="mt-3 space-y-1" data-ocid="file-upload.list">
          {selectedFiles.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm"
              data-ocid={`file-upload.item.${i + 1}`}
            >
              <span className="min-w-0 truncate text-foreground">
                {file.name}
              </span>
              <button
                type="button"
                onClick={() => removeFile(i)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                data-ocid={`file-upload.remove_button.${i + 1}`}
                className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors duration-200 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { FileUpload };
export type { FileUploadProps };
