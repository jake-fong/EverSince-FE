import { Experience } from "@/app/core/types";

interface SweepstakesPricingProps {
prices: NonNullable<Experience['sweepstakesPricing']>;
dictionary: {
	enter_button: string;
	free_entry: string;
};
onEnterClick: (price: number, entries: number) => void;
onFreeEntryClick: () => void;
}

export default function SweepstakesPricing({ prices, dictionary, onEnterClick, onFreeEntryClick }: SweepstakesPricingProps) {
	const priceOptions = [
		{ price: prices.priceOption1, desc: prices.priceDescription1, entries: prices.priceEntry1 },
		{ price: prices.priceOption2, desc: prices.priceDescription2, entries: prices.priceEntry2 },
		{ price: prices.priceOption3, desc: prices.priceDescription3, entries: prices.priceEntry3 },
		{ price: prices.priceOption4, desc: prices.priceDescription4, entries: prices.priceEntry4 },
	];

	return (
		<div className="flex flex-col justify-center bg-neutral-100 shadow-xl px-4 sm:px-8 pt-8">
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				{priceOptions.map((opt, index) => (
					(opt.price && opt.entries) && (
						<div key={index} className="flex flex-col justify-center items-center border py-8 px-4">
							<div className="text-4xl sm:text-5xl mb-4">${opt.price}</div>
							<div className="text-sm font-medium text-center px-2 sm:px-8 mb-4 min-h-[40px]">{opt.desc}</div>
							<button 
								className="bg-neutral-950 hover:bg-neutral-800 text-white text-sm px-12 py-3 cursor-pointer w-full sm:w-auto"
								onClick={() => onEnterClick(opt.price!, opt.entries!)}
							>
								{dictionary.enter_button}
							</button>
						</div>
					)
				))}
			</div>
		
			<button onClick={onFreeEntryClick} className="text-sm font-medium text-neutral-800 hover:text-neutral-600 hover:underline my-6 cursor-pointer self-center">
				{dictionary.free_entry}
			</button>
		</div>
	);
}