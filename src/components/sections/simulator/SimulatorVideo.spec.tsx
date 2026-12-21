import { existsSync, statSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SimulatorVideoSection from './SimulatorVideo';

const setup = (mobile: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: mobile });
  render(<SimulatorVideoSection />);
  return screen.getByLabelText(/como funciona um dia de trabalho/) as HTMLVideoElement;
};

describe('vídeo do simulador', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([[false, 'simulador-rh'], [true, 'simulador-rh-celular']])('celular=%s usa %s e o arquivo existe', (mobile, name) => {
    const video = setup(mobile);
    expect(video.getAttribute('src')).toBe(`/videos/${name}.mp4`);
    expect(existsSync(`public/videos/${name}.jpg`)).toBe(true);
    expect(statSync(`public/videos/${name}.mp4`).size).toBeLessThan(5_000_000);
  });

  it('não baixa nem toca sozinho e tem descrição em texto', () => {
    const video = setup(false);
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).not.toHaveAttribute('autoplay');
    expect(video).toHaveAttribute('controls');
    fireEvent.click(screen.getByText('Ler a descrição do vídeo'));
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
  });
});
