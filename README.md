# Memo Without SLA

一个手机竖屏的像素风互动叙事网站。玩家从书桌前的小狗进入故事，依次通过心情、身份、活动和时间选择推进对话。同一个开场可以走出不同路线。

## 项目展示

以下画面截自实际运行的网站。

| 开场 | 心情选择 |
| :---: | :---: |
| <img src="docs/screenshots/01-start.jpg" width="260" alt="像素书桌、小狗与 START 按钮"> | <img src="docs/screenshots/02-mood.jpg" width="260" alt="三个小狗表情对应三种心情选项"> |
| **剧情对话** | **身份分支** |
| <img src="docs/screenshots/03-dialogue.jpg" width="260" alt="疑惑路线里的小狗对话与继续选项"> | <img src="docs/screenshots/04-branch.jpg" width="260" alt="选错身份后显示反馈，并移除已选错的选项"> |

## 设计思考

- **让选择本身推动叙事。** 开场只给一个入口，下一步用三个表情让玩家自行决定对话语气。点不同的表情，会先看到各自的回应，再继续探索。
- **让错误选择产生可见反馈。** 猜错身份后，当前选项从界面消失。点「返回」会恢复上一步的选项和剧情状态，方便玩家比较不同路线。
- **控制分支节奏。** 短对话和单次点击构成主要节奏，伤心支线插入一段动图小剧场。动图加载完成后开放后续选项，结束页提供「重新开始」。

## 本地运行

使用 HTML、CSS 和原生 JavaScript。剧情图以数据驱动，前端负责渲染画面、分支跳转、返回历史和动图加载。

```sh
cd website-design-experiment
python -m http.server 8080 --bind 127.0.0.1
```

浏览器打开 [http://127.0.0.1:8080/](http://127.0.0.1:8080/) 即可游玩。用 `node --test story.test.mjs` 检查剧情可达性与入口配置。

更多实现细节见[项目目录](website-design-experiment/)。
