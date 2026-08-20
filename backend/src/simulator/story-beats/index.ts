import { ProfessionStory } from './types';
import { DEV_SOFTWARE_STORY } from './dev-software';
import { UX_UI_DESIGNER_STORY } from './ux-ui-designer';
import { PRODUCT_MANAGER_STORY } from './product-manager';
import { HR_MANAGER_STORY } from './hr-manager';
import { PROJECT_MANAGER_STORY } from './project-manager';

export * from './types';

/**
 * As 5 profissões cobertas pelos esqueletos de cena, já plugadas no
 * `SimulatorService` (ver `backend/src/simulator/simulator.service.ts`).
 */
export const PROFESSION_STORIES: Record<string, ProfessionStory> = {
  dev_software: DEV_SOFTWARE_STORY,
  ux_ui_designer: UX_UI_DESIGNER_STORY,
  product_manager: PRODUCT_MANAGER_STORY,
  hr_manager: HR_MANAGER_STORY,
  project_manager: PROJECT_MANAGER_STORY,
};
