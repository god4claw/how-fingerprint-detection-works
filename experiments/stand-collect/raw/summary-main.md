# Сводка стендов

- **good**: Chrome/158.0.8127.108; без подмены; ua=native; mobile=false; runs=3
- **headless**: Chrome/158.0.8127.108; без подмены; ua=native; mobile=false; runs=2
- **spoofed**: Chrome/158.0.8127.108; spoof=spoof.js; ua=windows; mobile=false; runs=2

| Параметр | good | headless | spoofed |
|---|---|---|---|
| **UA** | Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 | Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/158.0.0.0 Safari/537.36 | Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 |
| **UA-CH brands** | [{"brand":"Chromium","version":"158"},{"brand":"Not.A/Brand","version":"24"},{"brand":"Google Chrom… | [{"brand":"Chromium","version":"158"},{"brand":"Not.A/Brand","version":"24"},{"brand":"Google Chrom… | [{"brand":"Google Chrome","version":"158"},{"brand":"Chromium","version":"158"},{"brand":"Not_A Bra… |
| **UA-CH platform / version** | Windows / 10.0.0 | Windows / 10.0.0 | Windows / 10.0.0 |
| **UA-CH arch / bitness / wow64** | x86 / 64 / false | x86 / 64 / false | x86 / 64 / false |
| **JS platform** | Win32 | Win32 | Win32 |
| **hardwareConcurrency / deviceMemory** | 16 / 16 | 16 / 16 | 16 / 16 |
| **languages** | ["en-US","en"] | ["en-US","en"] | ["en-US","en"] |
| **screen** | 1536×864 (avail 1536×824) | 800×600 (avail 800×600) | 1920×1080 (avail 1920×1040) |
| **inner / outer / dpr** | 1266×788 / 1280×882 / 1.25 | 1262×928 / 1280×1024 / 1 | 1262×928 / 1280×1024 / 1 |
| **color-gamut / dynamic-range** | ["srgb"] / ["standard"] | ["srgb"] / ["standard"] | ["srgb"] / ["standard"] |
| **canvas text hash** | ddcd158a99352ee5 | ddcd158a99352ee5 | 37ede432b89cc6f8 |
| **canvas geometry hash** | 499beaa8e5740c39 | 499beaa8e5740c39 | bd0b340ac411aefb |
| **canvas emoji hash** | a673d6193da9d7ad | a673d6193da9d7ad | 353a723737f46d30 |
| **canvas measureText Arial 14** | [125.9521484375,10,0] | [125.9521484375,10,0] | [125.9521484375,10,0] |
| **WebGL vendor** | Google Inc. (AMD) | Google Inc. (AMD) | Google Inc. (NVIDIA) |
| **WebGL renderer** | ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001636) Direct3D11 vs_5_0 ps_5_0, D3D11) | ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001636) Direct3D11 vs_5_0 ps_5_0, D3D11) | ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11) |
| **WebGL version / GLSL** | WebGL 1.0 (OpenGL ES 2.0 Chro… / WebGL GLSL ES 1.0 (OpenGL ES … | WebGL 1.0 (OpenGL ES 2.0 Chro… / WebGL GLSL ES 1.0 (OpenGL ES … | WebGL 1.0 (OpenGL ES 2.0 Chro… / WebGL GLSL ES 1.0 (OpenGL ES … |
| **WebGL MAX_TEXTURE_SIZE / MAX_VIEWPORT_DIMS** | 16384 / {"0":32767,"1":3276… | 16384 / {"0":32767,"1":3276… | 16384 / {"0":32767,"1":3276… |
| **WebGL extensions: count / hash** | 35 / 1204b29a537ecf07 | 35 / 1204b29a537ecf07 | 35 / 1204b29a537ecf07 |
| **WebGL2 MAX_3D_TEXTURE_SIZE / MAX_SAMPLES** | 2048 / 8 | 2048 / 8 | 2048 / 8 |
| **WebGPU adapter info** | {"vendor":"amd","architecture":"gcn-5","device":"","description":"","subgroupMinSize":64,"subgroupMaxSize":64} | {"vendor":"amd","architecture":"gcn-5","device":"","description":"","subgroupMinSize":64,"subgroupMaxSize":64} | {"vendor":"amd","architecture":"gcn-5","device":"","description":"","subgroupMinSize":64,"subgroupMaxSize":64} |
| **WebGPU features / limits.maxTexture2D** | 19 / 16384 | 19 / 16384 | 19 / 16384 |
| **audio offline hash / sampleRate** | 72aa2ce892470cdd / 44100 | 72aa2ce892470cdd / 44100 | 72aa2ce892470cdd / 44100 |
| **AudioContext maxChannelCount / baseLatency** | 2 / 0.0106666… | 2 / 0.0106666… | 2 / 0.0106666… |
| **fonts detected (count)** | 49 | 49 | 49 |
| **fonts hash** | 52d48c978eb5120f | 52d48c978eb5120f | 52d48c978eb5120f |
| **Intl timezone / locale** | America/New_York / en-US | America/New_York / en-US | America/New_York / en-US |
| **speechSynthesis voices (count)** | 24 | 24 | 24 |
| **mediaDevices (count / labeled)** | 3 / 0 | 3 / 0 | 3 / 0 |
| **permissions.geolocation** | prompt | prompt | prompt |
| **webdriver** | false | false | false |
| **toDataURL native?** | true | true | false |
| **userAgent getter native?** | true | true | false |
| **platform getter native?** | true | true | false |
| **screen.width getter native?** | true | true | false |
| **WebGL getParameter native?** | true | true | false |
| **window.chrome keys** | ["loadTimes","csi","app"] | ["loadTimes","csi","app"] | ["loadTimes","csi","app","runtime"] |
