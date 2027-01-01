# 星课 StarClass

[预览网站](https://shmily-wolf.github.io/teacher/)

在仓库根目录运行 `python -m http.server 8080 --bind 127.0.0.1`，访问 http://127.0.0.1:8080/ 。ES 模块需要 HTTP 服务。无需安装 npm 依赖。

## 文件说明

- index.html — Pages 入口和首屏结构
- assets/brand/starclass.svg — 导航标志和 favicon
- src/styles/main.css — 页面布局、响应式和打印样式
- src/data/lessons.js — 示例教案，依次为学段、学科、年级、标题、关键词、目标、导入、探究、评价
- src/library.js — 搜索、预览、浏览器本地收藏与下载
- src/scene/sky.js — 星空、播放控制、指针交互和 Canvas 降级
- src/scene/main.js — WebGL 相机、阴影、灯光和动画时间线
- src/scene/book.js — 书页变形网格、纸张纹理和封面
- src/scene/halo.js — GLSL 光带与粒子轨道
- vendor/three/ — Three.js r170 及 MIT 许可证

## 自动部署

推送至 `master` 时，[GitHub Actions](https://github.com/Shmily-Wolf/teacher/actions/workflows/ci.yml) 自动运行 `.github/workflows/ci.yml`。工作流检查 JavaScript 语法和必要文件，仅打包 `index.html`、`assets/`、`src/` 和 `vendor/`，检查通过后部署到 GitHub Pages。也可以在 Actions 页面选择 master 手动运行。
