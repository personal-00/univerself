# 画像アセット（Canvaで作成した素材の置き場所）

画像はすべて任意です。置かなくても CSS グラデーションとCSS描画のエンブレムで成立します。
ファイル名を合わせて置くだけで、再ビルド不要（devサーバーならリロード）で差し替わります。

## eras/ — 各時代の背景（推奨 1920×1080 以上、.webp 推奨／.png・.jpg も可）
| ファイル名 | 時代 |
|---|---|
| big-bang | ビッグバン |
| stars | 星と銀河の誕生 |
| earth | 地球の誕生 |
| life-origin | 生命の誕生 |
| cambrian | カンブリア爆発 |
| dinosaurs | 恐竜時代と大量絶滅 |
| humans | 人類の誕生 |
| agriculture | 農耕革命 |
| civilization | 古代文明 |
| science | 大航海と科学革命 |
| industrial | 産業革命 |
| twentieth | 20世紀 |
| present | 現代（自動でモノクロ化されます） |
| future | 未来 |
| title | タイトル画面・図鑑など |

例: `eras/big-bang.webp`。読み込み順は webp → png → jpg。画面中央に文字が乗るので、中央はやや暗め・低コントラストがおすすめ。

## badges/ — バッジ（正方形 256×256、.webp、円形にトリミングされます）
`first-step` `canon-keeper` `other-voice` `parallel` `explosion` `brain-paradise` `here-now` `gaia`

## cards/ — 選択肢カードの装飾（横長 800×450、.webp、スクリーン合成・不透明度35%で重なります）
`choice-canon` `choice-alt` `choice-accel` `choice-heresy`
