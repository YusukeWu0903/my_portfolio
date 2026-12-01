import { notFound } from 'next/navigation';
import { projects } from '../../data/projects';
import OpeningProject from './OpeningProject';

export default async function OpenProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = projects.find(item => item.id === id);

  if (!project) notFound();

  if (project.desktopDownload) {
    return (
      <main className="min-h-screen bg-[#151b19] text-[#f3ecd9]">
        <header className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-4 py-3">
          <h1 className="font-bold">{project.title}</h1>
          <a href="/" className="text-sm underline underline-offset-4">回作品集</a>
        </header>
        <iframe src={project.link} title={project.title + ' 網頁試玩'} allow="autoplay; fullscreen; gamepad" allowFullScreen className="block h-[calc(100dvh-6.75rem-1px)] min-h-72 w-full border-0 bg-black" />
        <footer className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-5 py-6">
          <div><h2 className="font-bold">Windows 試玩版</h2>
            <p className="mt-1 text-sm">{project.desktopVersion} · 完整解壓縮後執行 Play_HexTactics.cmd。桌面版與網頁版各自保存進度。</p></div>
          <a href={project.desktopDownload} className="rounded border border-current px-4 py-2 font-bold">下載 Windows x64（ZIP）</a>
        </footer>
      </main>
    );
  }

  return <OpeningProject title={project.title} destination={project.link} />;
}
