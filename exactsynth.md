# ExactSynth — Air-Gapped Post-Synthesis Silicon Leakage ECO & AI-for-EDA Engine · PhysMat Lab
> Canonical URL: https://physmatlab.com/exactsynth.html
> Summary: Third-party certified post-synthesis resynth & Multi-Vt ECO: -21.58% 45nm OpenROAD post-route die area & -26.17% comb power (Kepler-Formal UNSAT) and -55.02% 7nm ASAP7 comb leakage (-22.44% total power) in 4.88 ms via official OpenSTA SPEF+VCD. 369 KB offline binary + 4.3 KB zero-import WebAssembly sandbox.
LOADING 4.3 KB ZERO-IMPORT WebAssembly…

Cut Post-Route Area 21%.

Halve 7nm Leakage.

布线后面积直降 21%，

7nm 漏电减半。

A 369 KB offline post-synthesis & Multi-Vt ECO engine verified end-to-end by OpenROAD, OpenSTA (SPEF+VCD), and Kepler-Formal SAT equivalence—emitting drop-in DC, PrimeTime, and Innovus Tcl in milliseconds.

369 KB 零依赖离线重综合与 Multi-Vt ECO 引擎，全程通过 OpenROAD、OpenSTA（SPEF+VCD）与 Kepler-Formal SAT 形式等价第三方实测，毫秒直出 DC / PrimeTime / Innovus 增量脚本。

Run Live 0-Upload WASM Sandbox

立即运行 0 上传 WASM 沙盒

Offline Audit & Licensing

离线体检与商业授权

-21.58%

45nm Post-Route Die Area · 0 DRC (47.6 ms)

45nm 布线后 Die 面积 · 0 DRC（47.6 ms）

-55.02%

7nm ASAP7 Comb Leak · -22.44% Pwr (4.88 ms)

7nm ASAP7 组合漏电 · 总功耗 -22.44%（4.88 ms）

UNSAT

Kepler-Formal KISSAT SAT · 0.59 s Equiv

Kepler-Formal KISSAT SAT 形式等价（0.59 s）

130 ms

16K-Cell 90nm MCU ECO · 33+/s AI-EDA

1.6 万门 MCU ECO · 33+/s AI-EDA 并发

ARCHITECTURE · ZERO-ROUTE-DELTA SILICON ECO FLOW

架构原理图 · 零绕线变动后综合与 Multi-Vt ECO 闭环

369 KB · AIR-GAPPED

INTERACTIVE SANDBOX · 100% LOCAL WEBASSEMBLY · ZERO SERVER UPLOAD

在线互动沙盒 · 100% 浏览器本地 WASM 执行 · 0 字节上传

Paste Any Gate-Level Netlist. Get Drop-In ECO Tcl & Audit Card in <2 ms.

粘贴任意门级 Verilog 网表，2 毫秒内本地生成增量 ECO 脚本与一页 PPA 审计卡

1. Edge AI SNN Ctrl

1. 边缘 AI 控制切片

2. INT4 4-MAC Cone

2. INT4 4-MAC 运算锥

3. MCU Bus Arbiter

3. 低功耗 MCU 仲裁器

GATE-LEVEL VERILOG INPUT (OPEN FREEPDK45 / NANGATE45)

门级 VERILOG 输入（开源 FREEPDK45 / NANGATE45 单元）

Run WASM ECO

运行 WASM ECO

Optimization Mode

优化模式

Zero-Risk Multi-Vt ECO (SVT → HVT + Sizing)

Single-Vt Drive Sizing ECO (0 Logic Change)

Target ECO Tcl Syntax

目标 ECO 脚本语法

Synopsys DC / PrimeTime (size_cell)

Cadence Innovus (ecoChangeCell)

OpenROAD / OpenSTA (replace_cell)

Clock Period (ns)

时钟周期 (ns)

Critical Path Slack Margin (ns)

关键路径时序护栏 (ns)

Leakage

漏电降幅

-0.0%

Cell Area

面积降幅

-0.0%

Setup Slack

建立时间裕量

DRC Delta

DRC 净变化

Drop-In ECO Tcl

增量 ECO 脚本

Cell Diff Table

单元替换明细

--daemon-json

AI-EDA JSON 输出

Copy ECO Tcl

.tcl

Download Audit Card (.html)

下载一页审计卡 (.html)

Initializing WebAssembly kernel...

Instance

Original

Optimized

Load

Strategy

Leakage Gain

ENGINEERED FOR THREE HIGH-ROI SILICON WORKFLOWS

精准锚定三大高回报芯片工程场景

One 369 KB Air-Gapped Engine. Zero Cloud Risk. Immediate ROI.

同一个 369 KB 纯离线单文件核，零泄密风险，直接打通三类刚需

