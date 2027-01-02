import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import data from '@/data/trends.json';
import { findCareer } from '@/features/portrait/careers';
import type { Trend, TrendsFile } from '@/features/trends/types';
import Trends from './Trends';

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const trend = (title: string, careers: Trend['careers'], kind: Trend['kind'] = 'tendencia'): Trend => ({ kind, title, summary: 'Resumo.', tip: 'Dica.', careers, sources: [{ title: 'Matéria', outlet: 'Agência Brasil', url: `https://exemplo.com/${title}`, date: '2027-01-02' }] });
const file = (days: number): TrendsFile => ({ updatedAt: daysAgo(days), trends: [trend('Moda', ['moda']), trend('Dados', ['ciencia_de_dados'], 'sinal')] });
const titles = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

describe('Trends', () => {
  it('põe primeiro as carreiras da pessoa, com fonte, data, link e aviso de IA', () => {
    render(<Trends careers={['ciencia_de_dados']} source={file(3)} />);
    expect(titles()).toEqual(['Dados', 'Moda']);
    expect(screen.getAllByRole('link', { name: 'Agência Brasil, 02/01/2027' })[0]).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText(/escrito por IA/)).toBeInTheDocument();
    expect(screen.getByText('Sinal: ainda com poucas fontes')).toBeInTheDocument();
  });
  it('na página da carreira, mostra só o que é dela', () => {
    render(<Trends only careers={['moda']} source={file(3)} />);
    expect(titles()).toEqual(['Moda']);
  });
  it('some quando está velho ou ainda não rodou', () => {
    const { container } = render(<><Trends careers={[]} source={file(60)} /><Trends careers={[]} source={{ updatedAt: null, trends: [] }} /></>);
    expect(container).toBeEmptyDOMElement();
  });
  it('a edição publicada só tem carreiras do catálogo e fontes com link', () => {
    (data as TrendsFile).trends.forEach((entry) => {
      entry.careers.forEach((key) => expect(findCareer(key)).toBeTruthy());
      expect(entry.sources.length).toBeGreaterThan(0);
      entry.sources.forEach((source) => expect(source.url).toMatch(/^https?:\/\//));
    });
  });
});
