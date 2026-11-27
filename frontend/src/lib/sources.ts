// An icon and a one-line topic for each source, used on cards and chips.
import { Briefcase, Clock, Factory, HeartPulse, House, Landmark, Map, School, Tractor, Users } from '@lucide/svelte';

export const SOURCE_META = {
	enaho: { icon: House, es: 'Hogares, pobreza e ingresos', en: 'Households, poverty and income' },
	endes: { icon: HeartPulse, es: 'Salud materna e infantil', en: 'Maternal and child health' },
	ena: { icon: Tractor, es: 'Producción agropecuaria', en: 'Agriculture' },
	epen: { icon: Briefcase, es: 'Empleo e informalidad', en: 'Employment and informality' },
	enapres: { icon: Landmark, es: 'Programas y servicios públicos', en: 'Public programmes and services' },
	enut: { icon: Clock, es: 'Uso del tiempo', en: 'Time use' },
	enares: { icon: Users, es: 'Violencia y relaciones sociales', en: 'Violence and social relations' },
	eea: { icon: Factory, es: 'Empresas y producción', en: 'Firms and production' },
	escale: { icon: School, es: 'Escuelas y matrícula', en: 'Schools and enrolment' },
	cpv2017: { icon: Map, es: 'Población y vivienda', en: 'Population and housing' }
} as const;

export type SourceId = keyof typeof SOURCE_META;
export const meta = (id: string) => SOURCE_META[id as SourceId] ?? SOURCE_META.cpv2017;
