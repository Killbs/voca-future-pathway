import { Code, ClipboardList, Palette, Users, type LucideIcon } from 'lucide-react';
import { WORKDAYS } from '@/features/workdays';

export interface TextSimulation { key: string; profession: string; description: string; icon: LucideIcon }

/** Versões em texto: a pessoa escolhe entre opções e a cena é narrada pelo backend. */
export const TEXT_SIMULATIONS: TextSimulation[] = [
  { key: 'product_manager', profession: 'Gerente de Produto', description: 'Defina o que um aplicativo precisa ter primeiro e combine o lançamento com o time.', icon: ClipboardList },
  { key: 'ux_ui_designer', profession: 'Designer UX/UI', description: 'Descubra por que as pessoas se perdem em uma tela e proponha uma solução.', icon: Palette },
  { key: 'project_manager', profession: 'Gerente de Projetos', description: 'Organize prazos e pessoas para uma entrega sair a tempo.', icon: ClipboardList },
  { key: 'dev_software', profession: 'Dev de Software', description: 'A primeira versão do dia de Dev, em texto.', icon: Code },
  { key: 'hr_manager', profession: 'RH', description: 'A primeira versão do dia de RH, em texto.', icon: Users },
];

export const textRoute = (key: string) => `/dashboard/simulador/${key}`;
export const findTextSimulation = (key?: string) => TEXT_SIMULATIONS.find((item) => item.key === key);
/** As que ainda não têm um caso completo da mesma profissão. */
export const TEXT_ONLY = TEXT_SIMULATIONS.filter((item) => !WORKDAYS.some((day) => day.key === item.key));
