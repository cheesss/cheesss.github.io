import { expect, test } from '@playwright/test';

const projects = ['recovery-aware-lpb', 'ragtal-dna-hero', 'vlm-lmtg', 'llm-trajectory-generation'];

test('home communicates research direction and exposes primary actions', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /Cho Hyun Joon/ })).toBeVisible();
  await expect(page.getByText('robots use vision and touch', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'All research, with figures and evaluation conditions →' })).toHaveAttribute('href', '/research/');
  await expect(page.getByRole('link', { name: 'Academic CV (PDF)' }).first()).toHaveAttribute('href', '/cv/Cho_Hyun_Joon_CV.pdf');
  await expect(page.locator('.project video source')).toHaveAttribute('src', '/media/videos/lpb-home-hero.mp4');
  await expect(page.getByRole('link', { name: 'chohjender@g.skku.edu' }).first()).toHaveAttribute('href', 'mailto:chohjender@g.skku.edu');
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', await page.locator('body').evaluate((el) => el.clientWidth));
});

for (const slug of projects) {
  test(`${slug} case study has evidence, role, and limitations`, async ({ page }) => {
    await page.goto(`/research/${slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Problem' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'My Role' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Team Contribution' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Evaluation results' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Limitations' })).toBeVisible();
  });
}

test('404 offers research recovery routes', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: /Page not found/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Return home' })).toBeVisible();
});

test('internal links and stable CV asset resolve', async ({ page, request }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href]').evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href')).filter(Boolean))] as string[]);
  for (const href of hrefs.filter((value) => value.startsWith('/'))) {
    const response = await request.get(href);
    expect(response.ok(), `${href} should resolve`).toBeTruthy();
  }
  const cv = await request.get('/cv/Cho_Hyun_Joon_CV.pdf');
  expect(cv.headers()['content-type']).toContain('application/pdf');
  const previous = await request.get('/cv/Hyeonjun_Cho_CV.pdf');
  expect(await previous.body()).toEqual(await cv.body());
});

test('core content remains available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /Cho Hyun Joon/ })).toBeVisible();
  await expect(page.locator('#mug-demo .fallback')).toBeVisible();
  await expect(page.locator('#mug-demo button').first()).toBeHidden();
  await expect(page.getByRole('heading', { level: 2, name: 'Selected earlier work', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Recovery-Aware LPB/ }).first()).toBeVisible();
  await context.close();
});

test('research index lists all four projects with figures and evaluation conditions', async ({ page }) => {
  await page.goto('/research/');
  await expect(page.getByRole('heading', { level: 1, name: 'Research' })).toBeVisible();
  await expect(page.locator('article.entry')).toHaveCount(4);
  await expect(page.locator('article.entry .thumb img')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Project page' })).toHaveCount(4);
  await expect(page.getByText('146 successes', { exact: false }).first()).toBeVisible();
});

test('about page carries education, advisor, awards, and skills', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
  await expect(page.getByText('B.S. in Mechanical Engineering', { exact: false })).toBeVisible();
  await expect(page.getByText('Advisor: Prof. Hyouk Ryeol Choi', { exact: false })).toBeVisible();
  await expect(page.getByText('Sep 2026 – Present')).toBeVisible();
  await expect(page.getByText('Prof. Sungjoon Choi', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Grand Prize', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Technical skills' })).toBeVisible();
});

test('project pages expose an in-page contents nav', async ({ page }) => {
  await page.goto('/research/recovery-aware-lpb/');
  const contents = page.getByRole('navigation', { name: 'Contents' });
  for (const name of ['Problem', 'Method', 'Results', 'Limitations']) await expect(contents.getByRole('link', { name })).toBeVisible();
  await expect(page.locator('#limitations')).toHaveCount(1);
});

test('reduced motion disables continuous CSS animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.project video')).toHaveJSProperty('paused', true);
  await context.close();
});

test('research evidence videos retain posters, captions, and native controls', async ({ page }) => {
  await page.goto('/research/vlm-lmtg/');
  const videos = page.locator('.evidence-media video, .limitation-media video');
  await expect(videos).toHaveCount(3);
  for (let index = 0; index < await videos.count(); index += 1) {
    await expect(videos.nth(index)).toHaveAttribute('poster', /\/media\/posters\/.+\.webp/);
    await expect(videos.nth(index)).toHaveAttribute('controls', '');
  }
});

test('additional project evidence stays within the four published research cases', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ongoing')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Ongoing' })).toHaveCount(0);

  await page.goto('/research/ragtal-dna-hero/');
  await expect(page.locator('video source[src="/media/videos/ragtal-gripper-sync.mp4"]')).toHaveCount(1);
  await expect(page.locator('figcaption').filter({ hasText: 'Leader–follower gripper synchronization check' })).toHaveCount(1);

  await page.goto('/research/llm-trajectory-generation/');
  await expect(page.locator('video source[src="/media/videos/lmtg-simulation-planning.mp4"]')).toHaveCount(1);
  await expect(page.locator('figcaption').filter({ hasText: 'Simulation trace of the language-generated approach' })).toHaveCount(1);
});

test('project pages link only to repositories that match their implementation scope', async ({ page }) => {
  const repositories = {
    '/research/recovery-aware-lpb/': [
      'https://github.com/cheesss/recovery-aware-lpb-rb10',
      'mailto:chohjender@g.skku.edu?subject=Recovery-Aware%20LPB%20code%20access',
    ],
    '/research/ragtal-dna-hero/': ['mailto:chohjender@g.skku.edu?subject=RAGTAL%20code%20access'],
    '/research/vlm-lmtg/': [
      'https://github.com/cheesss/folk-language-models-trajectory-generators/tree/VLM_memory_LMTG_realWorld',
    ],
    '/research/llm-trajectory-generation/': [
      'https://github.com/cheesss/language-models-trajectory-generators',
    ],
  };

  for (const [path, hrefs] of Object.entries(repositories)) {
    await page.goto(path);
    for (const href of hrefs) {
      await expect(page.locator(`a[href="${href}"]`)).toHaveCount(1);
    }
  }

  await page.goto('/research/ragtal-dna-hero/');
  await expect(page.locator('a[href*="github.com/cheesss/robomimic_DNA"], a[href*="github.com/cheesss/robotory_rb10_rt"], a[href*="github.com/cheesss/teleop_data"]')).toHaveCount(0);
});

test('LPB project leads with the result and a short representative experiment', async ({ page }) => {
  await page.goto('/research/recovery-aware-lpb/');
  await expect(page.getByRole('heading', { name: 'Key result' })).toBeVisible();
  await expect(page.locator('.key-result').getByText('146 successes in 160 trials of the proposed method', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Representative experiment' })).toBeVisible();
  const video = page.locator('.intro-media video');
  await expect(video).toHaveCount(1);
  await expect(video.locator('source')).toHaveAttribute('src', '/media/videos/lpb-hero.mp4');
  await expect(video).toHaveAttribute('poster', '/media/posters/lpb-hero.webp');
  await expect(page.getByRole('heading', { name: 'Additional experiment evidence' })).toBeVisible();
  await expect(page.locator('video source[src="/media/videos/lpb-inference-full.mp4"]')).toHaveCount(1);
});

test('primary mobile navigation remains fully visible at 320px', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 720 } });
  const page = await context.newPage();
  await page.goto('/');
  for (const name of ['Research', 'About', 'CV', 'Contact']) {
    const link = page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name });
    await expect(link).toBeVisible();
    const box = await link.boundingBox();
    expect(box, `${name} should have a layout box`).not.toBeNull();
    expect((box?.x ?? 0) + (box?.width ?? 0), `${name} should fit inside the viewport`).toBeLessThanOrEqual(320);
  }
  await context.close();
});

test('mobile detail and 404 pages do not overflow horizontally', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  for (const path of ['/research/', '/about/', '/research/recovery-aware-lpb/', '/research/ragtal-dna-hero/', '/404.html']) {
    await page.goto(path);
    const dimensions = await page.locator('body').evaluate((body) => ({ clientWidth: body.clientWidth, scrollWidth: body.scrollWidth }));
    expect(dimensions.scrollWidth, `${path} should fit the viewport`).toBe(dimensions.clientWidth);
  }
  await context.close();
});

test('the SQ illustration responds to touch modes, rotation and keyboard reset', async ({ page }) => {
  await page.goto('/');
  const figure = page.locator('#mug-demo');
  const mug = figure.locator('canvas');
  await expect(mug).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const pixels = () => mug.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL().length);
  const initial = await pixels();
  await figure.getByRole('button', { name: 'Vision only' }).click();
  await expect(figure.getByRole('button', { name: 'Vision only' })).toHaveAttribute('aria-pressed', 'true');
  expect(await pixels()).not.toBe(initial);
  await figure.getByRole('button', { name: 'Vision + touch' }).click();
  await figure.getByRole('button', { name: 'Rotate right' }).click();
  expect(await pixels()).not.toBe(initial);
  await figure.getByRole('button', { name: 'Rotate left' }).click();
  expect(await pixels()).toBe(initial);
  await mug.press('ArrowRight');
  expect(await pixels()).not.toBe(initial);
  await mug.press('Home');
  expect(await pixels()).toBe(initial);
  await page.locator('#research summary').click();
  await expect(page.getByText('I evaluate reconstruction in simulation', { exact: false })).toBeVisible();
});

test('public identity and ongoing research stay consistent across pages', async ({ page }) => {
  for (const path of ['/', '/about/', '/research/', ...projects.map((slug) => '/research/' + slug + '/')]) {
    await page.goto(path);
    await expect(page).toHaveTitle(/Cho Hyun Joon/);
    await expect(page.locator('body')).not.toContainText(/Hyeon/i);
    await expect(page.locator('header a[href*="CV.pdf"]')).toHaveAttribute('href', '/cv/Cho_Hyun_Joon_CV.pdf');
  }
  await page.goto('/research/');
  await expect(page.locator('#research')).toContainText('superquadrics');
  await expect(page.locator('#research details')).toHaveAttribute('open', '');
});

test('a failed clip offers a direct link without autoplay', async ({ page }) => {
  await page.goto('/research/recovery-aware-lpb/');
  const figure = page.locator('.intro-media figure').first();
  await expect(figure.locator('a[data-video-fallback]')).toHaveCount(0);
  await figure.locator('source').dispatchEvent('error');
  await expect(figure.getByRole('link', { name: 'Download the video (MP4)' })).toHaveAttribute('href', /lpb-hero.mp4$/);
});
