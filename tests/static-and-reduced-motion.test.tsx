import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';

function renderApp(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('static requirements', () => {
  it('allows zoom: the viewport does not block scaling', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).not.toMatch(/user-scalable\s*=\s*no/i);
    expect(html).not.toMatch(/maximum-scale\s*=\s*1/i);
    expect(html).toMatch(/width=device-width/);
  });

  it('bundles fonts locally and loads no outside assets in index.html', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).not.toMatch(/<script[^>]+src=["']https?:/i);
    expect(html).not.toMatch(/<link[^>]+href=["']https?:/i);
    expect(html).not.toMatch(/fonts\.googleapis|fonts\.gstatic|cdn\.fontshare/i);

    const fontsDir = join('src', 'assets', 'fonts');
    const fontFiles = readdirSync(fontsDir).filter((name) => name.endsWith('.woff2'));
    expect(fontFiles.length).toBeGreaterThanOrEqual(5);

    const css = readFileSync(join('src', 'index.css'), 'utf8');
    expect(css).not.toMatch(/https?:\/\//);
  });

  it('has strict CSP and security headers for static hosts', () => {
    const headers = readFileSync(join('public', '_headers'), 'utf8');
    expect(headers).toMatch(/Content-Security-Policy:/);
    expect(headers).toMatch(/default-src 'self'/);
    expect(headers).toMatch(/script-src 'self'/);
    expect(headers).toMatch(/frame-ancestors 'none'/);
    expect(headers).toMatch(/X-Content-Type-Options: nosniff/);

    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      headers: Array<{ headers: Array<{ key: string; value: string }> }>;
    };
    const csp = vercel.headers[0].headers.find((header) => header.key === 'Content-Security-Policy');
    expect(csp?.value).toMatch(/default-src 'self'/);

    const worker = readFileSync(join('public', 'sw.js'), 'utf8');
    expect(worker).toMatch(/request\.url/);
    expect(worker).toMatch(/self\.location\.origin/);
  });

  it('uses no third-party URLs in the source files except study and survey links', () => {
    // Only evidence and survey records may carry outside links (shown, never loaded).
    const allowedHosts = new Set<string>();
    for (const dataFile of ['evidence.ts', 'surveys.ts']) {
      const text = readFileSync(join('src', 'content', dataFile), 'utf8');
      for (const url of text.match(/https?:\/\/[^\s'"`)]+/g) ?? []) {
        allowedHosts.add(new URL(url).hostname);
      }
    }
    expect(allowedHosts.size).toBeGreaterThan(0);

    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.(ts|tsx|css)$/.test(entry)) files.push(full);
      }
    };
    walk(join('src'));

    const found = new Set<string>();
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      const matches = text.match(/https?:\/\/[^\s'"`)]+/g) ?? [];
      for (const url of matches) {
        const host = new URL(url).hostname;
        found.add(host);
        expect(allowedHosts.has(host), `unexpected URL ${url} in ${file}`).toBe(true);
      }
    }
    expect(found.size).toBeGreaterThan(0);
  });
});

describe('reduced motion and no WebGL', () => {
  it('shows stills and keeps controls working when the system asks for reduced motion', async () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    const user = userEvent.setup();
    const home = renderApp('/');
    expect(home.container.querySelector('[data-visual="still"]')).not.toBeNull();
    expect(screen.getByRole('link', { name: /^Stage Freeze/ })).toHaveAttribute(
      'href',
      '/path/stage',
    );
    home.unmount();

    const intro = renderApp('/path/stage');
    expect(intro.container.querySelector('[data-visual="still"]')).not.toBeNull();
    await user.click(screen.getByRole('radio', { name: '7' }));
    expect(screen.getByRole('radio', { name: '7' })).toBeChecked();
    intro.unmount();

    const story = renderApp('/path/stage/story');
    expect(story.container.querySelector('[data-visual="still"]')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Play story' }));
    expect(screen.getByRole('button', { name: 'Pause story' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next scene' }));
    expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
    story.unmount();

    const why = renderApp('/path/stage/why');
    expect(why.container.querySelector('[data-visual="still"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'Why this may help' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review and finish' })).toBeInTheDocument();
    why.unmount();
  });

  it('shows stills when the saved reduce-motion setting is on and WebGL is off', async () => {
    window.localStorage.setItem(
      'mt:v1:settings',
      JSON.stringify({ sound: false, captions: true, reduceMotion: true }),
    );
    const view = renderApp('/path/stage/why');
    expect(view.container.querySelector('[data-visual="still"]')).not.toBeNull();
    expect(view.container.querySelector('[data-visual="particle-brain"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review my practice steps' })).toBeInTheDocument();
  });

  it('keeps every screen content-first when WebGL is unavailable', () => {
    const view = renderApp('/path/overthinking/why');
    expect(view.container.querySelector('[data-visual="particle-brain"]')).toBeNull();
    expect(view.container.querySelector('[data-visual="still"]')).not.toBeNull();
    expect(screen.getByText(/What research found/)).toBeInTheDocument();
    view.unmount();
  });
});
