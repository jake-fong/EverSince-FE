import Link from "next/link";
import Image from "next/image";
import { Locale } from "@/app/lib/locale";

interface FooterProps {
  dictionary: {
    connect_with_us: string;
    need_help: string;
    experience: string;
    experiences: string;
    sweepstakes: string;
    fixed_price: string;
    categories: string;
    locations:string;
    aboutUs: string;
    eversince: string;
    press: string;
    impact: string;
    support: string;
    privacy: string;
    termsofuse: string;
    copyright_notice: string;
  };
  locale: Locale; // Accept the current locale
}

export default function Footer({ dictionary, locale }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const copyrightText = dictionary.copyright_notice.replace('{year}', currentYear.toString());

  return (
    <footer className="flex flex-col px-6 py-12 md:px-16 bg-neutral-800 text-white">
      
      <div className="flex flex-col lg:flex-row mb-8">
        {/* Footer Social Icons Section */}
        <div className="flex flex-col w-full lg:w-1/2 text-sm space-y-4 items-center text-center lg:items-start lg:text-left mb-12 lg:mb-0">
          <div>{dictionary.connect_with_us}</div>

          <div className="flex flex-row space-x-4">
            <Link href="https://facebook.com/eversinceclub" aria-label="Facebook">
              <Image src="/icons/fb.png" alt="Facebook Icon" width={30} height={30} />
            </Link>
            <Link href="https://instagram.com/eversinceclub" aria-label="Instagram">
              <Image src="/icons/ig.png" alt="Instagram Icon" width={30} height={30} />
            </Link>
            <Link href="https://www.youtube.com/channel/UCW4-wRNT8HJg7RD1AWdszSQ/" aria-label="YouTube">
              <Image src="/icons/yt.png" alt="YouTube Icon" width={30} height={30} />
            </Link>
            <Link href="https://wa.me/8860958107355" aria-label="WhatsApp">
              <Image src="/icons/whatsapp.png" alt="WhatsApp Icon" width={30} height={30} />
            </Link>
            <Link href="https://line.me/R/ti/p/@089hkqjv" aria-label="Line">
              <Image src="/icons/line.png" alt="Line Icon" width={30} height={30} />
            </Link>
          </div>

          <div>
            {dictionary.need_help}{' '}
            <a href="mailto:concierge@eversince.club" className="underline hover:text-neutral-300">
              concierge@eversince.club
            </a>
          </div>
        </div>

        {/* Footer Link Section */}
        <div className="grid w-full lg:w-1/2 grid-cols-2 sm:grid-cols-3 gap-y-8 text-center sm:text-left">

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.experience}
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/experience?filter=all`}>
                {dictionary.experiences}
              </Link>
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/experience?filter=sweepstakes`}>
                {dictionary.sweepstakes}
              </Link>
            </div>
            <div className="text-white hover:text-[#A09167]">
            <Link href={`/${locale}/experience?filter=fixed-price`}>
              {dictionary.fixed_price}
            </Link>
            </div>
            {/* <Link href={`/${locale}/experiences`}> */}
              {/* {dictionary.categories} */}
            {/* </Link> */}
            {/* <Link href={`/${locale}/experiences`}> */}
              {/* {dictionary.locations} */}
            {/* </Link> */}
          </div>

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.aboutUs}
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/about-us`}>
                {dictionary.eversince}
              </Link>
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/press`}>
                {dictionary.press}
              </Link>
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/impact`}>
                {dictionary.impact}
              </Link>
            </div>
          </div>

          <div className="flex flex-col space-y-4 text-sm">
            <div className="font-semibold">
              {dictionary.support}
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/privacy`}>
                {dictionary.privacy}
              </Link>
            </div>
            <div className="text-white hover:text-[#A09167]">
              <Link href={`/${locale}/terms`}>
                {dictionary.termsofuse}
              </Link>
            </div>
          </div>
        </div>

        
      </div>

      <p className="text-sm text-center lg:text-left pt-8 mt-8 border-t border-neutral-700">{copyrightText}</p>
    </footer>
  );
}