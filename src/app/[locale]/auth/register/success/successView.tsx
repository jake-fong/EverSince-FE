'use client';

interface RegisterSuccessViewProps {
  dictionary: {
    title: string;
    message_line1: string;
    message_line2: string;
    message_line3: string;
  };
}

export default function RegisterSuccessView({ dictionary }: RegisterSuccessViewProps) {
  return (
    <div className="text-center bg-neutral-100 p-6 sm:p-10 shadow-xl max-w-lg mx-auto">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-14 h-14 sm:w-16 sm:h-16 text-[#A09167] mb-6 mx-auto"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
      <h1 className="text-xl sm:text-2xl font-normal text-neutral-800 mb-4">
        {dictionary.title}
      </h1>
      <p className="text-sm font-medium text-neutral-800 leading-relaxed">
        {dictionary.message_line1}
        <br />
        {dictionary.message_line2}
      </p>
      <p className="text-xs sm:text-sm text-neutral-500 mt-4">
        {dictionary.message_line3}
      </p>
    </div>
  );
}