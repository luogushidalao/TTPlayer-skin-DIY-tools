# PhotoMix 2.0

Windows x64 的 .NET Framework WinForms 桌面窗口和本地 WebView2 界面。Studio.cs 负责加载、保存对话框与运行时回退。无需 npm。
在项目目录运行 .\build.ps1 生成 bin/PhotoMix.exe 和 bin/PhotoMix.html。
依赖 Framework64 v4.0.30319 csc 和 WebView2 SDK 的 .NET Framework Core、WinForms 引用。
构建脚本默认读本机 Office Power Query 目录。也可通过 WEBVIEW2_LIB 指向包含 Microsoft.Web.WebView2.Core.dll 和 Microsoft.Web.WebView2.WinForms.dll 的目录。
测试版本 1.0.2365.46。运行时可在 exe 同目录提供匹配的两个程序集与 x64 WebView2Loader.dll，或使用本机 Office 路径。未打包 Office DLL。
执行 bin/PhotoMix.exe --check 可调用隐藏窗口测试，写入 bin/check.txt 及 bin/check.skn。正常启动不会运行自检。
ui 下 index.html、base.css 和 desktop.css 控制布局。desktop.js 管理折叠栏与按键颜色，buttons.js 生成按钮，editor.js 管理模型和对齐，render.js 绘制，template.js 管理皮肤结构，archive.js 负责 BMP 与 ZIP，app.js 初始化，verify.js 测试。pixos.json 为用户提供的模板素材，作者 ncncnc-ironger。仅供个人试用。

## 主窗口控件与播放列表工具栏

本机 56 个 SKN 样例的 player_window 共出现以下 22 种子标签。样例覆盖范围不代表播放器支持的全部接口。

| 用途 | 标签 |
| --- | --- |
| 播放控制 | play、pause（共用位置）、stop、prev、next、open、mute |
| 进度和音量 | progress、volume |
| 播放信息 | visual、info、led、stereo、status |
| 窗口和功能入口 | playlist、equalizer、lyric、browser、minimode、minimize、exit、icon |

从主播放器控件库添加静音（44 个样例）、浏览器（4 个样例）或播放器图标（53 个样例，含隐藏位置）。默认保留 PixOS 原布局。静音和浏览器使用程序绘制的四帧按钮，浏览器功能需在目标版本实测。图标由播放器提供，预览用音符代替。

在“播放列表”面板调整工具栏文字和背景颜色。七个标签共用颜色，背景自定义后为纯色。恢复原版可还原 PixOS 的 259 × 16 渐变位图。换模板时需要重新核对文字像素颜色和位图尺寸。

## 字体、图层与按键造型

- 桌面程序启动时通过 Windows InstalledFontCollection 获取字体族。独立 HTML 在“本机字体”中请求浏览器读取字体，也可手动添加字体名。导出的动态文字依赖播放设备安装相应字体。
- 列表、歌词可选择顶部横幅或内容底图。勾选“预留顶部图文区域”可单独留白，不要求上传背景图。附属窗口预览下方可新增多张图片和多段文字，拖动、缩放或输入坐标。
- 图文在背景位图内合成，原生控件在其上方，分组排序。控件顺序写入 Skin.xml，播放器可能按内部规则重排。位图不透明度按所在位置的背景预合成，滑块移动或窗口拉伸时可能有色差。动态文字、频谱、播放器图标及正文透明度仅预览。
- 按键样式与配色中的上传窗口支持单张或横向四帧图。自动等比适配，透明像素与纯品红作为透明色。上传覆盖该按键预设，恢复此键预设即可移除。迷你播放器同步同名按键并适配自身尺寸。
- 旧程序运行时可执行 .\build.ps1 -OutputName PhotoMix-Design 另建程序，HTML 输出名保持不变。

## 播放列表、歌词和迷你窗口

- 从窗口预览上方设置宽高，数值包含预留横幅。勾选“同步缩放控件”可按画布宽高比例变换控件和图文矩形，字号另行设置。播放列表沿用模板的初始拉伸高度，手动应用尺寸后按实际画布尺寸导出。
- 点击原生按键、工具栏、标题或正文，拖动移动，拖右下角缩放。也可在图层列表选中后输入 X、Y、宽、高。方向键移动 1 px，Shift 加方向键移动 5 px。Ctrl+Z 撤销布局操作。播放和暂停共用位置。
- 选择列表或歌词底图后，焦点、放大和图片透明度按正文矩形合成。用户已验证原版播放器可以显示这两类底图。修改正文位置后会同步更新窗口伸缩区域。
- 选中标题、正文或工具栏后可直接修改字体、字号和颜色。工具栏使用整张位图，七个标签统一排版。修改字体或字号会启用自定义重绘，恢复原版可还原原始位图。
- ui/windows.js 负责附属窗口尺寸、坐标、文字和背景，ui/layers.js 负责图层操作、拖动及按键位图。自检覆盖附属窗口缩放、拖动、撤销、字体、底图混色与 XML 坐标。

## 2.0 滑杆与异形窗口

ui/workspace.js 按窗口组织设置。ui/dialogs.html 由构建脚本内嵌，和 ui/sliders.js、ui/silhouette.js 配套使用。使用方法见 Readme.txt。

滑杆按 progress、volume、preamp 和 eqfactor 分别设计。轨道随窗口背景合成，滑块经 thumb_image 指向横排四帧 BMP。可从预设、单张图片或透明画板生成。预设不改变原控件的进度计算或移动范围。

每个窗口独立保存轮廓。先按透明阈值或底色识别背景，可仅清除边缘相连像素，再裁去外围空白并缩放至导出区域。主窗口按裁剪框定位。导出时背景透明像素转换为 #FF00FF，皮肤内部的同色非透明像素由 BMP 编码器避开。滑块、按钮和动态区域仍是独立控件，位置需落在可用轮廓内。窗口拉伸和实际命中区域应在 TTPlayer 中复核。

## 2.0 GIF 导入与滑杆精调

ui/import.js 在全部图片入口处理 GIF，静态图直接解码，动图通过本地选帧界面选择一帧。优先使用浏览器 ImageDecoder，缺少该接口时分块解码并按帧合成。导出的 SKN 继续使用静态 BMP。ui/rail-crop.js 保留轨道与滑块原图，支持重新框选。ui/sliders.js 同步计算轨道行程、四帧滑块尺寸及均衡器频段间距。重新打开应用后不保留编辑状态。
