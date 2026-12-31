# ExactSynth Air-Gapped Post-Synthesis Leakage ECO: -55% 7nm Leakage in 4.88 ms · PhysMat Lab
> Canonical URL: https://physmatlab.com/blog_exactsynth_7nm_eco.html
> Summary: Third-party OpenROAD Nangate45 post-route (-21.58% die area, 0 DRC) and 7nm ASAP7 OpenSTA zero-reroute Multi-Vt ECO (-55.02% comb leakage in 4.88 ms) verified UNSAT in 0.59s by Kepler-Formal.
Engineering Journal

返回工程专栏

Air-Gapped Silicon EDA

离线芯片后端 EDA

2026-12-28

9 min read

9 分钟深度拆解

Cut 7nm Leakage 55% in 4.88 ms.

4.88 ms 将 7nm 漏电直降 55%。

How a 369 KB air-gapped binary achieves -21.58% post-route die area on 45nm OpenROAD (0 DRC) and -55.02% 7nm ASAP7 combinational leakage with zero wire changes—100% certified by OpenSTA and Kepler-Formal SAT.

仅 369 KB 的纯离线工具如何在零绕线变动前提下，实现 45nm OpenROAD 绕线后面积缩减 21.58%（0 DRC）与 7nm ASAP7 漏电直降 55.02%——全程通过 OpenSTA 与 Kepler-Formal SAT 独立认证。

-55.02%

7nm ASAP7 Comb Leakage

7nm 组合漏电直降

4.88 ms

Zero-Reroute Multi-Vt ECO

零改线 Multi-Vt 耗时

-21.58%

45nm Post-Route Area

45nm 绕线后芯片面积

0.59 s UNSAT

Kepler-Formal KISSAT Proof

形式化等价零偏差证明

Editorial silicon macro cover. ExactSynth emits standard Design Compiler / Innovus / OpenSTA Tcl swap commands verified by independent OpenSTA SPEF+VCD and Kepler-Formal SAT.

专栏 7nm 晶圆微距封面。ExactSynth 输出标准 Design Compiler / Innovus / OpenSTA Tcl 替换脚本，经独立第三方 OpenSTA SPEF+VCD 与 Kepler-Formal SAT 签核。

Contents

文章目录

1. Post-Synthesis Leakage & Tapeout Freeze

1. 流片冻结期的漏电困局

2. 45nm OpenROAD Post-Route Proof

2. 45nm OpenROAD 绕线后实测

3. 7nm ASAP7 Zero-Reroute ECO

3. 7nm ASAP7 零改线 Multi-Vt

4. Standard Tcl & Daemon Integration

4. 标准 Tcl 与 AI-EDA 接入

5. Air-Gapped Security Guarantee

5. 物理离线安全与无上传保证

1. Why Leakage Closure Stalls Late in Physical Implementation

1. 为什么芯片后端冻结期的漏电收敛极其棘手？

Always-on edge AI SoCs spend over 90% of their operating lifetime in low-activity standby states where static subthreshold leakage dominates battery drain. Late in physical design—after placement and routing have already converged—teams are terrified of running aggressive resynthesis that could trigger DRC violations, hold-time regressions, or days of rerouting churn.

常开型边缘 AI SoC 超过 90% 的运行周期处于低翻转待机态，静态亚阈值漏电直接决定了终端续航。然而在布局布线已基本收敛的流片冻结期，后端团队极度忌讳大幅度重综合——稍有不慎就会引发 DRC 违例、Hold 时序倒退或数天的绕线返工。

100% Third-Party Signoff Policy

100% 第三方独立签核铁律

Every number reported in this teardown comes strictly from unmodified open-source industrial signoff tools (OpenROAD, OpenSTA with SPEF+VCD, and Kepler-Formal KISSAT) on official standard-cell libraries (Nangate45 & ASAP7 SLVT/LVT/RVT)—zero synthetic toy libraries and zero self-graded metrics.

本文公布的全部数据均来自未经修改的独立第三方签核工具链（OpenROAD、带 SPEF+VCD 的 OpenSTA 及 Kepler-Formal KISSAT），运行于公开标准单元库（Nangate45 与 ASAP7 SLVT/LVT/RVT），绝不使用自制玩具库或自测自夸口径。

2. 45nm Nangate45 OpenROAD Post-Route Verification (6.9K-Cell Edge AI SoC)

2. 45nm Nangate45 OpenROAD 绕线后全流程验证（6.9K 单元边缘 AI SoC）

Post-Route Signoff Metric

绕线后签核指标

Delta vs Baseline

相比基线净变化

Independent Signoff Tool

独立签核工具

Active Standard Cells

-20.43%

