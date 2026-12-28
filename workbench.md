# Zero-Upload Engineering Workbench (Security · Quant · ACES · Physics) | PhysMat Lab
> Canonical URL: https://physmatlab.com/workbench.html
> Summary: 4 deterministic zero-upload WebAssembly engineering tools with instant Creem checkout and Pro batch export: Solidity/Code Security Guard, Black-Scholes Greeks & IV Solver, ACES/APCA Color Calibrator, and Physical Sensor Conservation Linter.
ZERO-UPLOAD WASM32 WORKBENCH

4 KERNELS READY

Four Zero-Upload Engineering Kernels.

四合一零上传本地工程工作台。

Execute code security, Black-Scholes Greeks, ACES/APCA color, and Stokes polarization checks directly inside browser memory using stripped <8 KB WebAssembly kernels.

全部 <8 KB 无导入 WebAssembly 核在浏览器本地瞬时运行：代码与合约安全审计、期权 Greeks/隐含波动率、ACES/APCA 色彩校验与物理偏振守恒核验，零字节上传。

Unlock Pro Batch Export

兑换凭证 · 解锁批量导出

FREE SINGLE-RUN

免费单次本地运行

1. Code & Solidity Guard (1 KB)

1. 代码与合约安全护栏 (1 KB)

2. Options Greeks & IV Solver (7 KB)

2. 期权 Greeks 与隐含波动率 (7 KB)

3. ACES & APCA Color Auditor (7 KB)

3. ACES 与 APCA 色彩审计 (7 KB)

4. Sensor Physics Linter (2 KB)

4. 传感器物理守恒检查 (2 KB)

Code Integrity & Solidity Arithmetic Guard

代码完整性与 Solidity 算术安全护栏

Detects AI-generated hollow tests (

assert True

except: pass

) and DeFi arithmetic hazards (

div-before-mul

tx.origin

, unchecked calls) locally in <1 ms.

在本地 <1 ms 内精准拦截 AI 生成的空壳单测（

assert True

except: pass

）与 DeFi 合约算术隐患（先除后乘精度丢失、

tx.origin

鉴权与未检查外部调用）。

Paste Python / Solidity snippet (or run preloaded sample)

粘贴 Python / Solidity 代码片段（或直接运行预置样本）

// Sample Vault Fee & Test Snippet

function withdrawFee(uint256 amount, uint256 bps) external {

require(tx.origin == owner);

uint256 fee = (amount / 10000) * bps; // division before multiplication hazard

payable(msg.sender).call{value: amount - fee}("");

Run WASM Security Audit

运行本地 WASM 安全审计

Download Signed JSON (Pro)

下载签名审计 JSON（Pro）

Click "Run WASM Security Audit" to execute mirror_guard_wasm.wasm locally.

点击“运行本地 WASM 安全审计”，立即在浏览器内执行 mirror_guard_wasm.wasm。

Black-Scholes Greeks & Implied Volatility Solver

Black-Scholes 期权 Greeks 与隐含波动率求解

Exact analytical European Call/Put pricing, Delta, Gamma, Vega, Theta, Rho, and Newton-Raphson Implied Volatility via

exact_quant_wasm.wasm

基于

exact_quant_wasm.wasm

执行高精度欧式看涨/看跌期权定价、全套希腊字母与牛顿迭代隐含波动率求解。

Spot Price (S)

标的现价 (S)

Strike Price (K)

行权价 (K)

Time to Expiry (Years, T)

到期时间 (年, T)

Risk-Free Rate (r)

无风险利率 (r)

Volatility (sigma)

波动率 (sigma)

Market Call Price (for IV)

市场看涨期权价 (反推 IV)

Compute Greeks & IV

计算精确 Greeks 与 IV

Export CSV Report (Pro)

导出交易台 CSV 报告（Pro）

Ready to execute exact_quant_wasm.wasm locally.

就绪：点击按钮在本地运行 exact_quant_wasm.wasm。

ACES Filmic Color, OKLab & APCA Contrast Auditor

ACES 电影色彩、OKLab 与 APCA 对比度审计

Exact IEC sRGB linearization, ACES RRT+ODT tone mapping, OKLab perceptual coordinates, and WCAG 3 / APCA Lc score via

pixel_aces_wasm.wasm

基于

pixel_aces_wasm.wasm

本地计算精确 IEC sRGB 线性化、ACES RRT+ODT 色调映射、OKLab 感知坐标与 WCAG 3 / APCA Lc 对比度分值。

Foreground Hex (Text)

文字前景色 (Hex)

Background Hex (Surface)

画布背景色 (Hex)

Linear HDR Sample R

线性 HDR 采样 R

Linear HDR Sample G

线性 HDR 采样 G

Linear HDR Sample B

线性 HDR 采样 B

Compute ACES & APCA Lc

计算 ACES 与 APCA Lc

Export Token JSON (Pro)

导出设计令牌 JSON（Pro）

Ready to execute pixel_aces_wasm.wasm locally.

就绪：点击按钮在本地运行 pixel_aces_wasm.wasm。

Sensor Conservation & Stokes Passivity Linter

传感器物理守恒与偏振无源性检查器

Verifies Stokes vector physical passivity (

S0 >= sqrt(S1^2+S2^2+S3^2)

), Degree of Polarization, and 8–14 um Planck LWIR radiance via

physdata_lint_wasm.wasm

基于

physdata_lint_wasm.wasm

核验 Stokes 偏振矢量无源边界、偏振度（DoLP）与 8–14 μm 普朗克长波红外黑体辐射亮度。

Stokes S0 (Intensity)

Stokes S0（总光强）

Stokes S1

Stokes S2

Stokes S3

Target Temp (Kelvin, LWIR)

目标温度（开尔文 K）

Run Conservation Audit

运行物理守恒校验

Export Certificate (Pro)

导出校验凭证（Pro）

Ready to execute physdata_lint_wasm.wasm locally.

就绪：点击按钮在本地运行 physdata_lint_wasm.wasm。

Instant Self-Serve Pro Unlock

自助解锁批量导出与 17 路远程 MCP

Paid checkout emails your

PML-...

voucher code automatically via Creem—paste it above (or on

pdf-ada.html

) for immediate Pro exports and 17-tool MCP access.

完成支付后系统自动发送

PML-...

凭证至邮箱——粘贴至上方解锁框（或

pdf-ada.html

）即刻启用批量导出与 17 路远程 MCP 权限。

STARTER PACK · ONE-TIME

入门额度包 · 一次性买断

Workbench & MCP Starter

工作台与 MCP 入门包

$9

200 Pro batch & MCP API executions

含 200 次 Pro 批量导出与远程 MCP 调用

Signed JSON / CSV audit exports

解锁签名 JSON / CSV 报告导出

No subscription · instant email voucher

无续费绑定 · 支付后秒发邮箱凭证

Get $9 Starter Pack