01 · FABLESS & DESIGN HOUSES

Zero-Risk Pre-Tapeout Multi-Vt Leakage ECO

流片前夜零风险 Multi-Vt 漏电 ECO

Battery-powered IoT MCU, BLE, wearable, and edge SoC teams rarely want a third-party tool rewriting their entire netlist. ExactSynth loads your multi-Vt

.lib

stack (LVT/SVT/HVT) offline, computes per-gate 2D NLDM slack, enforces monotonic

max_cap

max_tran

max_fanout

DRC guards, and emits pure

size_cell

ecoChangeCell

Tcl scripts that preserve 100% of instance names, DFT scan chains, and UPF hierarchy.

面向 IoT MCU、蓝牙、穿戴与低功耗 SoC 芯片公司及外包 Design House：无需重写整份网表，本机离线叠加载入 LVT/SVT/HVT 多工艺库，严守

max_cap/max_tran/max_fanout

零新增 DRC 护栏与关键路径时序红线，直接吐出 DC / PrimeTime / Innovus 增量

size_cell

脚本——5 分钟丢进自家官方签核工具验真。

7nm ASAP7 Multi-Vt ECO (4.88 ms, 3,396 swaps): -55.02% comb leak, -42.37% total leak, -22.44% total power, Hold +9.71 ps

7nm ASAP7 官方多 Vt ECO（4.88 ms，3,396 颗）：组合漏电 -55.02%、总漏电 -42.37%、全片总功耗 -22.44%，Hold 改善 +9.71 ps

7nm Multi-Vt secondary recovery (4.46 ms, 794 swaps): -35.30% comb leak, -25.73% total leak, 0 route delta

7nm 多阈值二次挖潜（4.46 ms，794 颗）：组合漏电 -35.30%、总漏电 -25.73%、0 绕线变动

16K-cell 90nm MCU reference: -21.40% leakage in 130 ms, 0 DRC delta, 2777/2777 formal equiv PASS

1.6 万门 90nm MCU 实测：130 ms 降漏电 21.40%，0 DRC 新增，2777/2777 等价全绿

02 · AI-FOR-EDA & CHIP AGENTS

Zero-Lock 33+ Evals/Sec/Core PPA Reward Daemon

无并发锁 33+ 次/秒/核 AI 写芯片 PPA 反馈核

Training LLM hardware agents, RL synthesis policies, or evolutionary RTL optimizers hits a brick wall with commercial FlexLM seat locks and 30–90 s cold open-source runs. ExactSynth's

--daemon-json

keeps Liberty NLDM tables resident in RAM and evaluates each candidate netlist (area + leakage + 2D NLDM setup slack + DRC + 640-vector equivalence) in 30–167 ms per core with unlimited concurrency.

做 LLM 自动写 Verilog、RL 架构探索或自动芯片综合的团队，常被商业 EDA 并发席位锁和开源工具几十秒冷启卡死。

--daemon-json

将工艺库常驻内存，每次评估网表仅需 30–167 ms（单核每秒 33+ 次），无任何 FlexLM 并发锁，64 核集群直接拉满！

50–100× faster PPA reward loop than cold Yosys + OpenSTA scripts

比冷启 Yosys+OpenSTA 快 50–100 倍的确定性 PPA 奖励闭环

Native JSON-Lines stdio API + local air-gapped MCP server

标准 JSON-Lines 常驻接口 + Claude Code / Cursor 本地 MCP

Flat annual unlimited-concurrency cluster licensing

按年一口价无限核并发授权，彻底告别按席位计费

03 · OPEN-SILICON & IC LABS

Drop-In Post-Yosys Pass & 1-Page Audit Cards

开源硅 Post-Yosys 提效外挂与一页审计卡

Built for OpenROAD, OpenLane, Tiny Tapeout, Chipyard, and university IC research groups. Native support for Yosys Verilog-2001

(* src = ... *)

attributes, automatic Liberty unit normalization (

fF/pF

pW/nW/uW

), auto-footprint discovery, and 1-click self-contained HTML Executive PPA Audit Cards with Formality/EQY verification snippets.

专为 OpenROAD、OpenLane、Tiny Tapeout 与高校 IC 实验室打磨：原生解析 Yosys

(* src = ... *)

属性、自动归一化全球工艺库

fF/pF

pW/nW

物理单位、自动推断 Footprint，并一键产出离线一页式 PPA 审计卡与等价验证脚本。

45nm Nangate45 OpenROAD post-route: -21.58% die area, -20.96% wirelength, -26.17% comb power, 0 DRC, Kepler-Formal UNSAT

45nm Nangate45 OpenROAD 全布线后：Die 面积 -21.58%、绕线总长 -20.96%、组合功耗 -26.17%、0 DRC、Kepler-Formal UNSAT