OpenROAD Post-Route

Post-Route Die Area

-21.58%

OpenROAD Post-Route

Routed Wirelength

-20.96%

OpenROAD Global+Detail Route

Worst IR Drop

-8.13%

PDNSim IR Analysis

Combinational / Total Power

-26.17% / -10.40%

OpenSTA SPEF+VCD

DRC & Formal Equivalence

0 DRC · UNSAT (0.59 s)

Kepler-Formal KISSAT SAT

3. 7nm ASAP7 Zero-Reroute Multi-Vt ECO (4.88 ms)

3. 7nm ASAP7 零改线 Multi-Vt 漏电 ECO（4.88 ms）

When routing is completely frozen, ExactSynth executes footprint-identical Multi-Vt cell swaps across official ASAP7

SLVT / LVT / RVT

libraries while respecting every path's setup and hold slack envelope. Across the 6.9K-cell Edge AI SoC (evaluated via OpenSTA with extracted SPEF parasitics and switching VCD), ExactSynth completes in

4.88 ms

, cutting

combinational leakage by -55.02%

total leakage by -42.37%

, and

total power by -22.44%

while improving worst hold slack by

+9.71 ps

with zero wire rerouting.

在绕线完全冻结的场景下，ExactSynth 仅在官方 ASAP7

SLVT / LVT / RVT

之间执行封装引脚完全一致的同尺寸 Multi-Vt 单元替换，严格守住每条路径的 Setup 与 Hold 时序余量。经带寄生参数 SPEF 与翻转率 VCD 的 OpenSTA 独立签核：整套 ECO 仅耗时

4.88 ms

组合漏电直降 -55.02%

总漏电下降 -42.37%

总功耗下降 -22.44%

，同时最差 Hold 余量还净改善

+9.71 ps

，零导线改动。

4. Clean Tcl Output & 33+ Evals/sec AI-EDA Daemon Mode

4. 输出标准后端 Tcl 与 33+ 次/秒 AI-EDA 常驻接口

ExactSynth plugs cleanly into both human physical-design scripts (emitting native

size_cell

ecoChangeCell

Tcl lists) and reinforcement-learning / AI-EDA search loops via

--daemon-json

at 33+ evaluations per second per CPU core:

ExactSynth 既可以直接吐出面向 Synopsys Design Compiler / Cadence Innovus / OpenSTA 的原生

size_cell

ecoChangeCell

Tcl 清单，也能通过

--daemon-json

常驻模式以单核每秒 33+ 次评估的吞吐接入强化学习与 AI-EDA 搜索闭环：

TCL · GENERATED ZERO-REROUTE MULTI-VT ECO SNIPPET

Copy

# Emitted by ExactSynth 369 KB offline binary (0 wire reroutes)

# Verified against OpenSTA SPEF+VCD + Kepler-Formal KISSAT UNSAT

size_cell u_alu_mux_412  AOI21x1_ASAP7_75t_R

size_cell u_ctrl_dec_089 NAND2x1_ASAP7_75t_R

size_cell u_fifo_ptr_204 INVx2_ASAP7_75t_L

report_power -hierarchy

5. Strict Air-Gapped Security for Proprietary Netlists

5. 面向敏感网表的物理离线安全承诺

Semiconductor teams cannot upload proprietary RTL or gate-level Verilog netlists to any cloud API. ExactSynth ships as a self-contained

369 KB offline executable

(zero network syscalls, zero telemetry, zero external shared libraries) plus a

4.3 KB zero-import WebAssembly browser sandbox

so engineers can inspect leakage trade-offs locally before requesting a Mutual NDA evaluation binary.

芯片设计团队绝不可能将私有 RTL 或门级 Verilog 网表上传到任何云端 API。ExactSynth 以

369 KB 独立物理离线可执行文件

（零网络系统调用、零遥测、零外部依赖库）交付，同时提供

4.3 KB 零导入浏览器 WebAssembly 沙盒

，方便后端工程师先在本地零上传测试，再按双向 NDA 申请离线评估版。

Run the 4.3 KB Browser ECO Sandbox or Request an Offline Eval Build

在线运行 4.3 KB 门级 ECO 沙盒，或申请离线评估二进制

Test Multi-Vt swap generation directly in your browser with zero uploads, or lock a 24h blind-benchmark verification slot under Mutual NDA.

立即在浏览器零上传测试 Multi-Vt 替换清单与 Tcl 导出，或签署双向 NDA 启动 24 小时盲测验证。

Launch ExactSynth Sandbox

打开 ExactSynth 离线沙盒

Request Air-Gapped NDA Eval

申请离线版与双向 NDA

Indie License ($199)

独立授权 ($199 / ¥1,399)