// ---------------------------------------------------------------------------
// QRCode Component - Displays QR code for player connection
// ---------------------------------------------------------------------------

interface QRCodeProps {
  qrCode: string;
  className?: string;
}

export default function QRCode({ qrCode, className }: QRCodeProps) {
  if (!qrCode) return null;

  return (
    <div
      className={
        className ||
        "pixel-box mx-auto my-[20px] inline-block bg-white p-[18px]"
      }
    >
      <img src={qrCode} alt="QR Code" className="pixel-canvas h-[280px] w-[280px]" />
    </div>
  );
}
