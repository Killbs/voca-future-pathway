import { LAW_CASE } from './advocacia';
import { DEV_CASE } from './dev';
import { TEACHER_CASE } from './educacao';
import { NURSE_CASE } from './enfermagem';
import { MARKETING_CASE } from './marketing';
import { ENVIRONMENT_CASE } from './meioAmbiente';
import type { CaseDef, CaseKey } from './types';

export const CASES: Record<CaseKey, CaseDef> = {
  dev_software: DEV_CASE,
  advocacia: LAW_CASE,
  marketing: MARKETING_CASE,
  enfermagem: NURSE_CASE,
  educacao: TEACHER_CASE,
  meio_ambiente: ENVIRONMENT_CASE,
};
export const findCase = (key: string | undefined): CaseDef | undefined => (key && Object.prototype.hasOwnProperty.call(CASES, key) ? CASES[key as CaseKey] : undefined);
