// Free-licence photos (see static/img/photos/CREDITS.md). Each site has its
// own five; none is shared. Every photo is tied to the data it stands for.

export type Photo = {
	src: string;
	es: string;
	en: string;
	tag: string;
	by: string;
	url: string;
	site: 'Unsplash' | 'Pexels';
};

const u = (id: string) => `/img/photos/${id}.webp`;

export const FAPERU_PHOTOS: Photo[] = [
	{ src: u('faperu-cusco'), es: 'Hogares de una ciudad andina', en: 'Households in an Andean city', tag: 'ENAHO', by: 'Tim Hart', url: 'https://unsplash.com/photos/iWojC6XzWwQ', site: 'Unsplash' },
	{ src: u('faperu-lima'), es: 'Empleo urbano en Lima', en: 'Urban jobs in Lima', tag: 'EPEN', by: 'Marc Wieland', url: 'https://unsplash.com/photos/ieMzKs0_MbM', site: 'Unsplash' },
	{ src: u('faperu-mercado'), es: 'Comercio y pequeñas empresas', en: 'Trade and small firms', tag: 'EEA', by: 'Sohil Jain', url: 'https://unsplash.com/photos/k9SNgZ6yc6Q', site: 'Unsplash' },
	{ src: u('faperu-titicaca'), es: 'Servicios públicos en el lago', en: 'Public services on the lake', tag: 'ENAPRES', by: 'Sandro Ayalo', url: 'https://unsplash.com/photos/2qdze9vwtl0', site: 'Unsplash' },
	{ src: u('faperu-pisac'), es: 'Escuelas y centros poblados', en: 'Schools and villages', tag: 'Censo Educativo', by: 'Oscar Gomez', url: 'https://unsplash.com/photos/gCthjL66CAI', site: 'Unsplash' }
];

export const ANALYSIS_PHOTOS: Photo[] = [
	{ src: u('analysis-familia'), es: 'Pobreza monetaria', en: 'Monetary poverty', tag: 'ENAHO', by: 'Saúl Sigüenza', url: 'https://www.pexels.com/photo/19975920/', site: 'Pexels' },
	{ src: u('analysis-madre'), es: 'Anemia infantil', en: 'Child anaemia', tag: 'ENDES', by: 'Ernesto Rosas', url: 'https://www.pexels.com/photo/35729701/', site: 'Pexels' },
	{ src: u('analysis-telar'), es: 'Empleo informal', en: 'Informal employment', tag: 'EPEN', by: 'Anyela Málaga', url: 'https://www.pexels.com/photo/26607060/', site: 'Pexels' },
	{ src: u('analysis-maiz'), es: 'Mujeres productoras', en: 'Women farm producers', tag: 'ENA', by: 'Aldo Nestares', url: 'https://www.pexels.com/photo/14170532/', site: 'Pexels' },
	{ src: u('analysis-escuela'), es: 'Educación', en: 'Education', tag: 'Censo Educativo', by: 'Muyu Yao', url: 'https://www.pexels.com/photo/40102561/', site: 'Pexels' }
];
