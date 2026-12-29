# 人體肌鏈動作模型 (powerchainmap)

3D 骨骼與肌肉模型:肌膜鏈/動力鏈分群顯示、動作模擬、痠痛點放鬆與動作建議。

## 使用
純靜態網頁。GitHub Pages:Settings → Pages → Deploy from a branch → main / (root)。
本機:`python3 -m http.server`,再開 http://localhost:8000 (不能直接雙擊 index.html)。
需要網路載入 three.js 與字型。

## 注意
痠痛建議僅供一般參考,未經醫師或物理治療師審閱,不能取代診斷。

## 授權
骨骼與肌肉網格:BodyParts3D, Copyright © 2008 Life Science Integrated Database Center,
licensed by CC Display-Inheritance 2.1 Japan (CC BY-SA 2.1 JP)
https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en
經簡化、綁定骨架後使用;衍生模型資料 (anatomy.json) 沿用相同授權。

## tools/
模型資料的建置腳本(保留參考;路徑依原建置環境,需自行調整)。

## 分支 training-exercises:訓練動作姿勢圖解
在原模型上加入「訓練」分頁:11 個下肢訓練動作的 3D 示範、姿勢準則、常見錯誤與發力區塊(主要/協同/穩定)。
動作資料在 `train.js`。發力分級為依解剖功能整理的示意,非肌電量測值。
