import Link from "next/link";
import Image from "next/image";

export default function AuthFooter() {
  return (
    <footer className="text-left p-4 bg-transparent text-white">
      <div className="flex flex-row space-x-4">
        <Link href="https://facebook.com/eversinceclub" aria-label="Facebook" className="cursor-pointer">
          <Image src="/icons/fb.png" alt="Facebook Icon" width={30} height={30} />
        </Link>
        <Link href="https://instagram.com/eversinceclub" aria-label="Instagram" className="cursor-pointer">
          <Image src="/icons/ig.png" alt="Instagram Icon" width={30} height={30} />
        </Link>
        <Link href="https://www.youtube.com/channel/UCW4-wRNT8HJg7RD1AWdszSQ/" aria-label="YouTube" className="cursor-pointer">
          <Image src="/icons/yt.png" alt="YouTube Icon" width={30} height={30} />
        </Link>
        <Link href="https://wa.me/8860958107355" aria-label="WhatsApp" className="cursor-pointer">
          <Image src="/icons/whatsapp.png" alt="WhatsApp Icon" width={30} height={30} />
        </Link>
        <Link href="https://line.me/R/ti/p/@089hkqjv" aria-label="Line" className="cursor-pointer">
          <Image src="/icons/line.png" alt="Line Icon" width={30} height={30} />
        </Link>
      </div>
    </footer>
  );
}