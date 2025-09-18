import { Experience } from "@/app/core/types";

interface FixedPricePurchaseProps {
    fixedPrice: NonNullable<Experience['fixedPricing']>;
    dictionary: {
        price_not_available: string;
        items_text: string;
        buy_now_button: string;
    };
    onBuyClick: () => void;
}

export default function FixedPricePurchase({ fixedPrice, dictionary, onBuyClick }: FixedPricePurchaseProps) {
    return (
        <div className="bg-neutral-100 shadow-xl p-8 flex flex-col items-center">
            <div className="text-2xl font-bold mb-2">
                {fixedPrice.price !== null && fixedPrice.price !== undefined 
                    ? `$${fixedPrice.price.toFixed(2)}` 
                    : dictionary.price_not_available
                }
            </div>
            <div className="text-sm text-neutral-700 mb-4">{fixedPrice.quantity} {dictionary.items_text}</div>
            <button className="bg-black text-white px-8 py-3 w-full sm:w-auto" onClick={onBuyClick}>
                {dictionary.buy_now_button}
            </button>
        </div>
    );
}