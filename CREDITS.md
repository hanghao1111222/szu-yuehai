# 素材与来源

## 校园与地图

- 参考了深圳大学的[校园地图](https://www.szu.edu.cn/info/1007/1221.htm)、[校园风光](https://www.szu.edu.cn/xxgk/xyfg/xyfg.htm)、[校园步行照片](https://hqb.szu.edu.cn/info/1028/2041.htm)和[图书馆楼层信息](https://www.lib.szu.edu.cn/about/floor-plan)。
- 观察建筑和环境的影像参考包括[天人广场](https://commons.wikimedia.org/wiki/File:Central_Plaza_of_Yuehai_Campus,_Shenzhen_University.jpg)、[汇典楼](https://commons.wikimedia.org/wiki/File:Shenzhen_University_Library_(Huidian_building).jpg)、[校门](https://commons.wikimedia.org/wiki/File:Shenzhen_University_Yuehai_Campus_Gate_2024-03-29.jpg)与[文山湖](https://commons.wikimedia.org/wiki/File:Lake_Wenshan_of_Shenzhen_University.jpg)。这些参考照片及校方手绘地图未作为贴图或视频片段嵌入。
- © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。基于 OpenStreetMap 的派生地理数据库以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。数据于 2026 年 12 月 16 日提取。可从 [js/compiled.js](js/compiled.js) 中的 `const D=` 与 `const LAND=` 两个赋值语句取得 JSON 数据，去掉各自末尾的分号即可。局部坐标原点为东经 113.936°、北纬 22.534°，平面第一轴朝东，第二轴朝南，单位为米。足迹、建筑轮廓、道路、地物和高度已作取舍及近似处理。

## 渲染与贴图

Three.js r160 由 Three.js 作者和贡献者开发，遵循 [MIT 许可](LICENSE-Three.txt)。

环境、天空和材质由 [Poly Haven](https://polyhaven.com/license) 的 CC0 资源制作，按场景需求进行了裁切、调色、法线处理和压缩。使用或参考的资源包括以下项目。

`kloofendal_48d_partly_cloudy_puresky`、`leafy_grass`、`clean_asphalt`、`asphalt_02`、`concrete_pavement`、`pavement_03`、`granite_wall`、`painted_concrete_02`、`tree_bark_03`、`palm_bark`、`wood_planks_grey`、`rock_06`、`sparse_grass`、`island_tree_01`、`tree_small_02`、`shrub_01`、`fern_02`、`jacaranda_tree`、`grass_bermuda_01`。

## 短片与声音

视频开场使用 2021 年合成卫星影像，经投影转换、裁切与调色。© [ESA WorldCover project 2021](https://esa-worldcover.org/en/data-access) / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。

《湖风》为本项目制作，使用 Alexander Holm 的 [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) 钢琴采样。单音[采样来源](https://tonejs.github.io/audio/salamander/)，经裁切、变调、混响和混音处理，遵循 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。脚步、风、水声和鸟鸣为合成声音。

视频开场后的交互画面与步行场景来自本项目的三维模型。短片由不同路段剪辑而成，完整路线可在地图的「云游」功能中体验。
