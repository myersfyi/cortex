import { useEffect, useState } from "react";

export default function PhotoThumb({
  blob,
  alt,
  className,
}: {
  blob: Blob;
  alt?: string;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  if (!url) return null;
  return <img src={url} alt={alt ?? ""} className={className} />;
}
