import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';

const TARGET = 'https://mon-esprit-sain-my-healthy-mind-3a275a26.base44.app/';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (!user || user.role !== 'admin') {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const session = await base44.asServiceRole.browser.getSession();
  let stagehand: Stagehand | undefined;
  const logs: string[] = [];

  try {
    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    stagehand = new Stagehand({
      env: 'LOCAL',
      localBrowserLaunchOptions: { cdpUrl: session.connectionUrl },
      model: {
        modelName: 'openai/gpt_6_luna',
        apiKey: token,
        baseURL,
        headers,
        openaiEndpointFormat: 'chat',
      },
      disablePino: true,
    });
    await stagehand.init();

    const page = stagehand.context.pages()[0];
    page.on('console', (msg: any) => {
      if (logs.length < 60) logs.push(`[console:${msg.type()}] ${msg.text()}`);
    });
    await page.addInitScript(() => {
      (window as any).__bootErrors = [];
      window.addEventListener('error', (e: any) => {
        (window as any).__bootErrors.push({
          message: String(e?.message || e?.target?.src || e),
          filename: e?.filename,
          lineno: e?.lineno,
          colno: e?.colno,
          stack: String(e?.error?.stack || '').slice(0, 1500),
        });
      });
      window.addEventListener('unhandledrejection', (e: any) => {
        (window as any).__bootErrors.push({
          message: 'rejection: ' + String(e?.reason?.message || e?.reason),
          stack: String(e?.reason?.stack || '').slice(0, 1500),
        });
      });
    });

    await page.goto(TARGET, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(12000);

    const state = await page.evaluate(() => {
      const root = document.getElementById('root');
      return {
        title: document.title,
        url: location.href,
        text: (document.body?.innerText || '').slice(0, 700),
        bootFallbackStillThere: !!document.getElementById('boot-fallback'),
        rootHtmlLength: root?.innerHTML?.length || 0,
        rootFirstHtml: (root?.innerHTML || '').slice(0, 400),
        scripts: Array.from(document.scripts).map((s) => s.src).filter(Boolean).slice(0, 6),
        bootErrors: ((window as any).__bootErrors || []).slice(0, 10),
      };
    });

    const buffer = await page.screenshot({ type: 'png' });
    const file = new File([buffer], 'boot.png', { type: 'image/png' });
    const uploaded = await base44.asServiceRole.integrations.Core.UploadPrivateFile({ file });

    return Response.json({
      ok: true,
      state,
      logs,
      debug_screenshots: [{ label: 'App opening', file_uri: uploaded.file_uri }],
    });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end();
  }
});