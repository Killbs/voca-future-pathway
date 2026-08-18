
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SoftSkillsPanel from './SoftSkillsPanel';
import { enneagramTypes } from '@/data/enneagramTypes';

const persona = enneagramTypes.find((type) => type.id === 1)!; // Reformador

describe('SoftSkillsPanel', () => {
  it('renderiza o radar junto com a leitura textual de cada eixo, nunca o radar sozinho', () => {
    render(<SoftSkillsPanel softSkills={persona.softSkills} />);

    expect(screen.getByText('Radar de Soft Skills')).toBeInTheDocument();

    // Uma leitura textual completa (nível + score + insight) por eixo.
    for (const skill of persona.softSkills) {
      expect(screen.getByText(skill.subject)).toBeInTheDocument();
      expect(screen.getByText(`${skill.score}/100`)).toBeInTheDocument();
      expect(screen.getByText(skill.insight)).toBeInTheDocument();
    }

    // Nível qualitativo derivado do score (>= 85 -> "Muito forte", ver
    // src/lib/softSkillLevel.ts) — o tipo 1 tem 3 eixos nessa faixa.
    expect(screen.getAllByText('Muito forte').length).toBeGreaterThan(0);
  });
});
