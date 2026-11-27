// The year of the figures on the site: the latest one every ready indicator
// can be computed for, written by scripts/site_images.R.
import yearTxt from '#lib/data/site_year.txt?raw';

export const YEAR = Number(yearTxt.trim());
