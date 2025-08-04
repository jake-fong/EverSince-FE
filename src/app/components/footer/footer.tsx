import Link from "next/link";

interface FooterProps {
  dictionary: {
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
        <div className="flex flex-col w-1/2 text-sm justify-start">
          <div>Connect with Us</div>

          <div className="flex flex-row">
            Social Icons
          </div>

          <div>Need Help? Email us at concierge@eversince.club</div>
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