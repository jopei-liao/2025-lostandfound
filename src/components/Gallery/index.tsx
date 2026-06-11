import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import imagesLoaded from "imagesloaded";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import axios from "axios";

import "./style.sass";

const baseURL = import.meta.env.BASE_URL;
const apiKey = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;
const folderId = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID;
const maxItems = 45;

gsap.registerPlugin(ScrollTrigger);

type DriveFile = {
	id: string;
	name: string;
};

type GalleryItem = DriveFile | string;

type GalleryProps = {
	onLoaded?: () => void;
};

const Gallery = ({ onLoaded }: GalleryProps) => {
	const galleryRef = useRef<HTMLElement | null>(null);
	const [imgListArr, setImgListArr] = useState<GalleryItem[]>([]);
	const [imgGroupArr, setGroupArr] = useState<GalleryItem[][]>([]);

	useEffect(() => {
		const controller = new AbortController();
		const signal = controller.signal;

		getImagesFromGoogleDrive(signal);

		return () => {
			controller.abort();
		};
	}, []);

	useEffect(() => {
		if (imgListArr.length > 0) {
			const arr: GalleryItem[][] = [];
			for (let i = 0; i < imgListArr.length; i += 5) {
				if (imgListArr.slice(i, i + 5).length === 5) {
					arr.push(imgListArr.slice(i, i + 5));
				}
			}
			setGroupArr(arr);
		}
	}, [imgListArr]);

	useEffect(() => {
		if (!galleryRef.current || imgGroupArr.length === 0) return;

		const gallery = galleryRef.current;
		const images = gallery.querySelectorAll("img");

		const imgLoad = imagesLoaded(images).on("always", () => {
			const boxes = gallery.querySelectorAll(".img-box");

			boxes.forEach((box, index) => {
				const wrapper = box.querySelector("ul");
				if (!wrapper) return;

				const [x, xEnd] = index % 2 ? ["100%", (wrapper.scrollWidth - box.offsetWidth) * -1] : [wrapper.scrollWidth * -1, 0];

				gsap.fromTo(
					wrapper,
					{ x },
					{
						x: xEnd,
						scrollTrigger: {
							trigger: box,
							scrub: 0.1,
							start: "top center",
						},
					},
				);
			});

			onLoaded?.();
		});

		return () => {
			imgLoad.off();
			ScrollTrigger.getAll().forEach(t => t.kill());
		};
	}, [onLoaded, imgGroupArr]);

	const getImagesFromGoogleDrive = (signal: AbortSignal) => {
		if (!apiKey || !folderId) {
			const imageList = Array.from({ length: 45 }, (_, i) => `${baseURL}/images/item-${i + 1}.jpg`);
			setImgListArr(imageList);
			return;
		}

		axios
			.get<{ files?: DriveFile[] }>(
				`https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+(mimeType='image/jpeg'+or+mimeType='image/png'+or+mimeType='image/jpg')+and+trashed=false&fields=files(id,name)&key=${apiKey}`,
				{ signal },
			)
			.then(response => {
				const files = response.data.files ?? [];
				const randomSample = setRandomImg(files, maxItems);
				setImgListArr(randomSample);
			})
			.catch((error: unknown) => {
				if (axios.isCancel(error) || (error instanceof Error && error.name === "AbortError")) {
					return;
				}

				const imageList = Array.from({ length: 45 }, (_, i) => `${baseURL}/images/item-${i + 1}.jpg`);
				setImgListArr(imageList);
			});
	};

	const setRandomImg = <T,>(arr: T[], count: number): T[] => {
		if (arr.length <= count) {
			return [...arr];
		}

		const arrayCopy = [...arr];
		const sample: T[] = [];

		for (let i = 0; i < count; i++) {
			const randomIndex = Math.floor(Math.random() * arrayCopy.length);
			const item = arrayCopy[randomIndex];
			if (item !== undefined) {
				sample.push(item);
			}
			arrayCopy.splice(randomIndex, 1);
		}

		return sample;
	};

	const getImageSrc = (item: GalleryItem) => {
		if (typeof item === "string") {
			return item;
		}

		return `https://www.googleapis.com/drive/v3/files/${item.id}?alt=media&key=${apiKey}`;
	};

	const imgHandleError = (e: SyntheticEvent<HTMLImageElement>, rowIndex: number, colIndex: number) => {
		e.currentTarget.src = `${baseURL}images/item-${rowIndex * 5 + colIndex + 1}.jpg`;
	};

	return (
		<section className="img" ref={galleryRef}>
			{imgGroupArr.length > 0 &&
				imgGroupArr.map((group, rowIndex) => (
					<div className="img-box" key={rowIndex}>
						<ul>
							{group.map((item, colIndex) => (
								<li className="img" key={typeof item === "string" ? rowIndex * 5 + colIndex + 1 : item.id}>
									<img
										src={getImageSrc(item)}
										onError={e => imgHandleError(e, rowIndex, colIndex)}
										alt={typeof item === "string" ? "" : item.name}
									/>
								</li>
							))}
						</ul>
					</div>
				))}
		</section>
	);
};

export default Gallery;
