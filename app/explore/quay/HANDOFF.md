# 河岸九館

首頁 / 和獨立入口 /explore/quay 共用 Garden 的 quay 分支。河畔公園保留在 /explore/park，舊書籤 /#riverside 會定位到該版河畔。/#casino 直接開啟新版遊戲大廳。/explore/promenade、/explore/garden 和 /explore/central 是本機樣區，不列入正式版型選單。

## 場景組成

- 共用 ../garden/world.json 的建築外框、河道與橋位。小劇場延用 ../promenade 的 Blender 網格。其餘八館的可編輯原稿是 west.js、east.js、south.js、fortress.js。這些是 Three.js 程序模型，沒有對應的 Blender 原檔。
- architecture.js 將各地塊的幾何依材質合併。局部地面為 Y=0，大門朝 +Z，單位與白模一致。district.js 使用相同工具組成車站、列車、外圍屋舍、花園與噴泉。地圖採自由鏡頭，不控制行人走位。
- foliage.js 將 billboard 合成一次實例化繪製。public/quay 的 WebP 為 public/promenade 原植栽和草地按原尺寸轉碼。可用 sharp 的 webp 選項重新產生，grass 設 quality 85、woodland 95，兩者 alphaQuality 100、effort 5。
- 逐館導覽順序在 venues.ts。角色館保留三層，娛樂城捷徑仍讀原遊戲清單。第六館的明信片和 /variety 共用 app/data/variety.ts，實機截圖放 public/project-previews/variety，各款入口放 public/studio。其餘三個預留位置臨時栽種植栽，擴建時從 reserves 移除相應位置，並在 world.json、館名、導覽、建模與測試更新。
- 手機模擬使用電腦顯示卡，無法推論實機耗電或發熱。

## 驗證

- npm run build，ESLint 檢查 garden、promenade、quay，node --experimental-strip-types --test tests/*.test.mjs。tests/quay.test.mjs 驗證八座程序模型的地界、門階、有限法線、索引和合批。
- hd2d-world-builder/scripts/check-world.mjs app/explore/garden/world.json 只驗原白模。新植栽、棚架及街道傢俱不在碰撞測試內。
- D:/Codex/visualizations/2026-12-25/quay/ 存放隔離的 Edge 測試腳本、實機畫面與效能報告。compare.cjs 以目標網址為第一個參數，cold.cjs 使用本機 8429。

## 幾何快取

- 在專案根目錄執行 node app/explore/quay/bake.mjs 重新產生 public/quay/venues.mesh。修改館舍、場景幾何後重跑。部署目錄包含此檔，瀏覽器若不支援解壓或下載失敗會回退至同一份程序模型。tests/quay.test.mjs 會把解壓後的資料與原稿重算結果逐位元組核對。
- 最後預覽採 8430，對照用 recheck.cjs 與 packed.cjs。第一輪實驗的 8429 未含預先合併網格。效能報告在 D:/Codex/visualizations/2026-12-25/quay/performance.md。

## 河岸明信片與午後河岸

- 河岸九館限定。QuayPostcard.tsx 和 postcard.module.css 使用原清單的圖片、技術與連結，卡片短文以 captions、遊戲 tagline、原介紹的順序取用。venues.ts 定義館別和逐館順序。點圖只放大預覽，專案入口才另開分頁。行經其他建築時延遲換卡，點擊及觸控立即回應。
- 右上角喇叭預設關閉。useQuayAudio.ts 由使用者手勢建立 Web Audio，才會請求 public/quay/audio/ 下四個 MP3。afternoon 是原創電鋼琴三重奏，循環約 42.67 秒。分頁隱藏時暫停，回到頁面僅恢復原先有開啟的配樂。音效含按鍵、翻卡與到站，減少動態模式沒有到站事件。電車停靠判斷共用 garden/model.js 的 move 回傳值，garden/view.js 只在移動轉停靠時通知。
- 執行 node --experimental-strip-types --test tests/*.test.mjs。音訊測試在 tests/quayAudio.test.mjs。桌機和觸控模擬測試、修改前比對檔案及原始音訊位於 D:/Codex/visualizations/2026-12-25/quay-postcards/。在該目錄執行 node check.cjs 8430 和 node hover.cjs 8430 可對本機版本重新檢查。原始音訊及續作資料留在預覽資料夾，不加入站點。

## 第九館《借來的明天》

- 遊戲區東側原預留地，中心 (40.3,5)，標籤與導覽編號 09。/?venue=borrowed-dawn 可直開明信片。app/projects/borrowed-dawn 為獨立作品頁，/open/borrowed-dawn 沿用共用入口。
- app/data/borrowedDawn.ts 依日期新增設計手記。每筆含試玩發現、我的決定、AI 實作、可重現的玩法與畫面。實機圖放 public/project-previews/borrowed-dawn/，不提交私人對話、機器路徑或工作日誌。原始七筆對應遊戲提交 470952d、7e6e5be、6cf08a8、4fd9ef9、c385b17、a725cb2、7362946。
- 兩版共用遊戲站。根網址預設新五天，campaign.html 為十五天，practice 入口只供重演。更新前檢查正式站版本與存檔隔離。
