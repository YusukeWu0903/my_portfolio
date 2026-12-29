import type { PortfolioProject } from './projects';

export function battlefields(project: PortfolioProject) {
  return [
    {
      id: 'frontier', name: '邊境集結', mode: '正式版・戰役試玩',
      image: project.image, alt: project.imageAlt, url: project.link,
      intro: '率領艾爾、雷昂與琳恩守住邊境，在草原哨站部署騎兵與弓手。',
      hint: '首關使用預設編隊即可進入 HD-2D 哨站，其他編隊與後續關卡使用 2D 地圖。',
      action: '進入戰役',
    },
    {
      id: 'rain', name: '雨夜商店街', mode: '獨立篇・單場戰鬥',
      image: '/project-previews/hex-rain91.webp', alt: '雨夜街道上，少年沿車頂和鐵皮屋頂連跳至公寓頂樓的路線預覽',
      url: '/hex-rain/index.html',
      intro: '帶領三名獵妖人穿越 91 格街區，借車頂與鐵皮屋頂連跳突襲。',
      hint: 'T 預覽上樓　／　點選落點移動　／　2 選擇技能　／　H 操作說明',
      action: '直接開戰',
    },
  ] as const;
}
