// An icon, a colour and a one-line topic for each source, used on cards,
// chips and lists. Colours come from the chart palette in app.css.
import { Briefcase, Clock, Factory, HeartPulse, House, Landmark, Map, School, Tractor, Users } from '@lucide/svelte';

export const SOURCE_META = {
	enaho: { icon: House, fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Hogares, pobreza e ingresos', en: 'Households, poverty and income' },
	endes: { icon: HeartPulse, fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Salud materna e infantil', en: 'Maternal and child health' },
	ena: { icon: Tractor, fg: 'text-chart-4', tint: 'bg-chart-4/12', es: 'Producción agropecuaria', en: 'Agriculture' },
	epen: { icon: Briefcase, fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Empleo e informalidad', en: 'Employment and informality' },
	enapres: { icon: Landmark, fg: 'text-chart-3', tint: 'bg-chart-3/12', es: 'Programas y servicios públicos', en: 'Public programmes and services' },
	enut: { icon: Clock, fg: 'text-chart-1', tint: 'bg-chart-1/12', es: 'Uso del tiempo', en: 'Time use' },
	enares: { icon: Users, fg: 'text-chart-5', tint: 'bg-chart-5/12', es: 'Violencia y relaciones sociales', en: 'Violence and social relations' },
	eea: { icon: Factory, fg: 'text-chart-4', tint: 'bg-chart-4/12', es: 'Empresas y producción', en: 'Firms and production' },
	escale: { icon: School, fg: 'text-chart-2', tint: 'bg-chart-2/12', es: 'Escuelas y matrícula', en: 'Schools and enrolment' },
	cpv2017: { icon: Map, fg: 'text-chart-3', tint: 'bg-chart-3/12', es: 'Población y vivienda', en: 'Population and housing' }
} as const;

export type SourceId = keyof typeof SOURCE_META;
export const meta = (id: string) => SOURCE_META[id as SourceId] ?? SOURCE_META.cpv2017;
