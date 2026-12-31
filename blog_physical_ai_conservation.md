# Why Pseudo-Color Synthetic Data Breaks Robotics Sim-to-Real · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_physical_ai_conservation.html
> Summary: Auditing 6.29M pixels across pixel-registered Visible RGB, 8-14 um radiometric thermal LWIR, spectral optical depth, and polarization passivity with 0 physical conservation violations.
Engineering Journal

返回工程专栏

Physical AI & Synthetic Data

具身智能与物理合成数据

2026-12-28

7 min read

7 分钟深度拆解

Conservation-Exact Data for Physical AI.

面向具身智能的物理守恒多模态数据。

Heuristic pseudo-color thermal maps collapse on real industrial LWIR and polarization sensors. Here is how we verify 0 conservation violations across 6.29M synchronized pixels in FP64.

启发式伪彩热图在真实工业热红外与偏振相机上必然域偏移。本文拆解 629 万同步像素 FP64 零违背的四维物理守恒审计体系与本地 2.1 KB WASM 验真工具。

6.29M px

FP64 Audited Pixels

FP64 全像素审计

0 Violations

Energy & Polarization

能量与偏振零违背

256K–585K

8–14 μm Radiometric LWIR

8–14 μm 辐射定标热红外

50K Rows

Open GitHub Parquet

开源标定网格直下

Editorial optical bench cover (borosilicate & translucent jade multispectral dispersion study). Full pixel-registered 4-modality conservation invariants and 6.29M-pixel FP64 audit ledger follow below.

专栏光学平台封面示意（硼硅酸盐与半透明玉石多光谱色散研究）。下文详列四模态像素配准架构与 629 万像素 FP64 零违背审计实测账本。

Contents

文章目录

1. The Sim-to-Real Failure Mode

1. 伪彩仿真的核心失效模式

2. Four Machine-Checked Invariants

2. 四项机器校验物理不变量

3. 6.29M Pixel Audit Summary

3. 629 万像素实测审计汇总

4. Audit Locally with physdata-lint

4. 本地运行 physdata-lint 验真

5. Open 50K Dataset & B2B Scope

5. 开源 50K 样本与企业定制边界

1. The Hidden Failure Mode in Multi-Modal Synthetic Pipelines

1. 多模态合成数据管线中最隐蔽的失效陷阱

Robotics teams building manipulation, autonomous inspection, and world models increasingly pair RGB cameras with uncooled LWIR thermal bolometers and division-of-focal-plane (DoFP) polarization sensors. These extra modalities solve the exact cases where pure RGB fails: transparent glassware, glare-heavy metal valves, chemical spills, and dark factory floors.

越来越多从事机械臂抓取、工业巡检与世界模型的机器人团队，正在为 RGB 相机补齐长波红外（LWIR）热像仪与焦平面偏振（DoFP）传感器。这些跨波段模态专治纯 RGB 的致命盲区：透明玻璃器皿、高反光金属阀门、化学液滴与暗光厂房。

Yet most synthetic data vendors still generate thermal channels by mapping grayscale albedo through an arbitrary rainbow LUT, or synthesize polarization channels with neural image-to-image translators. The resulting tensors look plausible to human eyes in slide decks, but violate fundamental physical bounds: surfaces reflect more energy than they receive, polarization degree exceeds unity (

DoLP > 1.0

), and glossy metallic low-emissivity surfaces glow at fake temperatures. Models trained on those shortcuts memorize simulator artifacts instead of real sensor physics.

然而大量合成数据管线仍在用粗糙捷径拼凑多模态通道：把灰度图套上彩虹色带冒充热红外，或者用图像生成模型“脑补”偏振角。这类样本在 PPT 里看似绚丽，却大面积违背基础物理守恒：表面反射总能量超过入射能量、偏振度越界（

DoLP > 1.0

）、低发射率抛光金属出现违背辐射规律的假高温。模型学到的全是渲染器伪影，一上真机立刻失效。

2. Four Machine-Checked Physical Invariants

2. 每份感知数据集必须通过的四项机器校验不变量

Polarization Passivity (

0 violations / 6.29M px

):

Every Stokes vector strictly obeys physical passivity bounds so transparent-object segmentation and specular-removal networks never ingest impossible states.

偏振无源约束（

629 万像素 0 违背

）：

每个像素的偏振态严格满足物理无源界限，确保透明物体分割与去高光网络不会摄入非物理脏样本。

8–14 μm Radiometrically Calibrated Thermal LWIR (

256K–585K

):

Pixel radiance is coupled to physical surface temperature, emissivity, and reflected ambient thermal background—never an arbitrary colormap.

8–14 μm 辐射定标长波红外（

256K–585K

）：

