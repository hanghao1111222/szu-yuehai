# 荔园漫游 · 深圳大学粤海校区

[进入 3D 校园](https://hanghao1111222.github.io/szu-yuehai/)　　[从西门开始散步](https://hanghao1111222.github.io/szu-yuehai/#tour)　　[先看 32 秒演示](https://hanghao1111222.github.io/szu-yuehai/watch.html)

[![从北门方向俯瞰深圳大学粤海校区，地图上标有西门、天人广场、文山湖等地标](media/preview.jpg)](https://hanghao1111222.github.io/szu-yuehai/)

这是一份可交互的非官方校园模型。拖动地图看看荔枝林和运动场，点「西门」再点「在此步行」，就能从立德门走进校园。

## 怎么逛

| 功能 | 操作 |
| --- | --- |
| 鸟瞰 | 拖动旋转，滚轮或双指缩放。右键拖动可平移。点击地标可定位，点「鸟瞰」回到全景。 |
| 自由步行 | 电脑用 WASD 或方向键移动，拖动环顾，按 Shift 快走。手机用左下角摇杆移动，右手滑动屏幕看周围。 |
| 选地点 | 点「校园地标」搜索并前往。步行时点「步行导航」会沿模型里的通路自动前行，按移动键或点「停止」可接管。 |
| 连续云游 | 约 898 米，10 分 44 秒。点画面暂停或继续，可拖进度条或直接跳到沿途四站。点「在此步行」就能从当前机位继续走。 |
| 声音 | 默认静音。步行模式的扬声器开启环境音，云游播放器有独立声轨。 |

**沿途四站**　[西门](https://hanghao1111222.github.io/szu-yuehai/#tour/gate) → [天人广场](https://hanghao1111222.github.io/szu-yuehai/#tour/square) → [图书馆](https://hanghao1111222.github.io/szu-yuehai/#tour/books) → [文山湖](https://hanghao1111222.github.io/szu-yuehai/#tour/lakeside)

## 本地运行

这是可直接部署的静态网页。下载或克隆仓库后，在仓库根目录运行下列命令，再打开 [本地预览](http://127.0.0.1:8765/)。

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

三维场景使用 WebGL。多文件版本需通过 HTTP 加载贴图。如设备不支持三维渲染，仍可打开[校园全景图](media/overview.jpg)或[视频页](https://hanghao1111222.github.io/szu-yuehai/watch.html)。网站资源都在本仓库内，地图浏览无需 API 密钥或登录。

## 文件结构

- `index.html` 和 `style.css` 负责地图和控制界面。
- `js/compiled.js` 提供以米为单位的校园地理数据。`js/architecture.js`、`js/landmarks.js`、`js/plants.js` 等负责构造校园。
- `js/map.js` 和 `js/map-trees.js` 实现全校鸟瞰。`js/nav.js` 和 `js/controls.js` 负责移动和寻路。
- `js/route.js`、`js/tour.js` 与 `js/chapters.js` 负责连续云游镜头和地点跳转。
- `textures/` 存放贴图。`media/` 存放预览图、声轨和短片。`watch.html` 用于播放短片。

## 数据与署名

道路、楼宇位置、建筑立面、绿化、地形、光照和人物均有艺术化处理。画面是 AI 辅助制作的三维模拟，步行范围以室外为主。它用于浏览与创作，不代表校方，也不提供现实通行或导航依据。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。派生地理数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。模型参考、引擎、贴图、卫星影像和音频的详细来源与许可见[素材说明](CREDITS.md)。
