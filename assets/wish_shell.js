/* PhysMat Lab Global Shell — Apple Minimal Nav + 41 GitHub Vector Icons + Drawer/CmdK */
(function () {
  "use strict";
  var SPRITE_HTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" style=\"position:absolute;width:0;height:0;overflow:hidden\" aria-hidden=\"true\"><defs><symbol id=\"ic-sparkles\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" />   <path d=\"M20 2v4\" />   <path d=\"M22 4h-4\" />   <circle cx=\"4\" cy=\"20\" r=\"2\" /></symbol><symbol id=\"ic-layers\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" />   <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" />   <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" /></symbol><symbol id=\"ic-box\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" />   <path d=\"m3.3 7 8.7 5 8.7-5\" />   <path d=\"M12 22V12\" /></symbol><symbol id=\"ic-cpu\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20v2\" />   <path d=\"M12 2v2\" />   <path d=\"M17 20v2\" />   <path d=\"M17 2v2\" />   <path d=\"M2 12h2\" />   <path d=\"M2 17h2\" />   <path d=\"M2 7h2\" />   <path d=\"M20 12h2\" />   <path d=\"M20 17h2\" />   <path d=\"M20 7h2\" />   <path d=\"M7 20v2\" />   <path d=\"M7 2v2\" />   <rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\" />   <rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\" /></symbol><symbol id=\"ic-zap\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" /></symbol><symbol id=\"ic-shield-check\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />   <path d=\"m9 12 2 2 4-4\" /></symbol><symbol id=\"ic-terminal\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 19h8\" />   <path d=\"m4 17 6-6-6-6\" /></symbol><symbol id=\"ic-code\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m16 18 6-6-6-6\" />   <path d=\"m8 6-6 6 6 6\" /></symbol><symbol id=\"ic-arrow-right\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12h14\" />   <path d=\"m12 5 7 7-7 7\" /></symbol><symbol id=\"ic-arrow-up-right\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 7h10v10\" />   <path d=\"M7 17 17 7\" /></symbol><symbol id=\"ic-download\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 15V3\" />   <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />   <path d=\"m7 10 5 5 5-5\" /></symbol><symbol id=\"ic-upload\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v12\" />   <path d=\"m17 8-5-5-5 5\" />   <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /></symbol><symbol id=\"ic-sun\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\" />   <path d=\"M12 2v2\" />   <path d=\"M12 20v2\" />   <path d=\"m4.93 4.93 1.41 1.41\" />   <path d=\"m17.66 17.66 1.41 1.41\" />   <path d=\"M2 12h2\" />   <path d=\"M20 12h2\" />   <path d=\"m6.34 17.66-1.41 1.41\" />   <path d=\"m19.07 4.93-1.41 1.41\" /></symbol><symbol id=\"ic-moon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" /></symbol><symbol id=\"ic-globe\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\" />   <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" />   <path d=\"M2 12h20\" /></symbol><symbol id=\"ic-command\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\" /></symbol><symbol id=\"ic-check\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 9 17l-5-5\" /></symbol><symbol id=\"ic-x\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 6 6 18\" />   <path d=\"m6 6 12 12\" /></symbol><symbol id=\"ic-sliders-horizontal\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 5H3\" />   <path d=\"M12 19H3\" />   <path d=\"M14 3v4\" />   <path d=\"M16 17v4\" />   <path d=\"M21 12h-9\" />   <path d=\"M21 19h-5\" />   <path d=\"M21 5h-7\" />   <path d=\"M8 10v4\" />   <path d=\"M8 12H3\" /></symbol><symbol id=\"ic-play\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" /></symbol><symbol id=\"ic-pause\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />   <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /></symbol><symbol id=\"ic-maximize-2\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 3h6v6\" />   <path d=\"m21 3-7 7\" />   <path d=\"m3 21 7-7\" />   <path d=\"M9 21H3v-6\" /></symbol><symbol id=\"ic-lock\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" />   <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" /></symbol><symbol id=\"ic-key-round\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" />   <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /></symbol><symbol id=\"ic-activity\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" /></symbol><symbol id=\"ic-gauge\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m12 14 4-4\" />   <path d=\"M3.34 19a10 10 0 1 1 17.32 0\" /></symbol><symbol id=\"ic-eye\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" />   <circle cx=\"12\" cy=\"12\" r=\"3\" /></symbol><symbol id=\"ic-wand-sparkles\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\" />   <path d=\"m14 7 3 3\" />   <path d=\"M5 6v4\" />   <path d=\"M19 14v4\" />   <path d=\"M10 2v2\" />   <path d=\"M7 8H3\" />   <path d=\"M21 16h-4\" />   <path d=\"M11 3H9\" /></symbol><symbol id=\"ic-wallet\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" />   <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" /></symbol><symbol id=\"ic-credit-card\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" />   <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" />   <path d=\"M6 14h2\" /></symbol><symbol id=\"ic-search\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m21 21-4.34-4.34\" />   <circle cx=\"11\" cy=\"11\" r=\"8\" /></symbol><symbol id=\"ic-orbit\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\" />   <path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\" />   <circle cx=\"12\" cy=\"12\" r=\"3\" />   <circle cx=\"19\" cy=\"5\" r=\"2\" />   <circle cx=\"5\" cy=\"19\" r=\"2\" /></symbol><symbol id=\"ic-gem\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10.5 3 8 9l4 13 4-13-2.5-6\" />   <path d=\"M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z\" />   <path d=\"M2 9h20\" /></symbol><symbol id=\"ic-compass\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\" />   <path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" /></symbol><symbol id=\"ic-circle-check\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\" />   <path d=\"m16 9-5.5 5.5L8 12\" /></symbol><symbol id=\"brand-unrealengine\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"M12 0a12 12 0 1012 12A12 12 0 0012 0zm0 23.52A11.52 11.52 0 1123.52 12 11.52 11.52 0 0112 23.52zm7.13-9.791c-.206.997-1.126 3.557-4.06 4.942l-1.179-1.325-1.988 2a7.338 7.338 0 01-5.804-2.978 2.859 2.859 0 00.65.123c.326.006.678-.114.678-.66v-5.394a.89.89 0 00-1.116-.89c-.92.212-1.656 2.509-1.656 2.509a7.304 7.304 0 012.528-5.597 7.408 7.408 0 013.73-1.721c-1.006.573-1.57 1.507-1.57 2.29 0 1.262.76 1.109.984.923v7.28a1.157 1.157 0 00.148.256 1.075 1.075 0 00.88.445c.76 0 1.747-.868 1.747-.868V9.172c0-.6-.452-1.324-.905-1.572 0 0 .838-.149 1.484.346a5.537 5.537 0 01.387-.425c1.508-1.48 2.929-1.902 4.112-2.112 0 0-2.151 1.69-2.151 3.96 0 1.687.043 5.801.043 5.801.799.771 1.986-.342 3.059-1.441Z\"/></symbol><symbol id=\"brand-unity\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"m12.9288 4.2939 3.7997 2.1929c.1366.077.1415.2905 0 .3675l-4.515 2.6076a.4192.4192 0 0 1-.4246 0L7.274 6.8543c-.139-.0745-.1415-.293 0-.3675l3.7972-2.193V0L1.3758 5.5977V16.793l3.7177-2.1456v-4.3858c-.0025-.1565.1813-.2682.318-.1838l4.5148 2.6076a.4252.4252 0 0 1 .2136.3676v5.2127c.0025.1565-.1813.2682-.3179.1838l-3.7996-2.1929-3.7178 2.1457L12 24l9.6954-5.5977-3.7178-2.1457-3.7996 2.1929c-.1341.082-.3229-.0248-.3179-.1838V13.053c0-.1565.087-.2956.2136-.3676l4.5149-2.6076c.134-.082.3228.0224.3179.1838v4.3858l3.7177 2.1456V5.5977L12.9288 0Z\"/></symbol><symbol id=\"brand-blender\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"M12.51 13.214c.046-.8.438-1.506 1.03-2.006a3.424 3.424 0 0 1 2.212-.79c.85 0 1.631.3 2.211.79.592.5.983 1.206 1.028 2.005.045.823-.285 1.586-.865 2.153a3.389 3.389 0 0 1-2.374.938 3.393 3.393 0 0 1-2.376-.938c-.58-.567-.91-1.33-.865-2.152M7.35 14.831c.006.314.106.922.256 1.398a7.372 7.372 0 0 0 1.593 2.757 8.227 8.227 0 0 0 2.787 2.001 8.947 8.947 0 0 0 3.66.76 8.964 8.964 0 0 0 3.657-.772 8.285 8.285 0 0 0 2.785-2.01 7.428 7.428 0 0 0 1.592-2.762 6.964 6.964 0 0 0 .25-3.074 7.123 7.123 0 0 0-1.016-2.779 7.764 7.764 0 0 0-1.852-2.043h.002L13.566 2.55l-.02-.015c-.492-.378-1.319-.376-1.86.002-.547.382-.609 1.015-.123 1.415l-.001.001 3.126 2.543-9.53.01h-.013c-.788.001-1.545.518-1.695 1.172-.154.665.38 1.217 1.2 1.22V8.9l4.83-.01-8.62 6.617-.034.025c-.813.622-1.075 1.658-.563 2.313.52.667 1.625.668 2.447.004L7.414 14s-.069.52-.063.831zm12.09 1.741c-.97.988-2.326 1.548-3.795 1.55-1.47.004-2.827-.552-3.797-1.538a4.51 4.51 0 0 1-1.036-1.622 4.282 4.282 0 0 1 .282-3.519 4.702 4.702 0 0 1 1.153-1.371c.942-.768 2.141-1.183 3.396-1.185 1.256-.002 2.455.41 3.398 1.175.48.391.87.854 1.152 1.367a4.28 4.28 0 0 1 .522 1.706 4.236 4.236 0 0 1-.239 1.811 4.54 4.54 0 0 1-1.035 1.626\"/></symbol><symbol id=\"brand-github\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></symbol><symbol id=\"brand-nvidia\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z\"/></symbol><symbol id=\"brand-cloudflare\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"none\"><path d=\"M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727\"/></symbol></defs></svg>";
  var EXTRA_SPRITE = "<symbol id=\"ic-clock\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\" /><polyline points=\"12 6 12 12 16 14\" /></symbol><symbol id=\"ic-menu\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\" /><line x1=\"4\" x2=\"20\" y1=\"6\" y2=\"6\" /><line x1=\"4\" x2=\"20\" y1=\"18\" y2=\"18\" /></symbol><symbol id=\"ic-copy\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" /></symbol><symbol id=\"ic-refresh-cw\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" /><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /><path d=\"M8 16H3v5\" /></symbol><symbol id=\"ic-alert-triangle\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" /></symbol><symbol id=\"ic-building\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\" /><path d=\"M9 22v-4h6v4\" /><path d=\"M8 6h.01\" /><path d=\"M16 6h.01\" /><path d=\"M12 6h.01\" /><path d=\"M12 10h.01\" /><path d=\"M12 14h.01\" /><path d=\"M16 10h.01\" /><path d=\"M16 14h.01\" /><path d=\"M8 10h.01\" /><path d=\"M8 14h.01\" /></symbol><symbol id=\"ic-file-check\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\" /><path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /><path d=\"m9 15 2 2 4-4\" /></symbol>";
  var BASE = (document.documentElement.getAttribute("data-base") || (document.body && document.body.getAttribute("data-base")) || "");
  function p(rel) {
    if (!rel || rel.indexOf("http://") === 0 || rel.indexOf("https://") === 0 || rel.indexOf("mailto:") === 0 || rel.indexOf("#") === 0) return rel;
    return BASE + rel;
  }
  var BRAND_SVG = "<span class='nav-brand-mark' aria-hidden='true'><svg viewBox='0 0 20 20' width='14' height='14' fill='none'><path d='M10 2.5L17 15.5H3L10 2.5Z' stroke='currentColor' stroke-width='1.6' stroke-linejoin='round'/><path d='M10 7.2L13.6 13.8H6.4L10 7.2Z' fill='currentColor' fill-opacity='0.28'/></svg></span>";
  function ic(name, cls) { return "<svg class='ic " + (cls || "") + "' aria-hidden='true'><use href='#ic-" + name + "'/></svg>"; }
  function bi(zh, en) { return "<span class='t-zh'>" + zh + "</span><span class='t-en'>" + en + "</span>"; }
  var NAV = [
    { id: "home", href: "index.html", zh: "旗舰方案", en: "Flagships" },
    { id: "exactsynth", href: "exactsynth.html", zh: "ExactSynth EDA", en: "ExactSynth EDA" },
    { id: "agent", href: "agent.html", zh: "QED 实时", en: "QED Live" },
    { id: "benchmarks", href: "benchmarks.html", zh: "实测榜单", en: "Benchmarks" },
    { id: "pricing", href: "pricing.html", zh: "商业定价", en: "Pricing" },
    { id: "blog", href: "blog.html", zh: "工程专栏", en: "Blog" }
  ];
  var PRODUCTS_MENU = [
    { href: "live-curve.html", zh: "比特币锚定实盘曲线 (Live)", en: "BTC-Anchored Live Curve", dZh: "V24 不可证伪 TWRR 净值、低回撤与本地 SHA-256 验真", dEn: "Unfalsifiable TWRR NAV, drawdown & local SHA-256 audit" },
    { href: "exactsynth.html", zh: "ExactSynth 芯片 EDA", en: "ExactSynth Silicon EDA", dZh: "369 KB 离线重综合与 7nm 降漏电 -55%", dEn: "369 KB air-gapped resynth & 7nm ECO" },
    { href: "calibrator.html", zh: "免费 PBR 体检器", en: "Free PBR Calibrator", dZh: "本地检查 >240 过曝与半金属漏电", dEn: "Local browser PBR energy audit" },
    { href: "studio.html", zh: "3D 光学工坊", en: "3D Optical Studio", dZh: "零上传提取 4K 五通道 PBR+SSS", dEn: "Zero-upload 4K 5-channel PBR+SSS" },
    { href: "workbench.html", zh: "四合一 WASM 工具台", en: "4-in-1 WASM Workbench", dZh: "安全 / Greeks / ACES / 物理守恒审计", dEn: "Security, Greeks, ACES & Physics" },
    { href: "pdf-ada.html", zh: "ADA PDF/UA 60秒修复", en: "ADA PDF/UA 60s Fix", dZh: "ISO 14289-1 本地预检与 veraPDF 验真", dEn: "Local audit & veraPDF 1.30.4 repair" },
    { href: "ada-audit-2027.html", zh: "2027 ADA 合规榜", en: "2027 ADA Audit Board", dZh: "15 份 .gov/.edu 官方 PDF 合规天梯", dEn: "15 US .gov/.edu PDF/UA benchmark" },
    { href: "mcp.html", zh: "17 路 MCP 工具中心", en: "17-Tool MCP Hub", dZh: "远程 AI 编程护栏与报错压缩", dEn: "Zero-login Streamable HTTP MCP" },
    { href: "tools.html", zh: "12 核 WASM 实验室", en: "12-Kernel WASM Labs", dZh: "零导入开源 WebAssembly 算法核", dEn: "MIT zero-import WASM32 kernels" },
    { href: "paper-audit.html", zh: "科研防桌拒体检 (免费)", en: "Paper Desk-Reject Lab", dZh: "3 秒零上传查 Type 3 / 双盲露名", dEn: "Free 3s local Type 3 & blind PDF audit" },
    { href: "solutions/index.html", zh: "20 篇工程方案矩阵", en: "20 Solutions Matrix", dZh: "跨引擎实测拆解与接入代码指南", dEn: "Verified cross-engine teardowns" },
    { href: "docs.html", zh: "OpenAPI 3.1 文档", en: "OpenAPI 3.1 Docs", dZh: "交互式接口调试与 x402 规范", dEn: "Interactive API & x402 specs" }
  ];
  var MOBILE_EXTRA_NAV = [
    { id: "exactsynth", href: "exactsynth.html", zh: "ExactSynth 芯片 EDA", en: "ExactSynth Silicon EDA" },
    { id: "pdf-ada", href: "pdf-ada.html", zh: "ADA PDF/UA 60秒合规", en: "ADA PDF/UA 60s Fix" },
    { id: "ada-audit-2027", href: "ada-audit-2027.html", zh: "2027 ADA 合规实测榜", en: "2027 ADA Audit Board" },
    { id: "workbench", href: "workbench.html", zh: "四合一 WASM 工具台", en: "4-in-1 WASM Workbench" },
    { id: "studio", href: "studio.html", zh: "3D 光学工坊", en: "3D Studio" },
    { id: "enterprise", href: "enterprise.html", zh: "企业定制 B2B", en: "Enterprise" },
    { id: "quickstart", href: "quickstart.html", zh: "5 分钟上手文档", en: "Quickstart" },
    { id: "compare", href: "compare.html", zh: "深度对比矩阵", en: "Compare Matrix" },
    { id: "mcp", href: "mcp.html", zh: "DevTools · MCP & WASM", en: "DevTools · MCP & WASM" },
    { id: "changelog", href: "changelog.html", zh: "更新日志 Changelog", en: "Changelog" },
    { id: "portal", href: "portal.html", zh: "客户订单与验真门户", en: "Order Portal" }
  ];

  function isEn() {
    return document.documentElement.getAttribute("data-lang") !== "zh";
  }

  function syncLangInputs() {
    var en = isEn();
    document.querySelectorAll("[data-ph-en],[data-ph-zh]").forEach(function (el) {
      var v = en ? (el.getAttribute("data-ph-en") || el.getAttribute("data-ph-zh")) : (el.getAttribute("data-ph-zh") || el.getAttribute("data-ph-en"));
      if (v) el.setAttribute("placeholder", v);
    });
    document.querySelectorAll("option[data-en][data-zh]").forEach(function (opt) {
      opt.textContent = en ? opt.getAttribute("data-en") : opt.getAttribute("data-zh");
    });
  }

  function applyPrefs() {
    var t = localStorage.getItem("wish_theme_vnext") || "obsidian";
    document.documentElement.setAttribute("data-theme", t === "ivory" ? "ivory" : "obsidian");
    var qL = new URLSearchParams(location.search).get("lang"), sL = localStorage.getItem("wish_lang_vnext");
    var navLang = ((navigator.language || (navigator.languages && navigator.languages[0]) || "") + "").toLowerCase();
    var autoLang = navLang.indexOf("zh") === 0 ? "zh" : "en";
    var finalLang = (qL === "en" || qL === "zh") ? qL : ((sL === "en" || sL === "zh") ? sL : autoLang);
    document.documentElement.setAttribute("data-lang", finalLang);
    document.documentElement.setAttribute("lang", finalLang === "zh" ? "zh-CN" : "en");
    syncLangInputs();
  }

  function mountDrawer() {
    var mask = document.createElement("div"); mask.className = "drawer-mask";
    var panel = document.createElement("aside"); panel.className = "drawer-panel";
    document.body.appendChild(mask); document.body.appendChild(panel);
    var pollTimer = null, activeQuote = null, drawerCheckoutClicked = false;
    function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }
    function close() {
      if (panel.classList.contains("is-open") && !drawerCheckoutClicked && window.WishAttribution && window.WishAttribution.recordBehavior) {
        window.WishAttribution.recordBehavior("checkout_abandon", lastSkuId, { currency: (window.WishCommerceOS && window.WishCommerceOS.state.currency) || "USD" });
        window.WishAttribution.flushBehaviorQueue();
      }
      stopPoll(); mask.classList.remove("is-open"); panel.classList.remove("is-open");
    }
    mask.addEventListener("click", close);
    var lastSkuId = "render_pack_usd";
    function copyTxt(v, btn) { if (navigator.clipboard && v) navigator.clipboard.writeText(v); if (btn) { var old = btn.textContent; btn.textContent = isEn() ? "Copied" : "已复制"; setTimeout(function () { btn.textContent = old; }, 1200); } }
    function renderBody(skuId) {
      stopPoll(); activeQuote = null;
      lastSkuId = skuId || lastSkuId || "render_pack_usd";
      var COM = window.WishCommerceOS; if (!COM) return;
      var en = isEn();
      var sku = COM.getSku(lastSkuId), cur = COM.state.currency || (en ? "USD" : "CNY");
      var w = COM.state.wallet || {};
      var rawTitle = String((en ? sku.titleEn : sku.titleZh) || sku.titleEn || sku.titleZh || ""), sepIdx = rawTitle.indexOf("· ");
      var cleanTitle = (sepIdx >= 0 && (rawTitle.indexOf("$") === 0 || rawTitle.indexOf("¥") === 0)) ? rawTitle.slice(sepIdx + 2).trim() : rawTitle;
      var skuDesc = String((en ? sku.descEn : sku.descZh) || sku.descEn || sku.descZh || "");
      var rawUrl = cur === "USD" ? sku.creemUrl : sku.afdianUrl;
      var url = COM.decorateCheckoutUrl ? COM.decorateCheckoutUrl(rawUrl, { sku: sku.id, channel: cur }) : rawUrl;
      var deliv = (en ? (sku.deliverablesEn || sku.deliverablesZh) : (sku.deliverablesZh || sku.deliverablesEn)) || [];
      var items = deliv.map(function (d) { return "<li>" + ic("check", "ic-sm") + "<span>" + d + "</span></li>"; }).join("");
      var payBlock = cur === "USDC"
        ? ("<div id='dr-usdc-box' style='border:1px solid var(--hairline);padding:14px;display:flex;flex-direction:column;gap:10px;background:rgba(16,185,129,0.04)'>" +
           "<div style='display:flex;justify-content:space-between;align-items:center'><span class='mono' style='font-size:.72rem;color:var(--cyan)'>BASE MAINNET · NATIVE USDC · 0 FEE</span><span class='mono' style='font-size:.68rem;color:var(--muted)'>" + (en ? "2s auto-unlock" : "实链 2s 自动发码") + "</span></div>" +
           "<input id='dr-usdc-email' class='field' type='email' placeholder='" + (en ? "Optional receipt email (name@domain.com)" : "可选：收码备份邮箱 (name@domain.com)") + "'/>" +
           "<button type='button' id='dr-usdc-gen' class='btn btn-primary'>" + ic("wallet", "ic-sm") + "<span>" + (en ? "Generate Base USDC Invoice" : "生成 Base USDC 专属收款单") + "</span></button>" +
           "<div id='dr-usdc-stage' style='display:none;flex-direction:column;gap:10px'></div></div>")
        : (cur === "USD"
          ? ("<div style='display:flex;flex-direction:column;gap:8px'>" +
             "<input id='dr-fiat-email' class='field' type='email' placeholder='" + (en ? "Optional receipt email (prefills Creem checkout)" : "可选：收码邮箱（自动预填 Creem 结账页）") + "'/>" +
             "<button type='button' id='dr-creem-go' class='btn btn-primary' data-checkout-link='1' data-checkout-sku='" + sku.id + "' data-checkout-currency='USD'>" + ic("credit-card", "ic-sm") + (en ? "Instant Checkout via Creem (USD)" : "前往 Creem 美元动态直结") + ic("arrow-up-right", "ic-sm") + "</button></div>")
          : ("<a class='btn btn-primary' data-checkout-link='1' data-checkout-sku='" + sku.id + "' data-checkout-currency='" + cur + "' href='" + url + "' target='_blank' rel='noopener noreferrer'>" + ic("credit-card", "ic-sm") + (en ? "Checkout via Afdian (CNY)" : "前往爱发电极速开通") + ic("arrow-up-right", "ic-sm") + "</a>"));
      panel.innerHTML =
        "<div style='display:flex;justify-content:space-between;align-items:center'><span class='pill pill-gold'>" + ic("wallet", "ic-sm") + (en ? " Instant Checkout &amp; License Wallet" : " 商业收银与 4K 钱包") + "</span><button type='button' id='dr-x' class='icon-btn'>" + ic("x") + "</button></div>" +
        "<div><h3 class='h3'>" + cleanTitle + "</h3><div class='sku-price' style='margin-top:8px'>" + COM.formatPrice(sku) + "</div><p style='margin:6px 0 0;font-size:.84rem;color:var(--muted)'>" + skuDesc + "</p></div>" +
        "<div class='seg'><button type='button' class='seg-btn" + (cur === "USD" ? " is-active" : "") + "' data-dc='USD'>USD · Creem</button><button type='button' class='seg-btn" + (cur === "CNY" ? " is-active" : "") + "' data-dc='CNY'>CNY · " + (en ? "Afdian" : "爱发电") + "</button><button type='button' class='seg-btn" + (cur === "USDC" ? " is-active" : "") + "' data-dc='USDC'>USDC · Base</button></div>" +
        "<ul class='sku-list'>" + items + "</ul>" +
        payBlock +
        "<div style='border-top:1px solid var(--hairline);padding-top:16px;display:flex;flex-direction:column;gap:10px'><div class='mono' style='font-size:.72rem;color:var(--muted)'>" + (en ? "Already have a PML license or credit code?" : "已有授权码或 4K 额度码？") + "</div>" +
        "<div style='display:flex;gap:8px'><input id='dr-code' class='field mono' placeholder='" + (en ? "Enter PML-CRD-… / PML-LIC-…" : "输入 PML-CRD-… / PML-LIC-…") + "'/><button type='button' id='dr-bind' class='btn btn-secondary btn-sm'>" + (en ? "Activate" : "激活") + "</button></div>" +
        "<div id='dr-msg' class='mono' style='font-size:.74rem;color:var(--cyan)'>" + (w.code ? ((en ? "Active: " : "已激活：") + w.code + (w.remaining ? (en ? (" (" + w.remaining + " credits left)") : ("（余 " + w.remaining + " 点）")) : "")) : (en ? "Zero-delay fulfillment via Creem / Afdian / Base USDC · 14-day refund guarantee" : "付款回跳或链上确认后 0 秒自动充点 · 全通道 14 天退款保障")) + "</div>" +
        "<div style='display:flex;gap:12px;flex-wrap:wrap;font-size:.72rem;color:var(--muted)'><a href='eula.html' style='color:var(--ink-2)'>" + (en ? "Commercial EULA" : "商用授权协议") + "</a><span>·</span><a href='terms.html' style='color:var(--ink-2)'>" + (en ? "Terms &amp; 14-Day Refund" : "服务与 14 天退款条款") + "</a><span>·</span><a href='privacy.html' style='color:var(--ink-2)'>" + (en ? "Privacy Policy" : "隐私政策") + "</a></div></div>";
      var xb = document.getElementById("dr-x"); if (xb) xb.addEventListener("click", close);
      panel.querySelectorAll("[data-checkout-link]").forEach(function (a) { a.addEventListener("click", function () { drawerCheckoutClicked = true; }); });
      var cgo = document.getElementById("dr-creem-go");
      if (cgo) cgo.addEventListener("click", function () {
        var em = (document.getElementById("dr-fiat-email") || {}).value || "";
        COM.launchCheckout(sku.id, "USD", em);
      });
      panel.querySelectorAll("[data-dc]").forEach(function (b) { b.addEventListener("click", function () { var nc = b.getAttribute("data-dc"); if (window.WishAttribution && window.WishAttribution.recordBehavior) window.WishAttribution.recordBehavior("checkout_switch_currency", sku.id, { currency: nc }); COM.setCurrency(nc); renderBody(sku.id); }); });
      var gb = document.getElementById("dr-usdc-gen");
      if (gb && COM.createUsdcQuote) gb.addEventListener("click", function () {
        var em = (document.getElementById("dr-usdc-email") || {}).value || "";
        var stg = document.getElementById("dr-usdc-stage");
        gb.disabled = true; gb.textContent = en ? "Generating unique Base USDC quote…" : "正在生成唯一防碰撞报价…";
        COM.createUsdcQuote(sku.id, em).then(function (q) {
          gb.disabled = false;
          if (!q || !q.ok) {
            gb.textContent = en ? "Retry Base USDC Invoice" : "重新生成 Base USDC 收款单";
            if (stg) { stg.style.display = "flex"; stg.innerHTML = "<div class='mono' style='font-size:.74rem;color:var(--gold-hi)'>" + (q && q.error === "usdc_treasury_not_configured" ? (en ? "USDC treasury address not bound yet. Please use Creem USD checkout." : "云端尚未绑定 Base USDC 收款地址，请先在 Cloudflare Worker 配置 USDC_TREASURY_ADDRESS，或改用 Creem / 爱发电。") : ((en ? "Quote failed: " : "报价失败：") + ((q && q.error) || "network_error"))) + "</div>"; }
            return;
          }
          activeQuote = q; gb.style.display = "none";
          if (!stg) return;
          stg.style.display = "flex";
          stg.innerHTML =
            "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px'><div><div class='mono' style='font-size:.66rem;color:var(--muted)'>" + (en ? "Exact amount due (collision-proof)" : "精确应付金额（含微差额防碰撞）") + "</div><div class='mono' style='font-size:1.1rem;font-weight:700;color:var(--gold-hi)'>" + q.exact_amount_display + " USDC</div></div><button type='button' id='dr-cp-amt' class='btn btn-secondary btn-sm'>" + (en ? "Copy" : "复制金额") + "</button></div>" +
            "<div style='display:flex;justify-content:space-between;align-items:center;gap:8px'><div style='min-width:0;flex:1'><div class='mono' style='font-size:.66rem;color:var(--muted)'>" + (en ? "Base Mainnet USDC Treasury Address" : "Base 主网收款地址（仅转原生 USDC）") + "</div><div class='mono' style='font-size:.72rem;word-break:break-all;color:var(--ink)'>" + q.treasury_address + "</div></div><button type='button' id='dr-cp-addr' class='btn btn-secondary btn-sm'>" + (en ? "Copy" : "复制地址") + "</button></div>" +
            "<button type='button' id='dr-usdc-wallet' class='btn btn-primary btn-sm'>" + ic("sparkles", "ic-sm") + "<span>" + (en ? "Pay with Browser Wallet (Base Mainnet)" : "一键连浏览器钱包支付（Base 主网）") + "</span></button>" +
            "<div id='dr-usdc-stat' class='mono' style='font-size:.72rem;color:var(--cyan)'>" + (en ? "Polling Base chain every 4s for automatic license issuance…" : "自动监听 Base 链入账中（每 4 秒扫链，转账完成无需填哈希自动发码）…") + "</div>" +
            "<div style='display:flex;gap:6px'><input id='dr-usdc-tx' class='field mono' placeholder='" + (en ? "Or paste Base tx hash 0x…" : "或直接粘贴 Base 交易哈希 0x…") + "'/><button type='button' id='dr-usdc-ver' class='btn btn-secondary btn-sm'>" + (en ? "Verify" : "核销") + "</button></div>";
          function showPaid(res) {
            stopPoll();
            var st = document.getElementById("dr-usdc-stat");
            if (st) st.innerHTML = (en ? "Confirmed &amp; unlocked: <strong>" : "✅ 链上确认并已自动解锁：<strong>") + res.auth_code + "</strong>" + (res.basescan_url ? (" · <a style='color:var(--gold-hi)' target='_blank' rel='noopener noreferrer' href='" + res.basescan_url + "'>BaseScan</a>") : "");
            var dm = document.getElementById("dr-msg");
            if (dm) dm.textContent = (en ? "Active: " : "已激活：") + res.auth_code + (res.credits ? (en ? (" (" + res.credits.remaining + " credits)") : ("（余 " + res.credits.remaining + " 点）")) : "");
          }
          var cpa = document.getElementById("dr-cp-amt"); if (cpa) cpa.addEventListener("click", function () { copyTxt(q.exact_amount_display, cpa); });
          var cpd = document.getElementById("dr-cp-addr"); if (cpd) cpd.addEventListener("click", function () { copyTxt(q.treasury_address, cpd); });
          var wb = document.getElementById("dr-usdc-wallet");
          if (wb) wb.addEventListener("click", function () {
            var st = document.getElementById("dr-usdc-stat");
            if (st) st.textContent = en ? "Opening browser wallet on Base Mainnet…" : "正在唤起钱包并切换 Base 主网…";
            COM.payUsdcWithBrowserWallet(q).then(function (wr) {
              if (!wr || !wr.ok) { if (st) st.textContent = (en ? "Wallet checkout canceled (" : "钱包支付未完成（") + ((wr && wr.error) || "canceled") + (en ? "). Manual USDC transfer is still monitored." : "），你仍可手动转精确金额，系统持续自动扫链"); return; }
              var txInp = document.getElementById("dr-usdc-tx"); if (txInp) txInp.value = wr.tx_hash;
              if (st) st.textContent = (en ? "Broadcasted (" : "交易已广播（") + wr.tx_hash.slice(0, 12) + (en ? "…), waiting for 2s Base block…" : "…），等待 Base 2 秒出块自动核销…");
              setTimeout(function () { COM.verifyUsdcTx(q.quote_token, wr.tx_hash, em).then(function (vr) { if (vr && vr.ok) showPaid(vr); }); }, 2500);
            });
          });
          var vb = document.getElementById("dr-usdc-ver");
          if (vb) vb.addEventListener("click", function () {
            var tx = ((document.getElementById("dr-usdc-tx") || {}).value || "").trim();
            var st = document.getElementById("dr-usdc-stat");
            if (!tx) { if (st) st.textContent = en ? "Paste a 0x Base tx hash first." : "请先粘贴 0x 开头的 Base 交易哈希"; return; }
            if (st) st.textContent = en ? "Verifying on Base RPC…" : "正在通过 Base RPC 实链核验…";
            COM.verifyUsdcTx(q.quote_token, tx, em).then(function (vr) {
              if (vr && vr.ok) showPaid(vr);
              else if (st) st.textContent = (vr && vr.pending) ? (en ? "Block confirmation pending, retry in 2s…" : "交易打包确认中，请 2 秒后再试…") : ((en ? "Verification failed: " : "核验未通过：") + ((vr && vr.error) || "verify_failed"));
            });
          });
          pollTimer = setInterval(function () {
            if (!activeQuote) return;
            COM.pollUsdcQuote(activeQuote.quote_token, em).then(function (pr) {
              if (pr && pr.status === "FULFILLED" && pr.ok) showPaid(pr);
            });
          }, 4000);
        });
      });
      var bb = document.getElementById("dr-bind"); if (bb) bb.addEventListener("click", function () {
        var code = (document.getElementById("dr-code").value || "").trim(); if (!code || !COM.verifyCode) return;
        COM.verifyCode(code).then(function (r) { var m = document.getElementById("dr-msg"); if (m) m.textContent = (r && r.ok) ? ((en ? "Activated: " : "激活成功：余 ") + ((r.data && r.data.credits && r.data.credits.remaining) || 0) + (en ? " credits" : " 点")) : (en ? "Code not found" : "未查询到该凭证"); });
      });
    }
    window.WishOpenCheckout = function (id) {
      drawerCheckoutClicked = false;
      renderBody(id);
      mask.classList.add("is-open"); panel.classList.add("is-open");
      if (window.WishAttribution && window.WishAttribution.recordBehavior) {
        window.WishAttribution.recordBehavior("checkout_open", id || lastSkuId, { currency: (window.WishCommerceOS && window.WishCommerceOS.state.currency) || "USD" });
      }
    };
    window.addEventListener("wish-lang-change", function () { if (panel.classList.contains("is-open")) renderBody(lastSkuId); });
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-open-checkout]") : null;
      if (t) { e.preventDefault(); window.WishOpenCheckout(t.getAttribute("data-open-checkout")); }
    });
  }

  function mountCmdK() {
    var mask = document.createElement("div"); mask.className = "cmdk-mask";
    mask.innerHTML = "<div class='cmdk-box'><div class='cmdk-head'>" + ic("search") + "<input id='cmdk-inp' placeholder='跳转 3D 工作台、4K 方案、MCP 沙盒…'/><button type='button' id='cmdk-x' class='icon-btn'>" + ic("x", "ic-sm") + "</button></div><div id='cmdk-list' class='cmdk-list'></div></div>";
    document.body.appendChild(mask);
    var ACTS = [
      { lZh: "核心王牌 · 4D Analytic SSS × 4 模态物理数据", lEn: "Flagships · 4D Analytic SSS & 4-Modality Data", h: "index.html#sec-flagship", i: "gem" },
      { lZh: "QED 实盘 · 比特币加密盲锁预言与量化风控", lEn: "QED Live · Blind-Commit Quant Feed & Risk Shield", h: "agent.html", i: "activity" },
      { lZh: "实测天梯榜 · 物理 AI 守恒榜 & 实时 SSS 帧率榜", lEn: "Public Leaderboards · Physical AI Conservation & SSS FPS", h: "benchmarks.html", i: "gauge" },
      { lZh: "5 分钟上手文档 · 交互导览 & 35% 联盟分销", lEn: "5-Min Quickstart · Interactive Tour & 35% Affiliate", h: "quickstart.html", i: "compass" },
      { lZh: "深度对比矩阵 · 4D SSS vs UE5 SSSS / WASM vs Playwright", lEn: "Compare Matrix · 4D SSS vs SSSS / WASM vs Playwright", h: "compare.html", i: "sliders-horizontal" },
      { lZh: "工程深度博客 · UE5 0KB SSS / 物理AI守恒 / WASM32", lEn: "Engineering Blog · Deep Technical Teardowns", h: "blog.html", i: "code" },
      { lZh: "版本更新日志 · Changelog & 路线图", lEn: "Live Changelog & Engineering Roadmap", h: "changelog.html", i: "clock" },
      { lZh: "商业授权与 GPU 屋顶线算盘", lEn: "Pricing, Instant Studio Checkout & GPU ROI", h: "pricing.html#sec-flagship", i: "credit-card" },
      { lZh: "企业定制 · $2,500+ 4 模态数据 / Hybrid PoC / OEM / 私有化", lEn: "Enterprise · $2,500+ Data / Hybrid PoC / OEM / On-Prem", h: "enterprise.html", i: "building" },
      { lZh: "免费 PBR 体检器 · 能量守恒与半金属漏电检查（0 上传）", lEn: "Free PBR Calibrator · Albedo & Metallic Leak Audit (Zero-Upload)", h: "calibrator.html", i: "gauge" },
      { lZh: "ADA Title II / PDF/UA-1 60秒全自动合规修复（附 veraPDF 证书）", lEn: "ADA Title II / PDF/UA-1 60s Auto-Remediation (+ veraPDF Cert)", h: "pdf-ada.html", i: "file-check" },
      { lZh: "2027 ADA 合规实测榜 · 15 份 .gov/.edu 官方 PDF 体检报告", lEn: "2027 ADA Title II Leaderboard · 15 .gov/.edu PDF Audit", h: "ada-audit-2027.html", i: "gauge" },
      { lZh: "四合一零上传 WASM32 工程工具台（安全/量化/ACES/物理）", lEn: "4-in-1 Zero-Upload WASM32 Workbench (Security/Quant/ACES/Physics)", h: "workbench.html", i: "cpu" },
      { lZh: "3D 物理材质工坊（$19 体验款 · 4K 导出）", lEn: "3D Optical Studio ($19 Entry · 4K PBR+SSS)", h: "studio.html", i: "orbit" },
      { lZh: "DevTools 子品牌 · RatchetGuard MCP & AI 编程护栏", lEn: "DevTools Sub-Brand · RatchetGuard MCP & AI Guardrails", h: "mcp.html", i: "terminal" },
      { lZh: "开源 WASM32 实验室与需求雷达（0 上传免费试）", lEn: "Open-Core WASM32 Labs & Live Demand Radar (MIT)", h: "tools.html", i: "cpu" },
      { lZh: "客户订单与防伪验真门户", lEn: "Customer Order Portal & PML License Verify", h: "portal.html", i: "shield-check" }
    ];
    function render(q) {
      var box = document.getElementById("cmdk-list"); if (!box) return;
      var en = isEn();
      var kw = (q || "").toLowerCase();
      var inpEl = document.getElementById("cmdk-inp");
      if (inpEl) inpEl.placeholder = en ? "Jump to MCP Guardrails, 4D SSS Pricing, 3D Studio…" : "跳转 MCP 护栏、3D 工作台、商业方案…";
      var filtered = ACTS.filter(function (a) { return !kw || (a.lEn + " " + a.lZh).toLowerCase().indexOf(kw) >= 0; });
      box.innerHTML = filtered.map(function (a) {
        return "<button type='button' class='cmdk-item' data-ck-href='" + a.h + "'><span style='display:flex;align-items:center;gap:10px'>" + ic(a.i) + "<span>" + (en ? a.lEn : a.lZh) + "</span></span>" + ic("arrow-right", "ic-sm") + "</button>";
      }).join("");
      box.querySelectorAll("[data-ck-href]").forEach(function (b) { b.addEventListener("click", function () { location.href = b.getAttribute("data-ck-href"); }); });
    }
    function toggle() { if (mask.classList.toggle("is-open")) { render(""); var inp = document.getElementById("cmdk-inp"); if (inp) { inp.value = ""; inp.focus(); } } }
    mask.addEventListener("click", function (e) { if (e.target === mask) mask.classList.remove("is-open"); });
    var xb = document.getElementById("cmdk-x"); if (xb) xb.addEventListener("click", function () { mask.classList.remove("is-open"); });
    var inp = document.getElementById("cmdk-inp"); if (inp) inp.addEventListener("input", function () { render(inp.value); });
    document.addEventListener("keydown", function (e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); toggle(); } else if (e.key === "Escape") mask.classList.remove("is-open"); });
    window.WishToggleCmdK = toggle;
  }

  function probeFooterHealth(badgeEl) {
    if (!badgeEl) return;
    var com = window.WishCommerceOS;
    var apiBase = (com && com.API_BASE) || "https://api.physmatlab.com";
    badgeEl.className = "pill pill-muted";
    badgeEl.innerHTML = "<span class='live-dot is-probing'></span> Probing api.physmatlab.com…";
    var run = (com && typeof com.fetchLiveHealth === "function")
      ? com.fetchLiveHealth(5000)
      : (function () {
          var t0 = performance.now();
          return fetch(apiBase + "/health", { cache: "no-store" })
            .then(function (r) { return r.json().then(function (d) { return { ok: Boolean(r.ok && d && d.ok !== false), status: r.ok ? "online" : "degraded", latency_ms: Math.max(1, Math.round(performance.now() - t0)) }; }); })
            .catch(function () { return { ok: false, status: "offline", latency_ms: Math.max(1, Math.round(performance.now() - t0)) }; });
        })();
    run.then(function (res) {
      if (res && res.ok && res.status === "online") {
        badgeEl.className = "pill pill-cyan";
        badgeEl.innerHTML = "<span class='live-dot'></span> API Online · " + res.latency_ms + " ms";
        badgeEl.title = "Verified live GET " + apiBase + "/health (" + res.latency_ms + " ms) — Click to re-probe";
      } else if (res && (res.ok || res.status === "degraded")) {
        badgeEl.className = "pill pill-gold";
        badgeEl.innerHTML = "<span class='live-dot is-degraded'></span> API Degraded · " + res.latency_ms + " ms";
        badgeEl.title = "High latency or degraded response from " + apiBase + "/health — Click to re-probe";
      } else {
        badgeEl.className = "pill pill-danger";
        badgeEl.innerHTML = "<span class='live-dot is-offline'></span> API Offline / Degraded";
        badgeEl.title = "Unable to reach " + apiBase + "/health — Click to retry";
      }
    });
  }

  function mountShell() {
    applyPrefs();
    if (!document.querySelector('link[href*="wish_design_compiled.css"]')) {
      var lk = document.createElement("link");
      lk.rel = "stylesheet";
      lk.href = p("assets/wish_design_compiled.css");
      document.head.appendChild(lk);
    }
    var sp = document.createElement("div");
    sp.innerHTML = SPRITE_HTML.replace("</defs>", EXTRA_SPRITE + "</defs>");
    document.body.insertBefore(sp, document.body.firstChild);
    var pid = document.body.getAttribute("data-page") || "home";
    var nh = document.getElementById("os-nav-slot");
    if (nh) {
      var links = NAV.map(function (it) { return "<a class='nav-link" + (it.id === pid ? " is-active" : "") + "' href='" + p(it.href) + "'>" + bi(it.zh, it.en) + "</a>"; }).join("");
      var prodItems = PRODUCTS_MENU.map(function (it) {
        return "<a class='nav-dd-item' href='" + p(it.href) + "'><span class='nav-dd-title'>" + bi(it.zh, it.en) + "</span><span class='nav-dd-desc'>" + bi(it.dZh, it.dEn) + "</span></a>";
      }).join("");
      var mLinks = NAV.concat(MOBILE_EXTRA_NAV).map(function (it) { return "<a class='" + (it.id === pid ? "is-active" : "") + "' href='" + p(it.href) + "'>" + bi(it.zh, it.en) + "</a>"; }).join("");
      var isIv = document.documentElement.getAttribute("data-theme") === "ivory";
      var ctaPrice = isEn() ? "$199 Studio Pack" : "获取 $199 套件";
      if (window.WishCommerceOS && window.WishCommerceOS.state && window.WishCommerceOS.state.currency === "CNY") {
        ctaPrice = isEn() ? "¥999 Studio Pack" : "获取 ¥999 套件";
      }
      nh.innerHTML =
        "<style>" +
        ".nav-bar{background:transparent!important;border-bottom:none!important;padding:12px 16px 0!important;height:auto!important;backdrop-filter:none!important}" +
        ".nav-inner{max-width:1152px!important;height:56px!important;border:1px solid var(--hairline)!important;border-radius:12px!important;background:var(--nav-glass)!important;backdrop-filter:blur(20px)!important;padding:0 14px!important}" +
        ".nav-brand-mark{display:inline-flex;width:24px;height:24px;align-items:center;justify-content:center;border-radius:6px;border:1px solid var(--hairline-strong);background:var(--bg-deep);color:var(--ink)}" +
        ".nav-dd-wrap{position:relative;display:inline-flex;align-items:center}" +
        ".nav-dd-panel{display:none;position:absolute;top:calc(100% + 12px);left:0;width:460px;max-width:calc(100vw - 32px);padding:8px;border-radius:16px;border:1px solid var(--hairline-strong);background:var(--surface);box-shadow:0 24px 64px rgba(0,0,0,.55);grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;z-index:80}" +
        ".nav-dd-wrap.is-open .nav-dd-panel{display:grid}" +
        ".nav-dd-item{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:10px;text-decoration:none;transition:background 140ms ease}" +
        ".nav-dd-item:hover{background:var(--surface-2)}" +
        ".nav-dd-title{font-size:13px;font-weight:560;color:var(--ink)}" +
        ".nav-dd-desc{font-size:11.5px;line-height:1.35;color:var(--muted)}" +
        "</style>" +
        "<header class='nav-bar'><div class='nav-inner'>" +
        "<a class='nav-brand' href='" + p("index.html") + "'>" + BRAND_SVG + "<span>PhysMat Lab</span></a>" +
        "<nav class='nav-links' aria-label='Primary Navigation'>" + links +
        "<div class='nav-dd-wrap' id='os-prod-dd'><button type='button' class='nav-link' id='os-prod-btn' aria-expanded='false' style='background:transparent;border:none;cursor:pointer'>" + bi("产品矩阵 ▾", "Products ▾") + "</button><div class='nav-dd-panel' role='menu'>" + prodItems + "</div></div>" +
        "</nav>" +
        "<div class='nav-actions'>" +
        "<button type='button' id='os-cmdk-btn' class='cmdk-trigger hide-xs' title='Command Palette (Ctrl+K)' aria-label='Open Command Palette'><span>" + bi("搜索", "Search") + "</span><span class='cmdk-kbd'>⌘K</span></button>" +
        "<button type='button' id='os-theme-btn' class='icon-btn' title='明暗主题' aria-label='Toggle Theme'>" + ic(isIv ? "moon" : "sun", "ic-sm") + "</button>" +
        "<button type='button' id='os-lang-btn' class='icon-btn hide-xs' title='Switch EN / 中文' aria-label='Switch Language'><span id='os-lang-lbl' style='font-family:var(--font-mono);font-size:11px;font-weight:600'>" + (isEn() ? "中文" : "EN") + "</span></button>" +
        "<a class='btn btn-primary btn-sm' id='os-nav-cta' href='" + p("pricing.html#sec-flagship") + "' style='white-space:nowrap'>" + ctaPrice + "</a>" +
        "<button type='button' id='os-mob-btn' class='icon-btn nav-mobile-btn' aria-label='Menu'>" + ic("menu", "ic-sm") + "</button>" +
        "</div></div></header>" +
        "<nav id='os-mob-panel' class='nav-mobile-panel' aria-label='Mobile Navigation'>" + mLinks +
        "<div style='display:flex;gap:8px;padding-top:10px;margin-top:6px;border-top:1px solid var(--hairline)'>" +
        "<button type='button' id='os-mob-lang-btn' class='btn btn-secondary btn-sm' style='flex:1'>" + ic("globe", "ic-sm") + "<span>" + bi("切换 English", "切换中文") + "</span></button>" +
        "<button type='button' id='os-mob-cmdk-btn' class='btn btn-secondary btn-sm' style='flex:1'>" + ic("search", "ic-sm") + "<span>" + bi("搜索 ⌘K", "Search ⌘K") + "</span></button>" +
        "</div></nav>";
      var pdd = document.getElementById("os-prod-dd"), pbtn = document.getElementById("os-prod-btn");
      if (pdd && pbtn) {
        pbtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          var open = pdd.classList.toggle("is-open");
          pbtn.setAttribute("aria-expanded", open ? "true" : "false");
        });
        document.addEventListener("click", function (ev) {
          if (!pdd.contains(ev.target)) { pdd.classList.remove("is-open"); pbtn.setAttribute("aria-expanded", "false"); }
        });
      }
      var tb = document.getElementById("os-theme-btn");
      if (tb) tb.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "ivory" ? "obsidian" : "ivory";
        document.documentElement.setAttribute("data-theme", next); localStorage.setItem("wish_theme_vnext", next);
        tb.innerHTML = ic(next === "ivory" ? "moon" : "sun", "ic-sm");
        if (window.WishPhysicsOS) window.WishPhysicsOS.refreshTheme();
      });
      function toggleLang() {
        var n = document.documentElement.getAttribute("data-lang") === "zh" ? "en" : "zh";
        document.documentElement.setAttribute("data-lang", n);
        document.documentElement.setAttribute("lang", n === "zh" ? "zh-CN" : "en");
        localStorage.setItem("wish_lang_vnext", n);
        var lbl = document.getElementById("os-lang-lbl"); if (lbl) lbl.textContent = n === "zh" ? "EN" : "中文";
        var ncta = document.getElementById("os-nav-cta");
        if (ncta) ncta.textContent = n === "zh" ? "获取 ¥999 套件" : "$199 Studio Pack";
        if (window.WishCommerceOS && !localStorage.getItem("wish_currency_manual")) {
          window.WishCommerceOS.setCurrency(n === "zh" ? "CNY" : "USD");
        }
        syncLangInputs();
        window.dispatchEvent(new CustomEvent("wish-lang-change", { detail: { lang: n } }));
      }
      var lb = document.getElementById("os-lang-btn");
      if (lb) lb.addEventListener("click", toggleLang);
      var mlb = document.getElementById("os-mob-lang-btn");
      if (mlb) mlb.addEventListener("click", toggleLang);
      var kb = document.getElementById("os-cmdk-btn");
      if (kb) kb.addEventListener("click", function () { if (window.WishToggleCmdK) window.WishToggleCmdK(); });
      var mkb = document.getElementById("os-mob-cmdk-btn");
      var mb = document.getElementById("os-mob-btn"), mp = document.getElementById("os-mob-panel");
      if (mkb) mkb.addEventListener("click", function () { if (mp) mp.classList.remove("is-open"); if (window.WishToggleCmdK) window.WishToggleCmdK(); });
      if (mb && mp) mb.addEventListener("click", function () { mp.classList.toggle("is-open"); });
    }
    var ft = document.getElementById("os-footer-slot");
    if (ft) {
      ft.innerHTML =
        "<footer class='site-footer'><div class='container'><div class='footer-grid'>" +
        "<div><div class='nav-brand'>" + BRAND_SVG + "<span>PhysMat Lab</span></div>" +
        "<p style='margin:12px 0 14px;font-size:.84rem;color:var(--muted);max-width:300px'>" + bi("0 KB 查表 4D Analytic SSS 5 引擎商业套件 × 物理守恒 4 模态传感器数据 × ExactSynth 离线 EDA。支持 Creem USD、爱发电 CNY 与 Base USDC 0 秒交付。", "0 KB LUT 5-Engine 4D Analytic SSS Studio Pack × Conservation-Exact 4-Modality Physical AI Data × ExactSynth Air-Gapped EDA. Instant Creem, Afdian & Base USDC fulfillment.") + "</p>" +
        "<div style='display:flex;gap:8px;flex-wrap:wrap;align-items:center'><button type='button' id='os-footer-health' class='pill pill-muted' style='background:transparent;cursor:pointer'><span class='live-dot is-probing'></span> Probing api.physmatlab.com…</button><a class='pill pill-cyan' href='" + p("changelog.html") + "'>v6.6.0 Live</a></div></div>" +
        "<div class='footer-col'><h4>" + bi("核心产品与工具", "Flagships & Tools") + "</h4>" +
        "<a href='" + p("index.html#sec-flagship") + "'>" + bi("4D Analytic SSS 商业套件 ($199)", "4D Analytic SSS Studio Pack ($199)") + "</a>" +
        "<a href='" + p("exactsynth.html") + "'>" + bi("ExactSynth 离线芯片 EDA (-55% 漏电)", "ExactSynth Air-Gapped Silicon EDA") + "</a>" +
        "<a href='" + p("enterprise.html") + "'>" + bi("企业定制 · 4 模态数据 / OEM / 私有化", "Enterprise · 4-Modality / OEM / On-Prem") + "</a>" +
        "<a href='" + p("calibrator.html") + "'>" + bi("免费 PBR 物理体检器 (0 上传)", "Free PBR Calibrator (Zero-Upload)") + "</a>" +
        "<a href='" + p("pdf-ada.html") + "'>" + bi("ADA PDF/UA-1 60秒自动合规修复", "ADA PDF/UA-1 60s Auto-Remediation") + "</a>" +
        "<a href='" + p("ada-audit-2027.html") + "'>" + bi("2027 ADA 合规实测榜 (15份 .gov/.edu)", "2027 ADA Audit Leaderboard (15 .gov/.edu)") + "</a>" +
        "<a href='" + p("workbench.html") + "'>" + bi("四合一 WASM32 工程工具台", "4-in-1 WASM32 Workbench") + "</a>" +
        "<a href='" + p("studio.html") + "'>" + bi("3D 光学工坊 ($19 体验 / 4K 直出)", "3D Optical Studio ($19 Entry / 4K)") + "</a>" +
        "<a href='" + p("pricing.html") + "'>" + bi("商业方案与 GPU 屋顶线算盘", "Pricing & GPU Roofline ROI") + "</a></div>" +
        "<div class='footer-col'><h4>" + bi("实证、文档与专栏", "Proof, Docs & Journal") + "</h4>" +
        "<a href='" + p("benchmarks.html") + "'>" + bi("公开天梯榜 · 物理守恒 & SSS 帧率", "Public Leaderboards (Physics & SSS)") + "</a>" +
        "<a href='" + p("compare.html") + "'>" + bi("深度对比矩阵 (vs UE5 SSSS / Playwright)", "Compare Matrix (vs SSSS / Playwright)") + "</a>" +
        "<a href='" + p("blog.html") + "'>" + bi("工程深度专栏 (5 篇实测长文)", "Engineering Journal (Deep Dives)") + "</a>" +
        "<a href='" + p("solutions/index.html") + "'>" + bi("20 篇跨引擎工程方案矩阵", "20 Engineering Solutions Guides") + "</a>" +
        "<a href='" + p("quickstart.html") + "'>" + bi("5 分钟上手文档与交互导览", "5-Min Quickstart & Guided Tour") + "</a>" +
        "<a href='" + p("changelog.html") + "'>" + bi("版本更新日志 (Changelog)", "Live Changelog & Roadmap") + "</a>" +
        "<a href='" + p("whitepaper.html") + "'>" + bi("1 页实测决策白皮书 (PDF)", "1-Page Executive Whitepaper") + "</a></div>" +
        "<div class='footer-col'><h4>" + bi("DevTools 子品牌与生态", "DevTools & Ecosystem") + "</h4>" +
        "<a href='" + p("mcp.html") + "'>" + bi("RatchetGuard 17-Tool MCP 护栏", "RatchetGuard 17-Tool MCP Hub") + "</a>" +
        "<a href='" + p("tools.html") + "'>" + bi("12 核开源 WASM32 实验室 (MIT)", "12-Kernel Open-Core WASM32 Labs") + "</a>" +
        "<a href='" + p("agent.html") + "'>" + bi("QED 实时风控与 14 路 x402", "QED Live Shield & 14 x402 Routes") + "</a>" +
        "<a href='" + p("quickstart.html#sec-affiliate") + "'>" + bi("35%–40% 创作者联盟分销计划", "35%–40% Creator Affiliate Program") + "</a>" +
        "<a href='https://github.com/physmat-lab/physmat-4modality-50k-dataset/releases/tag/v1.0.0' target='_blank' rel='noopener noreferrer'>" + bi("50K 四模态免费标定集 (GitHub)", "50K 4-Modality Dataset (Free)") + "</a>" +
        "<a href='https://github.com/physmat-lab' target='_blank' rel='noopener noreferrer'>" + bi("GitHub 开源组织 (18 仓) ↗", "GitHub Org (18 Repos) ↗") + "</a>" +
        "<button type='button' data-open-crm-desk='footer' class='btn btn-secondary btn-sm' style='margin-top:6px;width:fit-content'>" + bi("直连工程师 / 工单与退款台", "Ask Engineer / Ticket Desk") + "</button>" +
        "<a href='mailto:licensing@physmatlab.com'>licensing@physmatlab.com</a></div>" +
        "</div>" +
        "<div class='footer-capture'>" +
        "<div class='fc-copy'><span class='kicker'>" + ic("sparkles", "ic-sm") + "<span>" + bi("免费工程资源包 · 零垃圾邮件", "FREE ENGINEERING KIT · ZERO SPAM") + "</span></span>" +
        "<strong>" + bi("领 UE5.9 4D SSS 基准工程说明 + 50K 物理守恒标定集 + 月度性能榜单", "Get the UE5.9 4D SSS Benchmark Guide + 50K Physical AI Dataset + Monthly Benchmarks") + "</strong></div>" +
        "<form id='os-global-lead-form' class='fc-form'><input id='os-global-lead-email' type='email' required class='field mono' placeholder='engineer@studio.com' data-ph-en='engineer@studio.com — instant link' data-ph-zh='输入邮箱，立即发 50K 标定集与基准包'/><button type='submit' id='os-global-lead-btn' class='btn btn-primary btn-sm'>" + bi("免费领取", "Send Free Kit") + "</button><span id='os-global-lead-msg' class='mono' style='font-size:.72rem;color:var(--cyan)'></span></form>" +
        "</div>" +
        "<div class='trust-legal-bar'>" +
        "<span>© " + new Date().getFullYear() + " PhysMat Lab · " + bi("100% 商用免版税 EULA · 14 天全通道无忧退款 · 零上传隐私保护", "Royalty-Free Commercial EULA · 14-Day Refund (Card / CNY / Base USDC) · Zero-Upload Privacy") + "</span>" +
        "<div class='trust-legal-links'>" +
        "<a href='" + p("portal.html") + "'>" + bi("订单门户", "Order Portal") + "</a>" +
        "<a href='" + p("verify.html") + "'>" + bi("防伪验真", "Verify License") + "</a>" +
        "<a href='" + p("terms.html") + "'>" + bi("服务与退款条款", "Terms &amp; Refund") + "</a>" +
        "<a href='" + p("privacy.html") + "'>" + bi("隐私政策", "Privacy") + "</a>" +
        "<a href='" + p("eula.html") + "'>" + bi("商业授权 EULA", "EULA") + "</a>" +
        "<a href='" + p("status.html") + "'>" + bi("实时状态 SLO", "Live Status") + "</a>" +
        "<a href='" + p("docs.html") + "'>" + bi("OpenAPI 文档", "API Docs") + "</a>" +
        "<a href='" + p("llms.txt") + "'>" + bi("llms.txt", "llms.txt") + "</a>" +
        "</div></div>" +
        "</div></footer>";
      var lf = document.getElementById("os-global-lead-form");
      if (lf) {
        lf.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var em = ((document.getElementById("os-global-lead-email") || {}).value || "").trim();
          var btn = document.getElementById("os-global-lead-btn");
          var msg = document.getElementById("os-global-lead-msg");
          if (!em) return;
          if (btn) btn.disabled = true;
          if (msg) msg.textContent = isEn() ? "Sending…" : "发送中…";
          var apiBase = (window.WishCommerceOS && window.WishCommerceOS.API_BASE) || "https://api.physmatlab.com";
          var attr = (window.WishAttribution && window.WishAttribution.get) ? window.WishAttribution.get() : {};
          fetch(apiBase + "/v1/leads/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: em,
              source: "global_footer_" + pid,
              utm_source: attr.utm_source || "direct",
              utm_campaign: attr.utm_campaign || "engineering_kit"
            })
          }).then(function (r) { return r.json(); }).then(function (d) {
            if (btn) btn.disabled = false;
            if (d && d.ok) {
              if (msg) msg.textContent = isEn() ? "Sent! Check inbox or pull 50K directly on GitHub." : "已发送！请查收邮箱或直接拉取 50K 标定集。";
              if (window.PhysMatToast) window.PhysMatToast(isEn() ? "Engineering Kit dispatched" : "免费工程资源包已触发发送");
            } else {
              if (msg) msg.textContent = isEn() ? "Logged locally — pull 50K directly on GitHub." : "已登记，可直接前往 GitHub 拉取 50K 数据集。";
            }
          }).catch(function () {
            if (btn) btn.disabled = false;
            if (msg) msg.textContent = isEn() ? "Network busy — download 50K directly via GitHub link above." : "边缘网络繁忙，可直接点击上方 GitHub 链接下载 50K。";
          });
        });
      }
      document.addEventListener("click", function (ev) {
        var zb = ev.target && ev.target.closest ? ev.target.closest("[data-zoom-src]") : null;
        if (!zb) return;
        var src = zb.getAttribute("data-zoom-src");
        if (!src) return;
        var lb = document.getElementById("os-lb");
        if (!lb) {
          lb = document.createElement("div"); lb.id = "os-lb"; lb.className = "os-lightbox";
          lb.innerHTML = "<img id='os-lb-img' alt='4K Reference Plate'/>";
          lb.addEventListener("click", function () { lb.classList.remove("is-open"); });
          document.body.appendChild(lb);
        }
        var im = document.getElementById("os-lb-img");
        if (im) im.src = src;
        lb.classList.add("is-open");
      });
      var hb = document.getElementById("os-footer-health");
      if (hb) {
        probeFooterHealth(hb);
        hb.addEventListener("click", function () { probeFooterHealth(hb); });
      }
    }
    mountDrawer();
    mountCrmDesk();
    mountCmdK();
    mountProofReels();
    mountEngineShareFlywheel();
  }

  function mountEngineShareFlywheel() {
    var pid = (document.body && document.body.getAttribute("data-page")) || "";
    var targetPages = {
      index: {
        badge: "FULL-ENGINE COMPARE · SHARE 1X STARTER",
        beforeEn: "Legacy black-box tools: Type 3 desk-rejects, +64MB SSSS RT, 5-day $10/p ADA",
        beforeZh: "传统黑盒：论文 Type 3 桌拒、+64MB 渲染缓冲、5 天 $10/页 PDF 修复",
        afterEn: "PhysMat verified: 99.39/100 18-Venue Paper · 55.9 FPS 0KB SSS · 60s veraPDF · -55% 7nm Leak",
        afterZh: "PhysMat 实测：18 顶刊 99.39 分 · 4K 55.9 FPS 零查表 · 60 秒 veraPDF · 7nm 降漏电 55%",
        shareEn: "Checked PhysMat Lab's zero-upload deterministic tools (Paper Type 3 X-Ray, 3KB PDF/UA, 0KB 4D SSS & 7nm ECO). Free browser proof:",
        shareZh: "推荐一个纯浏览器零上传的硬核确定性工具台（3秒查论文 Type 3 防桌拒、60秒 PDF/UA 合规、0KB 4D 渲染与 7nm 降漏电）：",
        kitName: "PhysMat_4Pillar_Compare_Starter.txt",
        kitBody: "PhysMat Lab — Curated 4-Pillar Engineering Checklist\n1. Top-Venue Paper: pdffonts (0 Type3) + pdfinfo (blind Author empty) + Crameri 8.0 batlow/lipari\n2. ADA PDF/UA-1: ISO 14289-1 StructTreeRoot + Lang + veraPDF 1.30.4 zero-error gate\n3. 4D Optics SSS: IEC 61966 dielectric linear albedo [0.013, 0.85], 0 KB LUT base-pass\n4. Silicon ECO: OpenSTA SPEF+VCD + formal UNSAT equivalence signoff\nUpgrade full kits & 24h slots -> https://physmatlab.com/pricing.html\n",
        proSku: "playbook_usd",
        proZh: "升级完整工具包 (¥99 / $29)",
        proEn: "Upgrade Full Kit ($29 / ¥99)"
      },
      exactsynth: {
        badge: "SILICON ECO · SHARE 1X CHECKLIST",
        beforeEn: "Static leakage bloat & risky reroute timing closure",
        beforeZh: "静态漏电居高不下 & 重布线违背时序风险",
        afterEn: "-55.02% comb. leakage in 4.88ms · 0 DRC · 0.59s SAT UNSAT",
        afterZh: "7nm 组合漏电直降 -55.02% · 4.88ms · 0 DRC · 0.59s UNSAT 等价证明",
        shareEn: "Air-gapped Multi-Vt ECO cut 7nm ASAP7 leakage by 55.02% in 4.88ms with 0 DRC & formal UNSAT proof:",
        shareZh: "离线 Multi-Vt ECO 实测 4.88ms 压降 7nm 漏电 55.02%，0 DRC 且过形式化 UNSAT 证明：",
        kitName: "ExactSynth_Signoff_Checklist.txt",
        kitBody: "ExactSynth Air-Gapped Silicon Signoff Checklist (Curated)\n- OpenSTA SPEF + VCD baseline power & hold slack margin check\n- Zero-reroute Multi-Vt swap constraint (0 DRC delta)\n- Formal SAT UNSAT equivalence gate before tapeout\nLock 24h refundable engineering slot ($199) -> https://physmatlab.com/exactsynth.html\n",
        proSku: "slot_deposit_199_usd",
        proZh: "锁定 24h 可退工程槽 (¥999 / $199)",
        proEn: "Lock 24h Refundable Slot ($199)"
      },
      "pdf-ada": {
        badge: "ADA PDF/UA · SHARE 1X CHECKLIST",
        beforeEn: "5 business days · $10/page manual agency · 1.5 GB browser",
        beforeZh: "人工外包 5 天 / $10 每页 · 1.5 GB 沉重无头浏览器",
        afterEn: "3.4 KB WASM local audit · 60s auto fix · 446->0 veraPDF errors",
        afterZh: "3.4 KB WASM 零上传体检 · 60 秒自动修完 · IRS 446 错归 0（过 veraPDF）",
        shareEn: "Zero-upload 3.4 KB WASM kernel audits ADA Title II / PDF/UA-1 locally in 2s and fixes 446 IRS W-9 errors to 0:",
        shareZh: "3.4 KB 零上传浏览器核 2 秒测 PDF/UA-1 无障碍合规，把 446 处联邦文件错一键归零：",
        kitName: "PDF_UA_2027_Curated_Checklist.txt",
        kitBody: "ADA Title II & ISO 14289-1 (PDF/UA-1) Curated 6-Point Checklist\n1. /MarkInfo << /Marked true >> & /StructTreeRoot present\n2. /Lang (en-US) declared at catalog root\n3. /DisplayDocTitle true & non-empty XMP dc:title\n4. Zero Type 3 bitmap fonts (embed Type 1 / TrueType)\n5. Figure /Alt attributes & Table /TH scope\n6. Final pass on official veraPDF 1.30.4 profile\nFull batch remediation -> https://physmatlab.com/pdf-ada.html\n",
        proSku: "ratchet_starter_9_usd",
        proZh: "解锁 Pro 批量调用 (¥49 / $9)",
        proEn: "Unlock Pro Batch ($9 / ¥49)"
      },
      studio: {
        badge: "0 KB 4D SSS · SHARE 1X PRESET CARD",
        beforeEn: "+64 MB 4K SSSS render target · 1.73ms blur · thin silhouette halo",
        beforeZh: "+64 MB 4K 辅助缓冲 · 1.73ms 模糊延迟 · 耳朵/手指轮廓串色",
        afterEn: "0 KB LUT base pass · 55.9 FPS @ 4K · 9.39x PBRT-v4 parity",
        afterZh: "0 KB 查表基础通道直算 · 4K 55.9 FPS · 9.39x PBRT-v4 收敛效率",
        shareEn: "Zero-LUT 4D subsurface scattering runs at 55.9 FPS @ 4K with 0.00ms blur overhead and 9.39x PBRT-v4 efficiency:",
        shareZh: "0 KB 查表 4D 次表面散射实测 4K 55.9 FPS、0.00ms 模糊耗时，彻底告别轮廓光晕串色：",
        kitName: "PhysMat_4D_SSS_Optical_Starter.txt",
        kitBody: "PhysMat 4D Analytic SSS — Curated Optical Conservation Quick-Card\n- Dielectric linear albedo safe band: [0.013, 0.85] (IEC 61966)\n- Avoid >240 sRGB albedo clipping under Lumen/Path Tracer\n- Base-pass evaluation eliminates +64 MB 4K SSSS RT & silhouette bleed\n$19 20x 4K Export Pack / $199 5-Engine Studio Pack -> https://physmatlab.com/pricing.html\n",
        proSku: "render_pack_usd",
        proZh: "一键购 4K 材质体验包 (¥99 / $19)",
        proEn: "Get 4K Starter Pack ($19 / ¥99)"
      },
      calibrator: {
        badge: "PBR PHYSICS · SHARE 1X ALBEDO CARD",
        beforeEn: "Unchecked >240 sRGB albedo breaks Lumen & multi-bounce GI",
        beforeZh: "贴图反照率 >240 过曝导致 Lumen 泛白与金属漏电",
        afterEn: "Instant browser IEC 61966 audit · 0 bytes uploaded",
        afterZh: "浏览器本地秒检物理反照率 · 敏感资产 0 字节上传",
        shareEn: "Free zero-upload browser PBR albedo & energy conservation checker for UE5 / Unity / Blender artists:",
        shareZh: "分享一个 UE5/Unity/Blender 纯本地零上传 PBR 贴图物理反照率体检器，3 秒查过曝漏电：",
        kitName: "PBR_IEC61966_Albedo_Card.txt",
        kitBody: "IEC 61966 Physically Safe PBR Albedo Reference Card\n- Charcoal / Dark Rubber: sRGB 30-55\n- Skin / Wood / Brick: sRGB 90-195\n- Fresh Snow / White Plaster Max: sRGB 235-242 (never 255)\nUpgrade to 4K 5-Channel PBR+SSS Pack ($19) -> https://physmatlab.com/studio.html\n",
        proSku: "render_pack_usd",
        proZh: "升级 4K 五通道导出包 (¥99 / $19)",
        proEn: "Upgrade 4K Export Pack ($19)"
      },
      workbench: {
        badge: "WASM WORKBENCH · SHARE 1X KIT",
        beforeEn: "Bloated Python/Docker stacks & hallucinated AI tests",
        beforeZh: "沉重后端容器 & AI 编程悄悄削弱断言假测试",
        afterEn: "12 stripped <16 KB WASM32 kernels · <2ms local deterministic proof",
        afterZh: "12 颗 <16 KB 零导入 WASM32 真核 · <2ms 本地确定性验真",
        shareEn: "12 zero-import stripped WASM32 verification kernels running <2ms locally in browser (SQL, Solidity, Physics, PDF/UA):",
        shareZh: "12 颗极简 <16 KB 零导入浏览器 WASM 真核（SQL/Solidity/物理/PDF），零上传秒跑：",
        kitName: "WASM32_Deterministic_Starter.txt",
        kitBody: "PhysMat Lab — Curated Deterministic Verification Starter\n- Zero-import WASM32 kernels (<16 KB) run locally with 0 data upload\n- AST ratchet blocks silent assertion weakening in AI coding agents\nUnlock 200 Pro MCP Batch Calls ($9 / ¥49) -> https://physmatlab.com/mcp.html\n",
        proSku: "ratchet_starter_9_usd",
        proZh: "购 200 次 Pro 体验包 (¥49 / $9)",
        proEn: "Get 200 Pro Calls ($9 / ¥49)"
      },
      benchmarks: {
        badge: "VERIFIED BENCHMARKS · SHARE 1X",
        beforeEn: "Unverified marketing claims with zero third-party logs",
        beforeZh: "行业满屏无第三方复现日志的虚标宣传",
        afterEn: "100% OpenSTA / Kepler-Formal / veraPDF / PBRT-v4 / pdffonts audited",
        afterZh: "全部数据由 OpenSTA / Kepler-Formal / veraPDF / PBRT-v4 / pdffonts 实测复现",
        shareEn: "Real third-party verified benchmarks across 7nm ECO (-55% leak), 0KB 4D SSS (55.9 FPS @ 4K) & Zero-Eye 18-venue papers:",
        shareZh: "一份全由第三方工具验收的硬核实测榜：7nm 降漏电 55%、4K 55.9 FPS 渲染、18 顶刊防桌拒电路：",
        kitName: "PhysMat_Verified_Benchmarks_Summary.txt",
        kitBody: "PhysMat Lab — Verified Cross-Domain Benchmark Summary\n- Zero-Eye Paper Circuit: 18 venues, 0 Type 3, 0 chktex, Nature 99.39/100\n- ExactSynth 7nm ECO: -55.02% comb leakage, 4.88ms, 0 DRC, UNSAT\n- 4D Analytic SSS: 0 KB LUT, 55.9 FPS @ 4K, 9.39x PBRT-v4\n- PDF/UA-1 Kernel: 3.4 KB WASM, 446->0 IRS W-9 errors, 106/106 veraPDF\nExplore full packs -> https://physmatlab.com/pricing.html\n",
        proSku: "playbook_usd",
        proZh: "解锁完整离线工程包 (¥99 / $29)",
        proEn: "Get Offline Pro Bundle ($29)"
      },
      compare: {
        badge: "HEAD-TO-HEAD · SHARE 1X STARTER",
        beforeEn: "Slow manual cycles & opaque recurring SaaS lock-in",
        beforeZh: "漫长人工周期 & 高昂按年订阅绑定",
        afterEn: "Deterministic local proof first · transparent one-time or refundable slot",
        afterZh: "先零上传浏览器实跑验真 · 透明低门槛一次性买断或可退锁槽",
        shareEn: "Side-by-side verified comparison of deterministic WASM/C kernels vs legacy cloud pipelines:",
        shareZh: "确定性本地内核 vs 传统高价外包/重型容器的逐项实测对比：",
        kitName: "PhysMat_Comparison_QuickCard.txt",
        kitBody: "PhysMat Lab — Head-to-Head Comparison Quick-Card\n- Paper Desk-Reject: 3s local audit vs manual trial-and-error\n- PDF/UA-1: 60s auto vs 5-day $10/p agency\n- 4D SSS: 0 KB LUT vs +64 MB SSSS RT\nInstant checkout -> https://physmatlab.com/pricing.html\n",
        proSku: "playbook_usd",
        proZh: "一键解锁完整工程包 (¥99 / $29)",
        proEn: "Unlock Full Kit ($29 / ¥99)"
      }
    };
    var cfg = targetPages[pid];
    if (!cfg || document.getElementById("os-share-flywheel")) return;
    var fSlot = document.getElementById("os-footer-slot");
    if (!fSlot || !fSlot.parentNode) return;
    var sec = document.createElement("section");
    sec.id = "os-share-flywheel";
    sec.className = "container";
    sec.style.marginTop = "16px";
    sec.style.marginBottom = "6px";
    sec.innerHTML =
      "<div style='border:1px solid var(--hairline);border-radius:12px;padding:12px 16px;background:var(--surface);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap'>" +
      "<div style='display:flex;flex-direction:column;gap:4px;min-width:240px;flex:1'>" +
      "<div class='mono' style='font-size:.68rem;color:var(--gold-hi)'>" + cfg.badge + "</div>" +
      "<div style='font-size:.82rem;color:var(--ink-2)'><span style='color:#f87171;text-decoration:line-through;opacity:.8'>" + bi(cfg.beforeZh, cfg.beforeEn) + "</span> → <strong style='color:var(--cyan)'>" + bi(cfg.afterZh, cfg.afterEn) + "</strong></div>" +
      "</div>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;align-items:center'>" +
      "<button type='button' id='os-fw-share-btn' class='btn btn-secondary btn-sm'>" + ic("copy", "ic-sm") + "<span>" + bi("转发 1 次领精选速查卡", "Share 1x -> Starter Card") + "</span></button>" +
      "<button type='button' id='os-fw-dl-btn' class='btn btn-primary btn-sm' style='display:none'>" + ic("download", "ic-sm") + "<span>" + bi("下载已解锁速查卡", "Download Unlocked Card") + "</span></button>" +
      "<button type='button' class='btn btn-primary btn-sm' data-open-checkout='" + cfg.proSku + "'>" + ic("credit-card", "ic-sm") + "<span>" + bi(cfg.proZh, cfg.proEn) + "</span></button>" +
      "</div></div>";
    fSlot.parentNode.insertBefore(sec, fSlot);
    var sb = document.getElementById("os-fw-share-btn");
    var db = document.getElementById("os-fw-dl-btn");
    var storeKey = "physmat_fw_unlock_" + pid;
    function revealDl() { if (db) db.style.display = "inline-flex"; }
    try { if (localStorage.getItem(storeKey) === "1") revealDl(); } catch (_) {}
    if (sb) sb.addEventListener("click", function () {
      var shareText = (isEn() ? cfg.shareEn : cfg.shareZh) + " " + location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(shareText);
      try { localStorage.setItem(storeKey, "1"); } catch (_) {}
      revealDl();
      if (window.PhysMatToast) window.PhysMatToast(isEn() ? "Share copy ready — Starter Kit unlocked!" : "推荐文案已复制，精选速查包已解锁！");
    });
    if (db) db.addEventListener("click", function () {
      var blob = new Blob([cfg.kitBody], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = cfg.kitName;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    });
  }

  function mountCrmDesk() {
    if (document.getElementById("os-crm-mask")) return;
    var mask = document.createElement("div");
    mask.id = "os-crm-mask";
    mask.className = "cmdk-mask";
    mask.innerHTML =
      "<div class='cmdk-box' style='max-width:540px;padding:20px'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px'>" +
      "<div><div class='mono' style='font-size:.7rem;color:var(--cyan)'>DIRECT ENGINEER DESK · &lt;15 MIN ALERT · ZERO MAILTO</div>" +
      "<strong style='font-size:1.05rem'>" + bi("直连工程师 / 技术支持与退款工单台", "Ask Engineer · Support & Refund Desk") + "</strong></div>" +
      "<button type='button' id='os-crm-close' class='icon-btn'>" + ic("x", "ic-sm") + "</button></div>" +
      "<form id='os-crm-form' style='display:flex;flex-direction:column;gap:10px'>" +
      "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
      "<input id='os-crm-handle' class='field' required placeholder='Name / GitHub / Studio' data-ph-en='Name / GitHub / Studio' data-ph-zh='称呼 / 工作室 / GitHub'/>" +
      "<input id='os-crm-email' class='field mono' type='email' required placeholder='work@studio.com' data-ph-en='work@studio.com' data-ph-zh='联系邮箱（用于回复）'/>" +
      "</div>" +
      "<select id='os-crm-topic' class='field'>" +
      "<option value='ue5_sss_integration'>4D Analytic SSS (UE5 / Unity / Blender / Fab)</option>" +
      "<option value='physical_ai_poc'>4-Modality Physical AI Data / 72h Hybrid PoC</option>" +
      "<option value='devtools_mcp_qed'>DevTools MCP / QED Quant API / Shield</option>" +
      "<option value='order_refund_support'>Order Retrieval / 14-Day Refund / Invoice</option>" +
      "<option value='creator_affiliate'>35%–40% Creator Affiliate / Sponsorship</option>" +
      "</select>" +
      "<textarea id='os-crm-msg' class='field' rows='4' required placeholder='Describe your engine, dataset, order ID (PML-...), or question…' data-ph-en='Describe your engine, dataset, order ID (PML-...), or question…' data-ph-zh='请填写你的引擎版本、订单号 (PML-...)、数据集需求或技术问题…'></textarea>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap'>" +
      "<span id='os-crm-status' class='mono' style='font-size:.73rem;color:var(--muted)'>Routed directly to D1 CRM + Engineer Alert</span>" +
      "<button type='submit' id='os-crm-submit' class='btn btn-primary btn-sm'>" + bi("提交直达工程师", "Send to Engineer") + "</button>" +
      "</div></form></div>";
    document.body.appendChild(mask);

    function openCrm(topicVal) {
      mask.classList.add("is-open");
      if (topicVal) {
        var sel = document.getElementById("os-crm-topic");
        if (sel && Array.from(sel.options).some(function (o) { return o.value === topicVal; })) sel.value = topicVal;
      }
      var inp = document.getElementById("os-crm-handle");
      if (inp) inp.focus();
    }
    window.WishOpenCrmDesk = openCrm;
    mask.addEventListener("click", function (e) { if (e.target === mask) mask.classList.remove("is-open"); });
    var cb = document.getElementById("os-crm-close");
    if (cb) cb.addEventListener("click", function () { mask.classList.remove("is-open"); });
    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-open-crm-desk]") : null;
      if (btn) { e.preventDefault(); openCrm(btn.getAttribute("data-crm-topic") || ""); }
    });
    var fm = document.getElementById("os-crm-form");
    if (fm) {
      fm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var sub = document.getElementById("os-crm-submit");
        var st = document.getElementById("os-crm-status");
        var handle = ((document.getElementById("os-crm-handle") || {}).value || "").trim();
        var email = ((document.getElementById("os-crm-email") || {}).value || "").trim();
        var topic = ((document.getElementById("os-crm-topic") || {}).value || "general").trim();
        var msg = ((document.getElementById("os-crm-msg") || {}).value || "").trim();
        if (!handle || !msg) return;
        if (sub) sub.disabled = true;
        if (st) st.textContent = isEn() ? "Dispatching to D1 CRM…" : "正在提交至云端 CRM 并提醒工程师…";
        var apiBase = (window.WishCommerceOS && window.WishCommerceOS.API_BASE) || "https://api.physmatlab.com";
        var attr = (window.WishAttribution && window.WishAttribution.get) ? window.WishAttribution.get() : {};
        fetch(apiBase + "/v1/crm/inbox", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: "web_desk_" + (document.body.getAttribute("data-page") || "site"),
            author_handle: handle,
            contact_email: email,
            message_text: "[" + topic + "] " + msg,
            source_url: location.href,
            utm_campaign: attr.utm_campaign || topic
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          if (sub) sub.disabled = false;
          if (d && d.ok) {
            if (st) st.textContent = (isEn() ? "Logged #" : "已建单 #") + (d.item_id || "CRM") + (isEn() ? " · Engineer alerted." : " · 已推送工程师提醒。");
            if (window.PhysMatToast) window.PhysMatToast(isEn() ? "Ticket dispatched to engineer" : "工单已直达工程师");
            fm.reset();
          } else {
            if (st) st.textContent = isEn() ? "Fallback: email licensing@physmatlab.com" : "请发送至 licensing@physmatlab.com";
          }
        }).catch(function () {
          if (sub) sub.disabled = false;
          if (st) st.textContent = isEn() ? "Edge busy — email licensing@physmatlab.com" : "网络繁忙，可直邮 licensing@physmatlab.com";
        });
      });
    }
  }

  function mountProofReels() {
    var stages = document.querySelectorAll("[data-proof-reel]");
    if (!stages.length) return;
    function zoomPlate(src) {
      if (!src) return;
      var lb = document.getElementById("os-lb");
      if (!lb) {
        lb = document.createElement("div");
        lb.id = "os-lb";
        lb.className = "os-lightbox";
        lb.innerHTML = "<img id='os-lb-img' alt='4K Proof Plate'/>";
        lb.addEventListener("click", function () {
          lb.classList.remove("is-open");
        });
        document.body.appendChild(lb);
      }
      var im = document.getElementById("os-lb-img");
      if (im) im.src = src;
      lb.classList.add("is-open");
    }
    stages.forEach(function (stage) {
      var vid = stage.querySelector("video");
      var fb = stage.querySelector(".proof-reel-fallback");
      var fbImg = fb ? fb.querySelector("img") : null;
      var badge = stage.querySelector("[data-reel-mode-badge]");
      var card = stage.closest ? stage.closest(".proof-reel-card") : stage.parentElement;
      var tabs = card ? card.querySelectorAll("[data-reel-tab]") : [];
      var videoBroken = false;
      function markTab(modeVal) {
        tabs.forEach(function (t) {
          t.classList.toggle("is-on", t.getAttribute("data-reel-tab") === modeVal);
        });
      }
      function showFallback(plateSrc, tabKey) {
        if (fbImg && plateSrc) fbImg.src = plateSrc;
        if (vid) vid.style.display = "none";
        if (fb) fb.hidden = false;
        if (badge) {
          badge.textContent = videoBroken
            ? "4K STATIC PROOF · MP4 STANDBY"
            : "4K STATIC COMPARISON · CLICK TO ZOOM";
        }
        if (tabKey) markTab(tabKey);
      }
      function showVideo() {
        if (videoBroken) {
          showFallback(null, stage.getAttribute("data-default-plate-tab") || "plate-ue5");
          if (window.WishPhysicsOS && window.WishPhysicsOS.pushToast) {
            window.WishPhysicsOS.pushToast("15s MP4 就绪后自动切入视频，当前展示 4K 高清对照板");
          }
          return;
        }
        if (vid) vid.style.display = "block";
        if (fb) fb.hidden = true;
        if (badge) badge.textContent = "15S 4K REAL-TIME PROOF REEL";
        markTab("video");
        if (vid && vid.play) {
          try {
            var p = vid.play();
            if (p && p.catch) p.catch(function () {});
          } catch (_) {}
        }
      }
      function onVideoFail() {
        videoBroken = true;
        showFallback(null, stage.getAttribute("data-default-plate-tab") || "plate-ue5");
      }
      if (vid) {
        vid.addEventListener("error", onVideoFail);
        vid.querySelectorAll("source").forEach(function (s) {
          s.addEventListener("error", onVideoFail);
        });
        vid.addEventListener("loadeddata", function () {
          videoBroken = false;
          showVideo();
        });
        vid.addEventListener("canplay", function () {
          videoBroken = false;
          if (fb && !fb.hidden) showVideo();
        });
        if (vid.error || vid.networkState === 3) {
          onVideoFail();
        } else if (vid.readyState >= 2) {
          showVideo();
        } else {
          setTimeout(function () {
            if (vid.readyState === 0 && (vid.error || vid.networkState === 3)) {
              onVideoFail();
            }
          }, 1600);
        }
      }
      if (fbImg) {
        fbImg.addEventListener("click", function () {
          zoomPlate(fbImg.src);
        });
      }
      tabs.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-reel-tab");
          if (key === "video") {
            showVideo();
          } else {
            showFallback(btn.getAttribute("data-reel-plate"), key);
          }
        });
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountShell);
  } else {
    mountShell();
  }
})();
