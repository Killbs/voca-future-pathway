import { LAW_CASE } from './advocacia';
import { DEV_CASE } from './dev';
import { MARKETING_CASE } from './marketing';
import type { CaseDef, CaseKey } from './types';

export const CASES: Record<CaseKey, CaseDef> = { dev_software: DEV_CASE, advocacia: LAW_CASE, marketing: MARKETING_CASE };
export const findCase = (key: string | undefined): CaseDef | undefined => (key && Object.prototype.hasOwnProperty.call(CASES, key) ? CASES[key as CaseKey] : undefined);
