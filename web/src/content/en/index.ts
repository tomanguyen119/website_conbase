import type { Content } from '../index';
import { ui, shotText } from './ui';
import { pages } from './pages';
import { solutions } from './solutions';
import { industries } from './industries';
import { articles } from './articles';
import { legal } from './legal';
import { pricing } from './pricing';
import { compare } from './compare';
import { resources } from './resources';
import { security, architecture } from './tech';
import { agents } from './agents';

/** All EN texts: one lazily loaded chunk in the browser (see content/index.ts). */
const bundle: Content = { ui, shots: shotText, pages, solutions, industries, articles, legal, pricing, compare, resources, security, architecture, agents };
export default bundle;
