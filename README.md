# 魔都GTA6 - 上海开放世界游戏

**真正可玩的GTA6**，基于Three.js和Cannon.js的3D开放世界游戏。

## 特性

### 上海场景
- **外滩** - 灰砖殖民建筑、金色穹顶
- **陆家嘴** - 东方明珠塔 + 摩天楼群
- **石库门** - 红砖弄堂、传统建筑
- **南京路** - 霓虹商业街
- **黄浦江** - 动态波浪水面

### 武器系统
10个武器拾取点散布全城：
- 手枪、冲锋枪、霰弹枪、狙击步枪
- 突击步枪、火箭筒、燃烧瓶、手榴弹

### 游戏机制
- **真实物理引擎** (Cannon.js) - 非假坐标移动
- **WASD移动** - 相机相对方向控制
- **空格跳跃** - 物理引擎驱动
- **E键拾取武器** - 地面发光武器模型
- **可驾驶载具** - 真实转向和加速

## 快速开始

### 方法1：直接打开（推荐）
```bash
open standalone.html
```
或者用浏览器打开 `standalone.html` - 这是所有代码内嵌的单文件版本。

### 方法2：本地服务器
```bash
python3 -m http.server 8888
# 然后打开 http://localhost:8888/standalone.html
```

### 方法3：完整构建（需要Node.js）
```bash
npm install
npm run build
npm run serve
```

## 控制方式

| 按键 | 功能 |
|------|------|
| WASD | 移动 |
| 鼠标 | 视角（开发中）|
| 空格 | 跳跃 |
| E | 拾取武器 / 上下车 |
| 1-9 | 切换武器 |
| 鼠标左键 | 射击 |
| Shift | 冲刺 |

## 文件结构

```
src/
├── main.js          # 入口
├── game.js          # 主游戏循环
├── physics.js       # Cannon.js物理世界
├── city.js          # 上海城市生成器
├── player.js        # 角色控制器（真实物理）
├── vehicle.js       # 载具系统
└── weapons.js       # 武器拾取和射击

index.html           # 完整版HTML（需要build）
standalone.html      # 单文件版（直接可用）
build.mjs            # esbuild打包脚本
```

## 技术栈

- **Three.js r160** - 3D渲染引擎
- **Cannon.js (cannon-es)** - 物理引擎
- **原生ES6模块** - 无框架依赖
- **esbuild** - 打包工具

## 对比旧版

| 旧版（狗屎） | 新版（真正可玩） |
|-------------|----------------|
| 1个1836行文件 | 7个模块化文件 |
| 假的坐标移动 | Cannon.js真实物理 |
| 迈阿密Art Deco | 上海：外滩+陆家嘴+石库门 |
| 静态武器UI | 地面武器收集系统 |
| 车是摆设 | 真实驾驶物理 |
| WebGL崩溃 | 稳定架构 |

## 开发

### 监听模式
```bash
npm run dev
```

### 生产构建
```bash
npm run build
```

## 部署

部署到GitHub Pages:
```bash
cp standalone.html index.html
git add index.html
git commit -m "Deploy Shanghai GTA6"
git push origin main
```

## 生成信息

- **生成时间**: 2026-12-06
- **生成工具**: Claude Opus 5.5 Workflow (10 agents, ~180K tokens)
- **设计方法**: 多代理并行开发（Design → Implement → Integrate）

## License

MIT
