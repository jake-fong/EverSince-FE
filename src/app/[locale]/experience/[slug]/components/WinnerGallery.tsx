import Image from 'next/image';
import Masonry from 'react-masonry-css';

interface WinnerGalleryProps {
	winnerImages: Array<{ url: string }>;
	dictionary: {
			winner_images_not_available: string;
	};
}

export default function WinnerGallery({ winnerImages, dictionary }: WinnerGalleryProps) {
	const breakpointColumnsObj = {
			default: 3,
			1100: 2,
			700: 1
	};

	if (!winnerImages || winnerImages.length === 0) {
		return (
			<div className="bg-neutral-100 shadow-xl p-4 sm:p-8">
					<p className="text-center text-neutral-500">{dictionary.winner_images_not_available}</p>
			</div>
		);
	}

	return (
		<div className="bg-neutral-100 shadow-xl p-4 sm:p-8">
			<Masonry
				breakpointCols={breakpointColumnsObj}
				className="my-masonry-grid"
				columnClassName="my-masonry-grid_column"
			>
				{winnerImages.map((img) => (
					<div key={img.url}>
						<Image
							src={img.url}
							alt={'Winner image'} 
							width={400}
							height={400}
							style={{ width: '100%', height: 'auto' }}
						/>
					</div>
				))}
			</Masonry>
		</div>
	);
}