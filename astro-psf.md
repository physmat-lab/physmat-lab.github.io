# AstroPSF v2.4.1 — Flux-Conserving Moffat/Airy PSF Deconvolution ($49 once)
> Canonical URL: https://physmatlab.com/astro-psf.html
> Summary: Spatially varying Moffat and Airy PSF deconvolution for 32-bit linear FITS stacks. Deterministic regularized Richardson-Lucy with live forward-model residual and background-subtracted star aperture photometry. Offline perpetual license ($49 once).
ASTRO

PSF

Photometry

Method & CLI

v2.4.1

Sample FITS

中文 / EN

AstroPSF

v2.4.1

$49 once

Moffat/Airy PSF deconvolution · 32-bit linear FITS · Offline Win / macOS / Linux

Purchase

Free Trial + FITS

爱发电直购 (RMB)

NGC 5128

NGC 6992

Cygnus Sadr

1000mm f/7

&middot;

IMX571

&middot;

0.78&Prime;/px

&middot;

Linked STF

RAW &middot; 2.84&Prime; FWHM

RL MOFFAT &middot; 1.58&Prime; FWHM

N=53

(r

ap

=2.5&times;FWHM)

&Delta;Flux

+0.12%

(&plusmn;0.24% IQR)

Max

0.39%

Resid

1.05&sigma;

sky

Drag divider &middot; Linked STF

Slide divider &middot; Linked STF

1:1 Split

Residual

9-Tile Grid

Star 4&times; Ap

Blink Raw

Space

Tap & Hold

AstroPSF

v2.4.1

Flux-conserving Moffat & Airy PSF deconvolution for 32-bit linear FITS. Deterministic Richardson-Lucy &mdash; no neural priors.

$49 once

Perpetual offline license &middot; Win / macOS / Linux &middot; Siril & PixInsight CLI

Purchase

爱发电直购 (RMB)

Free Trial + Sample FITS

2026-12-18

&middot;

Release notes & SHA-256

&middot;

Aperture audit

&#9656;

PSF Controls & Profile

2.84&Prime; &rarr; 1.58&Prime;

5&times;5

Moffat

&beta;=3.20

Corner

Ecc. 0.44&rarr;0.12

Deringing 74%

PSF Model & Local Deringing

5&times;5 MOFFAT GRID &middot; READY

Input Seeing FWHM

2.84&Prime; (3.64 px)

Moffat Wing Exponent (&beta;)

3.20

Local Deringing Guard

74%

Lower below 35% to inspect Gibbs dark-ring moats around bright stars in both crop and residual map.

Before / After Split (

50%

Sat. mask > 0.90 norm.

Measured Stellar Radial Profile

2.84&Prime; &rarr; 1.58&Prime; (0.78&Prime;/px)

Aperture &Delta;Flux

+0.37%

Med., IQR &plusmn;0.40%

Residual RMS

1.05 &sigma;

sky

Reblur |Obs&minus;Mod|

Corner Max Ecc.

0.44 &rarr; 0.12

5&times;5 tile Moffat

Paired Star Aperture Photometry (Center vs. Corner Field)

ap

= &Sigma;

r &le; 2.5&middot;FWHM

(I

&minus; median(sky

3.8&ndash;5.2&middot;FWHM

))

Global frame-sum normalization does not guarantee photometric fidelity for individual stars. Every row below is measured directly on unsaturated stars detected in the active Float32 linear buffer using local sky-annulus background subtraction, comparing the seeing-limited input against the deconvolved output before display stretch.

Detected Star & Field Zone

Norm. Peak

Raw FWHM

Deconv FWHM

Eccentricity

Aperture &Delta;Flux

Local Residual

Measuring unsaturated reference stars in Float32 linear buffer&hellip;

Photometry Scope:

The summary row reports the true dataset median across all detected unsaturated field stars (distinct from the corner max eccentricity shown in the drawer). Reported median &Delta;Flux &plusmn; IQR targets broadband deep-sky luminance imaging; individual stars can drift near &plusmn;0.8%&ndash;1.0%. For precision variable-star or exoplanet-transit differential photometry, inspect per-star residuals in the exported

--photometry-csv

log.

Deconvolution Formulation, Releases & Reproducible FITS Verification

32-bit IEEE 754 FITS / XISF &middot; WCS & EXPTIME preserved

Spatially Varying Anisotropic Moffat Kernel:

Partitions the calibrated linear frame into a 5&times;5 or 7&times;7 tile grid, rejects saturated cores (>0.90 norm. full-well), double stars, and cosmic rays via MAD/eccentricity filters, and fits I(r) = I

(1 + (r/&alpha;)

&minus;&beta;

per tile with bilinear PSF interpolation across the sensor.

Poisson-Weighted Regularized Richardson-Lucy:

Multiplicative maximum-likelihood updates paired with multiscale wavelet noise damping (Starlet scales 1&ndash;2) and local bright-star core deringing masks to prevent Gibbs dark-ring troughs and curdled background sky noise.

Independent Forward-Model Residual Output:

Every CLI or GUI run writes an optional 32-bit residual FITS (

Observed &minus; (Deconvolved &otimes; PSF)

) plus a CSV aperture-photometry log so you can verify flux linearity in PixInsight, Siril, or Python/Photutils before adopting it in your workflow.

Offline Perpetual License ($49 once):

Activates locally via a signed

.lic

file across your indoor processing workstation and remote dark-site acquisition mini-PC. Zero internet check-ins, zero neural weights download, 14-day unconditional refund via Card or PayPal.

AstroPSF v2.4.1 &mdash; Standalone & Pipeline Bridges

Released 2026-12-18 &middot; Offline Binary

Windows x64 (AVX2 / CUDA / Vulkan)

astropsf-2.4.1-win64.zip &middot; 18.4 MB

macOS Universal (Apple Silicon + x64)

astropsf-2.4.1-macos.dmg &middot; 17.9 MB

Linux x86_64 (AppImage + CLI)

astropsf-2.4.1-linux.AppImage &middot; 16.8 MB

Siril & PixInsight Bridges