像素辐射亮度与真实表面温度、发射率及环境反射热背景严格耦合，拒绝伪彩映射。

3-Channel Spectral Optical Depth:

Translucent industrial fluids, polymers, tissues, and minerals preserve consistent spectral attenuation across viewing angles and thicknesses.

三通道光谱光学厚度耦合：

半透明工业流体、高分子聚合物、生物组织与矿物在任意视角与厚度下保持一致的光谱衰减响应。

White-Furnace Energy Conservation (

≤ 1.000

0 NaN/Inf

):

Verified in FP64 across all 6.29M pixels so zero surfaces artificially create light energy.

白炉能量守恒（

≤ 1.000

0 NaN/Inf

）：

全量 629 万像素以 FP64 精度逐点核验，杜绝任何像素凭空增益能量或出现浮点溢出。

SENSOR FUSION · 4-MODALITY CONSERVATION GATE

架构原理图 · 四模态亚像素配准与物理守恒门禁

6.29M PX · 0 VIOLATIONS

3. Audited Release Metrics (24 Scenes · 96 Frames · 50K Grid)

3. 公开版本实测审计账本（24 场景 · 96 帧 · 50K 标定网格）

Audit Dimension

审计维度

Pseudo-Color / Diffusion Baseline

伪彩 / 扩散模型基线

PhysMat 4-Modality v1.0

PhysMat 四模态数据集 v1.0

Cross-Modality Registration

跨模态像素配准

Approximate / post-warped

Exact sub-pixel synchronized

Polarization Passivity Violations

偏振无源违背像素

Unbounded / frequent

0 / 6,291,456 px (0.000%)

White-Furnace Energy Bound

白炉能量上限

> 1.000 gain artifacts

Strictly &le; 1.000 (0 NaN/Inf)

Local Automated Audit Tool

本地自动校验工具

Manual visual inspection

2.1 KB MIT physdata-lint WebAssembly

4. Independently Verify the Dataset Locally in 30 Seconds

4. 30 秒本地独立复现审计（零信任验真）

Never take a dataset vendor's whitepaper at face value. Pull the public CC-BY-NC-4.0 release from GitHub and run our MIT zero-import

physdata-lint

WebAssembly auditor on your own workstation:

无需轻信任何纸面宣传。你可以直接从 GitHub Release 拉取公开的 CC-BY-NC-4.0 样本包，并用 MIT 开源的零导入

physdata-lint

WebAssembly 工具在本地逐像素验真：

BASH · DOWNLOAD 50K SAMPLE & AUDIT LOCALLY

Copy

# 1. Download the public 50K calibration grid + 96 synchronized 4-modality frames

gh release download v1.0.0 -R physmat-lab/physmat-4modality-50k-dataset

# 2. Run the 2.1 KB MIT zero-import conservation linter locally

git clone https://github.com/physmat-lab/physdata-lint

cd physdata-lint && node cli.mjs --audit-sample

5. Open Evaluation vs Custom Enterprise Production Pipelines

5. 开源评估样本 vs 企业级百万帧定制边界

The 24-scene (96-frame) dataset and 50,000-row 4D SSS grid are permanently open under

CC-BY-NC-4.0

for academic research and internal engineering validation. When robotics or perception teams move to commercial training (custom CAD assemblies, sensor noise profiles, domain-randomized camera intrinsics, and million-frame Parquet/WebDataset shards), we execute a fixed-scope 72-hour Hybrid Data PoC under Mutual NDA before full-scale production.

24 场景（96 帧）样本与 50,000 行标定网格以

CC-BY-NC-4.0

永久开放，供高校与研发团队免费验证物理守恒。当具身智能或感知团队进入商用训练阶段（导入私有 CAD 装配体、标定真实相机内参/噪声模型并扩展至百万帧 Parquet/WebDataset 分片），我们支持在双向 NDA 下先跑 72 小时混合数据 PoC，验收达标再启动规模化交付。

Inspect the 50K Open Sample or Scope a 72-Hour Hybrid PoC

下载 50K 开源样本验真，或启动 72 小时企业数据 PoC

Test physical conservation directly in your browser with the 2.1 KB MIT linter or request a Mutual NDA and Pro-Forma invoice for custom 4-modality pipelines starting at $2,500.

可先下载开源 50K 样本并在浏览器运行 2.1 KB 物理守恒审计工具，或直接生成对公 Pro-Forma 报价单预约 30 分钟工程评估（定制管线 $2,500 / ¥18,000 起，0% 中介抽成）。

Download Free 50K Parquet ↗

免费下载 50K 开源样本 ↗

Run 2.1 KB Physics Linter

在线运行物理守恒审计

Book 72h Hybrid PoC ($2,500+)

预约 72h 企业数据 PoC