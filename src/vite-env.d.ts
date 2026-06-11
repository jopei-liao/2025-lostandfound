/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_GOOGLE_SHEET_API_URL: string;
	readonly VITE_GOOGLE_DRIVE_API_KEY: string;
	readonly VITE_GOOGLE_DRIVE_FOLDER_ID: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}

declare module "*.sass" {
	const content: string;
	export default content;
}

declare module "*.png" {
	const src: string;
	export default src;
}

declare module "*.svg" {
	const src: string;
	export default src;
}

declare module "imagesloaded" {
	interface ImagesLoaded {
		on(event: string, callback: () => void): ImagesLoaded;
		off(): void;
	}

	function imagesLoaded(elem: Element | NodeListOf<Element>): ImagesLoaded;
	export default imagesLoaded;
}
