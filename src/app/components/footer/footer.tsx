import Link from "next/link";
import Image from "next/image";

interface FooterProps {
  dictionary: {
    connect_with_us: string;
    need_help: string;
    experience: string;
    experiences: string;
    sweepstakes: string;
    fixed_price: string;
    categories: string;
    locations: string;
    aboutUs: string;
    eversince: string;
    press: string;
    impact: string;
    support: string;
    privacy: string;
    termsandconditions: string;
    copyright_notice: string;
  };
}

export default function Footer({ dictionary }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const copyrightText = dictionary.copyright_notice.replace('{year}', currentYear.toString());

  return (
    <footer className="flex flex-col px-16 py-16 bg-neutral-800 text-white">
      
      <div className="flex flex-row mb-8">
        {/* Footer Social Icons Section */}
        <div className="flex flex-col w-1/2 text-sm justify-start space-y-4">
          <div>{dictionary.connect_with_us}</div>

          <div className="flex flex-row space-x-4">
            <Link href="https://facebook.com/eversinceclub" aria-label="Facebook">
              <Image src="/icons/fb.png" alt="Facebook Icon" width={40} height={40} />
            </Link>
            <Link href="https://instagram.com/eversinceclub" aria-label="Instagram">
              <Image src="/icons/ig.png" alt="Instagram Icon" width={40} height={40} />
            </Link>
            <Link href="https://www.youtube.com/channel/UCW4-wRNT8HJg7RD1AWdszSQ/" aria-label="YouTube">
              <Image src="/icons/yt.png" alt="YouTube Icon" width={40} height={40} />
            </Link>
            <Link href="https://wa.me/8860958107355" aria-label="WhatsApp">
              <Image src="/icons/whatsapp.png" alt="WhatsApp Icon" width={40} height={40} />
            </Link>
            <Link href="https://line.me/R/ti/p/@089hkqjv" aria-label="Line">
              <Image src="/icons/line.png" alt="Line Icon" width={40} height={40} />
            </Link>
          </div>

          <div>
            {dictionary.need_help}{' '}
            <a href="mailto:concierge@eversince.club" className="underline hover:text-gray-300">
              concierge@eversince.club
            </a>
          </div>
        </div>

        {/* Footer Link Section */}
        <div className="flex flex-row w-1/2 space-x-24 justify-start">

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.experience}
            </div>
            <Link href="/experience?filter=all">
              {dictionary.experiences}
            </Link>
            <Link href="/experience?filter=sweepstakes">
              {dictionary.sweepstakes}
            </Link>
            <Link href="/experience?filter=fixed-price">
              {dictionary.fixed_price}
            </Link>
            <Link href="/experiences">
              {dictionary.categories}
            </Link>
            <Link href="/experiences">
              {dictionary.locations}
            </Link>
          </div>

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.aboutUs}
            </div>
            <Link href="/about-us">
              {dictionary.eversince}
            </Link>
            <Link href="/press">
              {dictionary.press}
            </Link>
            <Link href="/impact">
              {dictionary.impact}
            </Link>
          </div>

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.support}
            </div>
            <Link href="/privacy">
              {dictionary.privacy}
            </Link>
            <Link href="/termsandconditions">
              {dictionary.termsandconditions}
            </Link>
          </div>
        </div>

        
      </div>

      <p className="text-sm">{copyrightText}</p>
    </footer>
  );
}
