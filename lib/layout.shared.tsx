import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';

function Title() {
  return (
    <span className="flex items-center gap-2 font-semibold">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/karmacircle-mark-light.svg" alt="" width={26} height={26} className="dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/karmacircle-mark-dark.svg" alt="" width={26} height={26} className="hidden dark:block" />
      <span>{appName}</span>
    </span>
  );
}

export function baseOptions(): BaseLayoutProps {
  return {
    nav: { title: <Title /> },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    links: [
      { text: 'Guide', url: '/docs' },
      { text: 'For AI tools', url: '/llms.txt', external: true },
    ],
  };
}
