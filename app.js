// Pascube Benchmark Dashboard Logic

const SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/1nlMgeW0ZFmtwwT3hty8JAFT3sM0SNhMpc24mH3In9zI/export?format=csv";

// ─── Supabase (Blog + Comments) ───
const SUPABASE_URL = 'https://abyocgxsepgbofevxgme.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFieW9jZ3hzZXBnYm9mZXZ4Z21lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0MDM0MzMsImV4cCI6MjA5ODk3OTQzM30.tdlETv_h7BaFcEjDOXhxlOGzTVYl7uvFpxG43mMCPyk';
const supa = window.supabase && window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let blogSession = null;

// ─── Analytics Tracking ───

function trackPage(page) {
    if (!supa) return;
    supa.from('pageviews').insert({ page, referrer: document.referrer || null, user_agent: navigator.userAgent || null }).then(() => {});
}

function trackPostView(postId) {
    if (!supa) return;
    supa.rpc('increment_post_views', { post_id: postId }).then(() => {}).catch(() => {});
}

// Fallback CSV Data to ensure the dashboard works even offline or in case of CORS/network issues
const FALLBACK_CSV = `Origem / Usuário,CPU,RAM,GPU,VRAM,Driver,Kernel,Operating System,Main Score,CPU Single,CPU Multi,GPU Score,Date/Time,client-id,architecture,package,,product name,CPU Max Freq (MHz),GPU Max Freq (MHz),CPU Max Freq (MHz),GPU Max Freq (MHz)
Anonymous,Ryzen 7 9800X3D,31GB,RTX 4090,24GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (daniel@Cafetera)  dom 31 may 2026 19:42:58 CEST,7.0.10-2-cachyos-custom,CachyOS,5174,2780,3655,7306,16/06/2026 13:11:07,2648f98e2306731777b45289ec0a46e6d5466beb43cecb72104b6ea3449aa10a,,,,,,,,,,,,,,5700,2520
Anonymous,Ryzen 7 9800X3D,30GB,RTX 4090,24GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  595.80  Release Build  (dvs-builder@U22-I3-AF05-29-2)  Thu May 21 19:21:58 UTC 2026,7.0.12-201.fc44.x86_64,Fedora Linux 44 (KDE Plasma Desktop Edition),4975,2615,4019,6913,,,,,,,,,,,,,,,,5700,2520
Anonymous,Ryzen 9 7950X3D 16-Core,63GB,RX 7900 XTX,24GB,Mesa 26.1.99,7.0.12-1-cachyos,CachyOS,4938,3481,10783,4205,14/06/2026 14:22:49,,,,,,,,,,,,,,,5900,2500
Anonymous,Ryzen 9 9950X3D,96 GB,RX 9070 XT,,,,Arch Linux,4932,3576,11897,3791,,,,,,,,,,,,,,,,5900,2970
Anonymous,Ryzen 9 9900X3D 12-Core,60GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,4665,3731,9404,3897,14/06/2026 13:14:56,,,,,,,,,,,,,,,5800,2970
Anonymous,Ryzen 7 9800X3D,94GB,RTX 5070 Ti,,,,CachyOS,4609,3978,5679,4729,,,,,,,,,,,,,,,,5700,2700
Anonymous,Ryzen 7 9800X3D,96 GB,RTX 5070 Ti,,,,CachyOS,4546,N/D,N/D,N/D,,,,,,,,,,,,,,,,5700,2700
Anonymous,Ryzen 7 9800X3D,94GB,RTX 5070 Ti,,,,CachyOS,4546,"3,909","5,438","4,725",,,,,,,,,,,,,,,,5700,2700
Anonymous,RYZEN AI MAX+ 395 w/ Radeon 8060S,125GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,4513,3062,10564,3713,,,,,,,,,,,,,,,,5100,2970
Anonymous,Ryzen 7 7800X3D,62GB,RX 7900 XTX,,,,CachyOS,4465,"3,767","5,508","4,641",,,,,,,,,,,,,,,,5000,2500
Anonymous,Ryzen 7 7800X3D,31GB,RX 7900 XTX,24GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,4441,3980,5716,4382,,,,,,,,,,,,,,,,5000,2500
Anonymous,AMD Ryzen 9 9950X3D,96 GB,RX 9070 XT,,,,Arch Linux,4380,3754,12228,2464,,,,,,,,,,,,,,,,5900,2970
Anonymous,Ryzen 9 9950X3D,94GB,RX 9070 XT,,,,Arch Linux,4380,"3,754","12,228","2,464",,,,,,,,,,,,,,,,5900,2970
Anonymous,Ryzen 7 9800X3D,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,4323,4166,6530,3771,15/06/2026 04:48:03,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 7800X3D,31GB,RX 7900 XTX,24GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,4317,3929,5257,4307,14/06/2026 11:07:41,,,,,,,,,,,,,,,5000,2500
Anonymous,Ryzen 9 7950X3D 16-Core,62GB,RX 7900 XTX,24GB,Mesa 26.0.6,7.0.12-arch1-1,Arch Linux,4294,2603,7647,4471,15/06/2026 17:45:28,,,,,,,,,,,,,,,5900,2500
Anonymous,Ryzen 7 7800X3D,31GB,RX 7900 XTX,,,,CachyOS,4213,"3,689","5,503","4,193",,,,,,,,,,,,,,,,5000,2500
Anonymous,Ryzen 7 9800X3D,64 GB,RX 9070 XT,,,,Cachy OS,4207,N/D,N/D,N/D,,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 9800X3D,60GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,4133,4004,6475,3520,,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 9800X3D,32 GB,RX 9070 XT,,,,CachyOS,4131,N/D,N/D,N/D,,,,,,,,,,,,,,,,5700,2970
Anonymous,RYZEN AI MAX+ 395 w/ Radeon 8060S,125GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,4130,2545,9451,3644,,,,,,,,,,,,,,,,5100,2970
Anonymous,Ryzen 7 9800X3D,62GB,RX 7900 XTX,24GB,Mesa 26.1.2,7.0.12-201.fc44.x86_64,Fedora Linux 44 (KDE Plasma Desktop Edition),4109,2915,5029,4668,15/06/2026 03:38:39,,,,,,,,,,,,,,,5700,2500
Anonymous,Ryzen 7 7800X3D,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.1.0-rc7-1-cachyos-rc,CachyOS,4100,3808,6109,3702,,,,,,,,,,,,,,,,5000,2970
Anonymous,Ryzen 7 7800X3D,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.1.0-rc7-1-cachyos-rc,CachyOS,4040,3813,5996,3613,,,,,,,,,,,,,,,,5000,2970
Anonymous,Ryzen 7 5800X 8-Core,31GB,RTX 5070 Ti,,,,CachyOS,4032,3053,4610,4544,,,,,,,,,,,,,,,,4600,2700
Anonymous,Ryzen 7 9800X3D,64 GB,RX 9070 XT,,,,Cachy OS,3989,N/D,N/D,N/D,,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,3889,3283,5120,3944,,,,,,,,,,,,,,,,4500,2970
Anonymous,Ryzen 9 9950X3D 16-Core,92GB,RX 9070 XT,15.9GB,Mesa 26.0.6,6.17.7-ba29.fc43.x86_64,Bazzite,3820,2290,7314,3842,16/06/2026 12:40:48,,,,,,,,,,,,,,,5900,2970
Anonymous,Ryzen 7 5800X 8-Core,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,3690,2995,4983,3789,15/06/2026 09:39:07,,,,,,,,,,,,,,,4600,2970
Anonymous,Ryzen 7 7800X3D,31GB,RX 7900 XTX,24GB,Mesa 26.0.6,7.0.11-1-cachyos,CachyOS,3680,2703,3803,4327,,,,,,,,,,,,,,,,5000,2500
Anonymous,i5-14600KF,31GB,RTX 5070,12.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Wed Jun  3 22:21:41 UTC 2026,7.0.11-1-cachyos,CachyOS,3679,3058,6429,3289,,,,,,,,,,,,,,,,5300,2700
Anonymous,i5-14600KF,31GB,RTX 5070,12.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Wed Jun  3 22:21:41 UTC 2026,7.0.11-1-cachyos,CachyOS,3679,3058,6429,3289,,,,,,,,,,,,,,,,5300,2700
Anonymous,Ryzen 7 5800X 8-Core,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,3659,3008,4880,3748,14/06/2026 13:37:55,,,,,,,,,,,,,,,4600,2970
Anonymous,Ryzen 7 9800X3D,31GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.9-ogc3.2.fc44.x86_64,Bazzite,3656,3010,4980,3711,15/06/2026 08:21:30,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 9700X 8-Core,60GB,RX 7900 XTX,24GB,Mesa 26.0.6,7.0.12-zen1-1-zen,Arch Linux,3638,2304,3456,4627,16/06/2026 14:47:46,,,,,,,,,,,,,,,5500,2500
Anonymous,Ryzen 7 7800X3D,30GB,RX 9070 XT,15.9GB,Mesa 26.0.6,7.0.12-cachyos1.fc44.x86_64,Fedora Linux 44 (Forty Four),3498,2855,3869,3836,16/06/2026 06:15:59,,,,,,,,,,,,,,,5000,2970
Anonymous,Ryzen 7 9800X3D,31GB,RX 9070 XT,15.9GB,Mesa 26.0.6,7.0.12-201.fc44.x86_64,Fedora Linux 44 (KDE Plasma Desktop Edition),3412,2687,4274,3661,,,,,,,,,,,,,,,,5700,2970
Anonymous,Ryzen 7 7800X3D,47GB,RX 9070 XT,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,3393,3908,3496,3002,,,,,,,,,,,,,,,,5000,2970
Anonymous,Ryzen 9 5900X 12-Core,63 GB,RX 7800 XT,,,,Arch Linux,3367,2858,6.605,2751,,,,,,,,,,,,,,,,4800,2430
Anonymous,Ryzen 5 7500F 6-Core,31GB,RTX 5070,11.9GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (root@bezzerk-b650mgamingpluswifi),7.0.11-zen1-1-zen,Garuda Linux,3304,3336,4006,3070,,,,,,,,,,,,,,,,5000,2700
Anonymous,i7-4790K @ 4.00GHz,31GB,RTX 5070 Ti,,,,CachyOS,3225,2203,1458,4471,,,,,,,,,,,,,,,,4400,2700
Anonymous,AMD Ryzen 7 7800X3D,32 GiB,RX 6750 XT,,,,EndeavourOS,3194,N/D,N/D,N/D,,,,,,,,,,,,,,,,5000,2600
Anonymous,Ryzen 7 7800X3D,31GB,RX 6750 XT,,,,EndeavourOS,3194,"3,989","6,352","1,69",,,,,,,,,,,,,,,,5000,2600
Anonymous,Ryzen 7 7800X3D,31GB,RTX 4070,,,,Bazzite,3148,2804,4186,3078,,,,,,,,,,,,,,,,5000,2480
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 9070,15.9GB,Mesa 26.1.2,7.0.9-ogc3.2.fc44.x86_64,Bazzite,3078,2506,3548,3338,,,,,,,,,,,,,,,,4500,2700
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 9070,15.9GB,Mesa 26.1.2,7.0.9-ogc3.2.fc44.x86_64,Bazzite,3075,2510,3522,3337,,,,,,,,,,,,,,,,4500,2700
Anonymous,Ryzen 7 5800X3D 8-Core,16GB,RX 9070 XT,15.9GB,Mesa 26.0.6,7.0.12-arch1-1,Arch Linux,3069,2344,3125,3560,16/06/2026 07:11:39,,,,,,,,,,,,,,,4500,2970
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 9070,15.9GB,Mesa 26.1.2,7.0.9-ogc3.2.fc44.x86_64,Bazzite,3035,2439,3547,3299,,,,,,,,,,,,,,,,4500,2700
Anonymous,Ryzen 7 7800X3D,58GB,RTX 5070 Ti,15.9GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (root@Linusive),7.0.12-1-cachyos,Garuda Linux,3029,3936,6010,1500,,,,,,,,,,,,,,,,5000,2700
Anonymous,Ryzen 7 5800X3D 8-Core,32 GB,RX 9070 XT,,,,Fedora 44 KDE,3021,2308,3.385,3411,,,,,,,,,,,,,,,,4500,2970
Anonymous,Ryzen 7 9700X 8-Core,31GB,RX 9070,15.9GB,Mesa 26.0.6,7.0.9-ogc3.2.fc44.x86_64,Bazzite,2979,2444,3851,3092,16/06/2026 16:06:23,,,,,,,,,,,,,,,5500,2700
Anonymous,Ryzen 7 5800X3D 8-Core,63GB,RTX 5070,11.9GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Sat Jun 13 12:02:41 UTC 2026,7.0.12-1-cachyos,CachyOS,2970,2439,3559,3165,,,,,,,,,,,,,,,,4500,2700
Anonymous,i7-12700K,31GB,RX 7800 XT,,,,Arch Linux,2962,"2,699","4,096","2,806",,,,,,,,,,,,,,,,5200,2430
Anonymous,i7-4790K @ 4.00GHz,31GB,RTX 5070 Ti,16.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  580.126.09  Release Build  (dvs-builder@U22-I3-AM02-24-3)  Wed Jan  7 22:51:36 UTC 2026,6.19.10-2-liquorix-amd64,Ubuntu 24.04.4 LTS,2959,1627,1129,4440,,,,,,,,,,,,,,,,4400,2700
Anonymous,Ryzen 9 5900X 12-Core,31GB,RX 6900 XT,16GB,Mesa 26.1.2,7.0.9-200.nobara.fc43.x86_64,Nobara Linux 43 (KDE Plasma Desktop Edition),2954,2390,4546,2871,15/06/2026 10:36:04,,,,,,,,,,,,,,,4800,2250
Anonymous,Ryzen 5 5600X 6-Core,31GB,RX 9070 GRE,11.9GB,Mesa 26.1.1,6.18.33-1-MANJARO,Manjaro Linux,2946,2899,3228,2894,,,,,,,,,,,,,,,,4400,2700
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 6800 XT,,,,CachyOS,2935,3242,4396,2281,,,,,,,,,,,,,,,,4500,2105
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 6800,16GB,Mesa 26.1.2,7.0.10-1-cachyos-bore-lto,CachyOS,2930,3356,4598,2132,,,,,,,,,,,,,,,,4500,2105
Anonymous,Ryzen AI 9 HX 370 w/ Radeon 890M,94GB,RX 9070 XT,15.9GB,Mesa 26.0.6,7.0.0-22-generic,Ubuntu 26.04 LTS,2893,1704,2829,3745,16/06/2026 06:29:30,,,,,,,,,,,,,,,5100,2970
Anonymous,12th Gen i5-12400F,31GB,RX 9070,15.9GB,Mesa 26.1.2,7.0.12-1-cachyos,CachyOS,2820,2316,2936,3139,14/06/2026 16:00:38,,,,,,,,,,,,,,,4400,2700
Anonymous,Ryzen 7 5700X 8-Core,15GB,RX 9060 XT,16GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,2791,2987,4138,2249,,,,,,,,,,,,,,,,4600,2700
Anonymous,Ryzen 9 5900XT 16-Core,31GB,RX 6750 XT,12GB,Mesa 26.1.2,7.0.12-201.fc44.x86_64,Fedora Linux 44 (KDE Plasma Desktop Edition),2763,2501,6547,1812,,,,,,,,,,,,,,,,4800,2600
Anonymous,Ryzen 7 9700X 8-Core,30GB,RX 9060 XT,,,,CachyOS,2752,3759,4576,1500,,,,,,,,,,,,,,,,5500,2700
Anonymous,Ryzen 7 5800X3D 8-Core,31GB,RX 7800 XT,16GB,Mesa 26.0.6,7.0.12-1-cachyos,CachyOS,2710,2289,3187,2862,,,,,,,,,,,,,,,,4500,2430
Anonymous,Ryzen 7 5700X 8-Core,30GB,RX 6800,16GB,Mesa 26.0.6,7.0.0-22-generic,Ubuntu 26.04 LTS,2391,2176,3460,2220,16/06/2026 08:23:53,,,,,,,,,,,,,,,4600,2105
Anonymous,i7-9700K @ 3.60GHz,31GB,RX 9060 XT,,,,EndeavourOS,2387,2590,2852,2105,,,,,,,,,,,,,,,,4900,2700
Anonymous,Ryzen 9 3900X 12-C,31GB,RTX 3060 Ti,,,,CachyOS,2384,"2,113","4,886","1,823",,,,,,,,,,,,,,,,4600,1670
Anonymous,i7-9700K @ 3.60GHz,N/D,RX 9060 XT,,,,CachyOS,2330,N/D,N/D,N/D,,,,,,,,,,,,,,,,4900,2700
Anonymous,13th Gen i9-13900HX,31GB,RTX 4070 Laptop GPU,8GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  595.71.05  Release Build  (root@Mahoraga)  Tue Jun  2 17:06:29 CEST 2026,7.0.9-200.nobara.fc43.x86_64,Nobara Linux 43 (KDE Plasma Desktop Edition),2305,2152,4365,1794,,,,,,,,,,,,,,,,5400,2480
Anonymous,AMD Ryzen 7 5800x3d,32 GB,AMD Radeon RX 6700xt,,,,Nobara 43 KDE,2219,N/D,N/D,N/D,,,,,,,,,,,,,,,,,2400
Anonymous,i7-4790K @ 4.00GHz,31GB,RTX 5070 Ti,16.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  580.126.09  Release Build  (dvs-builder@U22-I3-AM02-24-3)  Wed Jan  7 22:51:36 UTC 2026,6.19.10-2-liquorix-amd64,Ubuntu 24.04.4 LTS,2203,1,1,4405,,,,,,,,,,,,,,,,4400,2700
Anonymous,i7-4790K @ 4.00GHz,31GB,RTX 5070 Ti,,,,Ubuntu 24.04.4 LTS,2202,1,1,4402,,,,,,,,,,,,,,,,4400,2700
Anonymous,i7-4790K @ 4.00GHz,31GB,RTX 5070 Ti,,,,Ubuntu 24.04.4 LTS,2200,1,1,4400,,,,,,,,,,,,,,,,4400,2700
Anonymous,AMD Ryzen 5 5600 6-Core,31 GB,Intel Arc A750 Graphics,,,,CachyOS,2169,2.992,3.245,1.270,,,,,,,,,,,,,,,,4400,2400
Anonymous,Ryzen 7 9800X3D,62GB,RX 7900 XTX,,,,PikaOS 4,1892,1,1,3784,,,,,,,,,,,,,,,,5700,2500
Anonymous,Ryzen 5 3600 6-Core,31GB,RTX 3060 Ti,8.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Sat Jun 13 12:02:41 UTC 2026,7.0.12-1-cachyos,CachyOS,1862,2156,2215,1550,16/06/2026 11:02:05,,,,,,,,,,,,,,,,1670
Anonymous,Ryzen 5 5600 6-Core,31GB,RX 6700,10GB,Mesa 26.1.2,7.0.9-200.nobara.fc43.x86_64,Nobara Linux 43 (KDE Plasma Desktop Edition),1851,2333,2723,1252,15/06/2026 03:23:04,,,,,,,,,,,,,,,4400,2400
Anonymous,Ryzen 5 7600X 6-Core,31GB,Intel(R) Arc(tm) B580 Graphics (BMG G21),11.9GB,Mesa 26.0.6,7.0.9-ogc3.2.fc44.x86_64,Bazzite,1844,2510,3060,1013,,,,,,,,,,,,,,,,5400,2850
Anonymous,12th Gen i5-12450HX,15GB,RTX 4050 Laptop GPU,6GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Wed Jun  3 22:21:41 UTC 2026,7.0.11-1-cachyos,CachyOS,1777,2152,2195,1390,,,,,,,,,,,,,,,,4500,2370
Anonymous,Ryzen 5 3600 6-Core,31GB,RX 6750 XT,12GB,Mesa 26.0.6,7.0.9-ogc3.2.fc44.x86_64,Bazzite,1693,1540,2034,1697,,,,,,,,,,,,,,,,,2600
Anonymous,Ryzen 5 5600G with Radeon Graphics,31GB,RX 6650 XT,8GB,Mesa 26.0.6,7.0.0-22-generic,Ubuntu 26.04 LTS,1660,1832,2245,1365,15/06/2026 20:41:15,,,,,,,,,,,,,,,4400,2694
Anonymous,i7-10870H @ 2.20GHz,31GB,RTX 3080 Laptop,,,,CachyOS,1520,"1,352",887,"1,617",,,,,,,,,,,,,,,,5000,1710
Anonymous,12th Gen i5-12400F,15GB,GTX 1060 6GB,6.2GB,NVRM version: NVIDIA UNIX x86_64 Kernel Module  580.159.04  Wed Apr 29 17:32:45 UTC 2026,7.0.12-zen1-1-zen,Garuda Linux,1513,2277,2545,669,,,,,,,,,,,,,,,,4400,1708
Anonymous,12th Gen i5-12400F,31GB,RX 6600,8GB,Mesa 26.0.6,7.0.9-200.nobara.fc43.x86_64,Nobara Linux 43 (KDE Plasma Desktop Edition),1438,1761,2221,978,16/06/2026 15:37:21,,,,,,,,,,,,,,,4400,2491
Anonymous,Ryzen 5 4600H with Radeon Graphics,15GB,GTX 1650 Ti,4.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Sat Jun 13 12:02:41 UTC 2026,7.0.12-1-cachyos,CachyOS,1320,1972,1947,676,16/06/2026 03:17:59,,,,,,,,,,,,,,,4000,1485
Anonymous,12th Gen i5-12450H,31GB,RTX 4060 Laptop GPU,8GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  595.80  Release Build  (dvs-builder@U22-I3-AF05-29-2)  Thu May 21 19:21:58 UTC 2026,7.0.12-201.fc44.x86_64,Fedora Linux 44 (KDE Plasma Desktop Edition),1312,1283,1178,1372,,,,,,,,,,,,,,,,4500,2460
Anonymous,i7-2600K @ 3.40GHz,16GB,RX 580,8GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,1298,2263,1558,544,,,,,,,,,,,,,,,,3800,1340
Anonymous,AMD Ryzen 7 3800XT,32 GB,GTX 1080,,,,Fedora 44 KDE (VM),1278,1294,1164,1300,,,,,,,,,,,,,,,,4700,1733
Anonymous,i7-2600K @ 3.40GHz,16GB,RX 580,8GB,Mesa 26.1.2,7.0.11-1-cachyos,CachyOS,1278,2228,1480,553,,,,,,,,,,,,,,,,3800,1340
Anonymous,Intel(R) Xeon(R) E5-2680 v3 @ 2.50GHz,16GB,GTX 980 Ti,6.2GB,NVRM version: NVIDIA UNIX x86_64 Kernel Module  580.159.04  Wed Apr 29 17:32:45 UTC 2026,7.0.12-201.fc44.x86_64,Fedora Linux 44 (Workstation Edition),1259,1119,2231,1065,,,,,,,,,,,,,,,,3300,1391
Anonymous,Ryzen Z1 Extreme,11 GB,Ryzen Z1 Extreme,,,,Bazzite (ROG Ally Z1E),1144,N/D,N/D,N/D,,,,,,,,,,,,,,,,5100,
Anonymous,Ryzen 5 5600G with Radeon Graphics,15GB,RX 580,8GB,Mesa 26.0.6,6.17.0-35-generic,Zorin OS 18.1,1143,1708,2017,485,15/06/2026 12:23:39,,,,,,,,,,,,,,,4400,1340
Anonymous,i7-9750H @ 2.60GHz,15GB,GTX 1660 Ti,6.2GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  610.43.02  Release Build  (notroot@)  Sat Jun 13 12:02:41 UTC 2026,7.0.12-1-cachyos,CachyOS,1112,1264,1098,1009,15/06/2026 09:19:31,,,,,,,,,,,,,,,4500,1770
Anonymous,11th Gen i5-11400H @ 2.70GHz,15GB,RTX 3050 Laptop GPU,4GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  580.159.03  Release Build  (dvs-builder@U22-I3-AM27-29-6)  Fri Apr 24 06:03:03 UTC 2026,7.0.11-76070011-generic,Pop!_OS 24.04 LTS,1060,1322,1327,796,16/06/2026 09:51:59,,,,,,,,,,,,,,,4600,1740
Anonymous,Ryzen 7 2700 Eight-Core,16GB,RX 590 Series,8GB,Mesa 26.0.6,6.17.0-35-generic,Linux Mint 22.3,978,1223,1556,634,16/06/2026 13:26:26,,,,,,,,,,,,,,,5200,1469
Anonymous,Intel(R) Xeon(R) E5-2667 v3 @ 3.20GHz,16GB,RX 580,8GB,Mesa 26.0.6,6.18.35-1-cachyos-lts,CachyOS,934,1183,1602,560,,,,,,,,,,,,,,,,3200,1340
Anonymous,Ryzen 5 5600H with Radeon Graphics,15GB,Graphics,5.3GB,Mesa 26.0.6,7.0.9-ogc3.2.fc44.x86_64,Bazzite,889,1569,1736,159,,,,,,,,,,,,,,,,4400,
Anonymous,i5-10500 @ 3.10GHz,15GB,Intel(R) UHD Graphics 630 (CML GT2),,,,CachyOS,847,1639,1491,100,,,,,,,,,,,,,,,,4500,1200
Anonymous,Custom APU 0405,14GB,AMD Custom GPU 0405,6GB,Mesa 26.1.2,6.11.11-valve29-1-neptune-611-g2dcfaf4df7ac,SteamOS,808,1454,1285,212,,,,,,,,,,,,,,,,3500,
Anonymous,i7-4770 @ 3.40GHz,16GB,RX 580,8GB,Mesa 26.0.6,7.0.11-arch1-1,Arch Linux,787,1266,901,417,,,,,,,,,,,,,,,,3900,1340
Anonymous,Ryzen 5 PRO 5650U with Radeon Graphics,23GB,Graphics,13.1GB,Mesa 26.0.6,7.0.9-200.nobara.fc43.x86_64,Nobara Linux 43 (KDE Plasma Desktop Edition),650,1181,1036,162,,,,,,,,,,,,,,,,4200,
Anonymous,i5-6400 @ 2.70GHz,12GB,R9 390 Series,8GB,Mesa 26.0.5,6.19.14-ogc5.1.fc44.x86_64,Bazzite,585,879,311,461,15/06/2026 14:41:25,,,,,,,,,,,,,,,3300,1015
Anonymous,i5-3470S @ 2.90GHz,16GB,GT 1030 (NVK GP108),2.3GB,NVIDIA 109051.91.0,6.17.0-35-generic,Zorin OS 18.1,528,1120,503,122,14/06/2026 12:29:55,,,,,,,,,,,,,,,3600,1468
Anonymous,11th Gen i5-11400H @ 2.70GHz,15GB,RTX 3050 Laptop GPU,4GB,NVRM version: NVIDIA UNIX Open Kernel Module for x86_64  580.159.03  Release Build  (dvs-builder@U22-I3-AM27-29-6)  Fri Apr 24 06:03:03 UTC 2026,7.0.11-76070011-generic,Pop!_OS 24.04 LTS,407,1,1,813,16/06/2026 12:20:04,,,,,,,,,,,,,,,4600,1740
Anonymous,i5-5250U @ 1.60GHz,8GB,Intel(R) HD Graphics 6000 (BDW GT3),7.7GB,Mesa 26.1.2,6.14.0-37-generic,Linux Mint 22.3,54,1,1,107,14/06/2026 18:04:47,,x86_64,native,,,,,,,,,,,,2700,1000
Anonymous,Raspberry Pi 5,8GB,VideoCore VII,0.5GB,Mesa 26.1.2,7.0.12-1-cachyos,Ubuntu 24.04 LTS,94,1,1,67,20/06/2026 12:00:00,,aarch64,native,,Raspberry Pi 5 Rev 1.0,,,,,,,,,,2400,800
Anonymous,Orange Pi 5 Plus,16GB,Mali G610,2GB,Mesa 26.1.2,7.0.12-1-cachyos,Debian 12,78,1,1,52,22/06/2026 14:30:00,,aarch64,native,,Orange Pi 5 Plus 16GB,,,,,,,,,,2000,800
`;

// Score type color scheme — consistent across all charts (Goverlay theme)
const SCORE_COLORS = {
    cpuSingle: { bg: 'rgba(14, 165, 233, 0.85)', border: '#38bdf8' },
    cpuMulti: { bg: 'rgba(2, 132, 199, 0.85)', border: '#0ea5e9' },
    gpu: { bg: 'rgba(34, 197, 94, 0.85)', border: '#22c55e' },
    popular: { bg: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
    popularGpu: { bg: 'rgba(217, 119, 6, 0.85)', border: '#d97706' },
    portableRuns: { bg: 'rgba(56, 189, 248, 0.85)', border: '#38bdf8' },
};

// State Variables
let benchmarkData = [];
let filteredData = [];
let leaderboardHardwareFilter = null; // { cpu, gpu } normalized combo set by a chart-bar drilldown
let leaderboardUserFilter = null;     // username string set by a username click or ?user=
let leaderboardRunFilter = null;      // single run object set by ?run=
let chartInstances = {};
let chartNorm = {};
let hwDeviceCategory = 'all'; // 'all' | 'desktop' | 'mobile' | 'handheld'
let tabsInitialized = false;

function isDesktopGpu(gpuName) {
    const lower = String(gpuName || '').toLowerCase();
    const desktopModels = ['9070','9060','4090','5070','7900','7800xt','7800 xt','6900','6800','6700','6750','7700','7600','4060','4080','3090','3080','3070','3060','arc a7','arc a5','arc a3'];
    return desktopModels.some(m => lower.includes(m)) && !lower.includes('laptop') && !lower.includes('mobile');
}

function getHardwareScopedData(sourceData = benchmarkData, options = {}) {
    const excludeDesktopGpu = Boolean(options.excludeDesktopGpuForMobile);
    if (hwDeviceCategory === 'all') return sourceData;

    return sourceData.filter(r => {
        const cat = classifyDevice(r);
        if (hwDeviceCategory === 'desktop') {
            return cat !== 'Notebook' && cat !== 'SBC' && cat !== 'Handheld';
        }
        if (hwDeviceCategory === 'mobile') {
            if (cat !== 'Notebook' && cat !== 'SBC') return false;
            if (excludeDesktopGpu && cat === 'Notebook' && isDesktopGpu(r.gpu)) return false;
            return true;
        }
        if (hwDeviceCategory === 'handheld') {
            return cat === 'Handheld';
        }
        return true;
    });
}
let currentSort = { column: 'mainScore', direction: 'desc' };
let chartVizState = {
    mesa:    { mode: 'normalized', normalize: true, familyMode: true },
    nvidia:  { mode: 'normalized', normalize: true, familyMode: true },
    kernel:  { mode: 'delta',      normalize: true, familyMode: true },
    os:      { mode: 'delta',      normalize: true },
    cpuAverage: { mode: 'absolute', normalize: false },
    gpuAverage: { mode: 'absolute', normalize: false }
};
let baselineState = { mesa: null, nvidia: null, kernel: null, os: null, cpuAverage: null, gpuAverage: null };
let modelSelection = { cpuAverage: [], gpuAverage: [], mesa: null, nvidia: null, kernel: null, os: null };
let lastSoftwareData = { mesa: null, nvidia: null, kernel: null, os: null, cpuAverage: null, gpuAverage: null };
let modelSelectorActiveType = null;

const COMPARE_MAX_RUNS = 5;
const COMPARE_METRICS = [
    { key: 'mainScore', label: 'Main Score', section: 'Performance' },
    { key: 'cpuSingle', label: 'CPU Single', section: 'Performance' },
    { key: 'cpuMulti', label: 'CPU Multi', section: 'Performance' },
    { key: 'gpuScore', label: 'GPU Score', section: 'Performance' },
    { key: 'gpuRt', label: 'GPU RT', section: 'Performance' },
    { key: 'cpuEff', label: 'CPU Efficiency (Pts/MHz)', section: 'Efficiency', getValue: getRowCpuEff, format: v => (Math.trunc(v * 100) / 100).toFixed(2) },
    { key: 'gpuEff', label: 'GPU Efficiency (Pts/MHz)', section: 'Efficiency', getValue: getRowGpuEff, format: v => (Math.trunc(v * 100) / 100).toFixed(2) },
    { key: 'cpuMaxFreq', label: 'CPU Max Freq', section: 'Clocks & Power', format: v => `${v.toLocaleString()} MHz` },
    { key: 'gpuMaxFreq', label: 'GPU Max Freq', section: 'Clocks & Power', format: v => `${v.toLocaleString()} MHz` },
    { key: 'cpuMaxPower', label: 'CPU Max Power', section: 'Clocks & Power', format: v => `${v.toLocaleString()} W`, lowerIsBetter: true },
    { key: 'gpuMaxPower', label: 'GPU Max Power', section: 'Clocks & Power', format: v => `${v.toLocaleString()} W`, lowerIsBetter: true },
    { key: 'gpuMaxTemp', label: 'GPU Max Temp', section: 'Thermals', format: v => `${v.toLocaleString()} °C`, lowerIsBetter: true },
    { key: 'gpuTempDelta', label: 'GPU Temp Delta', section: 'Thermals', format: v => `${v.toLocaleString()} °C`, lowerIsBetter: true },
];
const COMPARE_SECTION_ORDER = ['Performance', 'Efficiency', 'Clocks & Power', 'Thermals'];
const COMPARE_SERIES_COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
let compareShowCharts = true;
let compareState = { active: false, selection: [], baseline: null, view: 'leaderboard' };
let leaderboardGrouping = 'best'; // 'best' | 'all'
let leaderboardPage = 1;
const LEADERBOARD_PAGE_SIZE = 50;
let pinnedBaselineRow = null;
let expandedLeaderboardRow = null;

function getActiveSoftwareData(type) {
    const vs = chartVizState[type];
    if (vs && vs.familyMode === false) {
        return lastSoftwareData[type + 'Individual'] || lastSoftwareData[type];
    }
    return lastSoftwareData[type];
}

// Pill Navigation State
let PILL_STATE = {
    active: 'performance',
    rendered: { performance: false, efficiency: false }
};

function updateURLParam(key, value) {
    const url = new URL(window.location);
    if (value) {
        url.searchParams.set(key, value);
    } else {
        url.searchParams.delete(key);
    }
    history.replaceState({}, '', url);
}

function switchPill(name) {
    if (name === PILL_STATE.active) return;

    const oldName = PILL_STATE.active;
    PILL_STATE.active = name;

    // Update tabs (visual + ARIA state stay in sync)
    document.querySelectorAll('.hw-tab').forEach(t => {
        const isActive = t.dataset.pill === name;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        t.tabIndex = isActive ? 0 : -1;
    });

    // Update underline position
    const activeTab = document.querySelector('.hw-tab.active');
    const underline = document.querySelector('.hw-tab-underline');
    if (activeTab && underline) {
        underline.style.left = activeTab.offsetLeft + 'px';
        underline.style.width = activeTab.offsetWidth + 'px';
    }

    // Exit animation on old content
    const oldContent = document.querySelector(`.pill-content[data-pill="${oldName}"]`);
    const newContent = document.querySelector(`.pill-content[data-pill="${name}"]`);
    if (oldContent && oldContent !== newContent) {
        oldContent.classList.add('exit');
    }

    setTimeout(() => {
        if (oldContent && oldContent !== newContent) {
            oldContent.classList.remove('active', 'exit');
        }
        if (newContent) {
            newContent.classList.add('active', 'enter');

            requestAnimationFrame(() => {
                // Browser laid out content → canvas has real dimensions
                if (!PILL_STATE.rendered[name]) {
                    if (name === 'efficiency') renderEfficiencyCharts();
                    PILL_STATE.rendered[name] = true;
                }
                requestAnimationFrame(() => {
                    newContent.classList.remove('enter');
                });
            });
        }
    }, 150);

    renderStats(name);
    updateURLParam('subtab', name === 'performance' ? '' : name);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
}

function initPillNav() {
    const params = new URLSearchParams(window.location.search);
    const subtab = params.get('subtab');
    const initialPill = subtab === 'efficiency' ? 'efficiency' : 'performance';
    PILL_STATE.active = initialPill;

    const catGroup = document.getElementById('hw-category-group');
    if (catGroup) {
        catGroup.querySelectorAll('.chart-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const nextCat = btn.dataset.value || 'all';
                if (nextCat === hwDeviceCategory) return;
                hwDeviceCategory = nextCat;
                catGroup.querySelectorAll('.chart-mode-btn').forEach(b => {
                    b.classList.toggle('active', b.dataset.value === hwDeviceCategory);
                });
                renderCharts();
                if (PILL_STATE.active === 'efficiency') {
                    renderEfficiencyCharts();
                    PILL_STATE.rendered.efficiency = true;
                } else {
                    PILL_STATE.rendered.efficiency = false;
                }
            });
        });
    }

    const pillTabs = Array.prototype.slice.call(document.querySelectorAll('.hw-tab'));
    pillTabs.forEach((btn, i) => {
        btn.addEventListener('click', () => switchPill(btn.dataset.pill));
        btn.addEventListener('keydown', e => {
            const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
            if (keys.indexOf(e.key) === -1) return;
            e.preventDefault();
            let next = i;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % pillTabs.length;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + pillTabs.length) % pillTabs.length;
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = pillTabs.length - 1;
            const target = pillTabs[next];
            target.focus();
            switchPill(target.dataset.pill);
        });
    });

    document.querySelectorAll('.pill-content').forEach(c => c.classList.toggle('active', c.dataset.pill === initialPill));
    document.querySelectorAll('.hw-tab').forEach(t => {
        const isActive = t.dataset.pill === initialPill;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        t.tabIndex = isActive ? 0 : -1;
    });

    // Position underline for initial tab
    const activeTab = document.querySelector('.hw-tab.active');
    const underline = document.querySelector('.hw-tab-underline');
    if (activeTab && underline) {
        underline.style.left = activeTab.offsetLeft + 'px';
        underline.style.width = activeTab.offsetWidth + 'px';
    }

    // Reposition underline on resize
    window.addEventListener('resize', () => {
        const at = document.querySelector('.hw-tab.active');
        const ul = document.querySelector('.hw-tab-underline');
        if (at && ul) {
            ul.style.left = at.offsetLeft + 'px';
            ul.style.width = at.offsetWidth + 'px';
        }
    }, { passive: true });
}

function initVizTooltips() {
    const tooltip = document.createElement('div');
    tooltip.className = 'viz-info-tooltip-global';
    document.body.appendChild(tooltip);

    document.addEventListener('mouseover', e => {
        const icon = e.target.closest('.viz-info-icon');
        if (!icon) { tooltip.classList.remove('visible'); return; }
        const wrap = icon.closest('.viz-info-wrap');
        if (!wrap) return;
        const tip = wrap.querySelector('.viz-info-tooltip');
        if (!tip) return;
        tooltip.textContent = tip.textContent;
        const rect = icon.getBoundingClientRect();
        tooltip.style.left = rect.left + rect.width / 2 + 'px';
        tooltip.style.top = rect.bottom + 8 + 'px';
        tooltip.classList.add('visible');
    });

    document.addEventListener('mouseout', e => {
        if (!e.target.closest('.viz-info-icon')) tooltip.classList.remove('visible');
    });
}

// Respect reduced-motion preference for chart animations too.
if (window.Chart && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Chart.defaults.animation = false;
}

// Single source of truth for Chart.js tooltip styling (goverlay-theme spec).
const CHART_TOOLTIP_STYLE = {
    backgroundColor: 'rgba(17, 22, 34, 0.98)',
    borderColor: 'rgba(14, 165, 233, 0.5)',
    borderWidth: 1.5,
    padding: 12,
    cornerRadius: 10,
    displayColors: false,
    titleFont: { family: "'Outfit', sans-serif", size: 13, weight: 'bold' },
    bodyFont: { family: "'Inter', sans-serif", size: 13 }
};

// Global Chart.js plugin: overlay an empty state whenever a chart has no data.
if (window.Chart) {
    Chart.register({
        id: 'emptyStateOverlay',
        afterUpdate(chart) {
            const datasets = chart.data.datasets || [];
            const total = datasets.reduce((n, ds) => n + ((ds.data && ds.data.length) || 0), 0);
            const area = chart.canvas && chart.canvas.parentElement;
            if (!area) return;
            let box = area.querySelector('.chart-empty');
            if (total === 0) {
                if (!box) {
                    box = document.createElement('div');
                    box.className = 'chart-empty';
                    box.setAttribute('role', 'status');
                    box.textContent = 'No data for current selection.';
                    area.appendChild(box);
                }
                box.hidden = false;
            } else if (box) {
                box.hidden = true;
            }
        }
    });
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    setupTabNavigation();
    setupBaselineListeners();
    setupChartVizControls();
    setupHardwareListeners();
    setupModelSelectorListeners();
    setupCompareListeners();
    initEstimator();
    initSkeletonLoading();
    initScrollObservers();
    initBackToTop();
    initPillNav();
    initSpecimenModal();
    initVizTooltips();
    initFeedbackUI();
    fetchData();
    trackPage('tab:leaderboard');
});

// Tab Navigation — Hardware / Software
function setupTabNavigation() {
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');
    const underline = document.querySelector('.tab-nav-underline');

    const updateUnderline = (tabElement) => {
        if (!underline || !tabElement) return;
        underline.style.left = tabElement.offsetLeft + 'px';
        underline.style.width = tabElement.offsetWidth + 'px';
    };

    window.switchTab = (target) => {
        const activeTab = document.querySelector(`.tab-btn[data-tab="${target}"]`);
        const activeContents = document.querySelectorAll(`.tab-content[data-tab="${target}"]`);

        const updateUI = () => {
            tabs.forEach(t => {
                const isActive = t === activeTab;
                t.classList.toggle('active', isActive);
                t.setAttribute('aria-selected', isActive ? 'true' : 'false');
                t.tabIndex = isActive ? 0 : -1;
            });
            contents.forEach(c => c.style.display = 'none');
            if (activeTab) updateUnderline(activeTab);
            activeContents.forEach(c => c.style.display = 'block');
        };

        if (document.startViewTransition) {
            document.startViewTransition(() => updateUI());
        } else {
            updateUI();
        }

        trackPage('tab:' + target);
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
            const currentActive = document.querySelector('.tab-btn.active');
            if (currentActive) updateUnderline(currentActive);
        }, 50);
    };

    const tabArr = Array.prototype.slice.call(tabs);
    tabArr.forEach((tab, i) => {
        tab.addEventListener('click', () => window.switchTab(tab.getAttribute('data-tab')));
        tab.addEventListener('keydown', e => {
            const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
            if (keys.indexOf(e.key) === -1) return;
            e.preventDefault();
            let next = i;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabArr.length;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabArr.length) % tabArr.length;
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = tabArr.length - 1;
            const target = tabArr[next];
            target.focus();
            window.switchTab(target.getAttribute('data-tab'));
        });
    });

    const initialActive = document.querySelector('.tab-btn.active');
    if (initialActive) {
        setTimeout(() => updateUnderline(initialActive), 100);
    }
    window.addEventListener('resize', () => {
        const currentActive = document.querySelector('.tab-btn.active');
        if (currentActive) updateUnderline(currentActive);
    }, { passive: true });
}

const BASELINE_CHART_MAP = { mesa: 'mesaDriverScatterChart', nvidia: 'nvidiaDriverScatterChart', kernel: 'kernelScatterChart', os: 'osHardwareScatterChart' };
const VIZ_CHART_IDS = { mesa: { mode: 'mesa-mode', toggle: 'mesa-toggle' }, nvidia: { mode: 'nvidia-mode', toggle: 'nvidia-toggle' }, kernel: { mode: 'kernel-mode', toggle: 'kernel-toggle' }, os: { mode: 'os-mode', toggle: 'os-toggle' }, cpuAverage: { mode: 'cpuAverage-mode', toggle: 'cpuAverage-toggle' }, gpuAverage: { mode: 'gpuAverage-mode', toggle: 'gpuAverage-toggle' } };
const AVERAGE_CHART_CONFIG = { cpuAverage: { chartId: 'cpuAverageChart', color: 'rgba(14, 165, 233, 0.85)', border: '#38bdf8', label: 'Average CPU Single Score', maxItems: 10 }, gpuAverage: { chartId: 'gpuAverageChart', color: SCORE_COLORS.gpu.bg, border: SCORE_COLORS.gpu.border, label: 'Average GPU Score', maxItems: 10 } };

function populateBaselineSelects() {
    ['mesa', 'nvidia', 'kernel', 'os', 'cpuAverage', 'gpuAverage'].forEach(type => {
        const data = getActiveSoftwareData(type);
        if (!data) return;
        const select = document.getElementById(`${type}-baseline`);
        if (!select) return;
        select.innerHTML = '';
        let items, currentVal = select.value || baselineState[type];
        if (type === 'cpuAverage' || type === 'gpuAverage') {
            items = data.map(d => d.name);
        } else {
            items = [...new Set(data.points.map(p => p.label))];
        }
        items.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v;
            opt.textContent = v;
            if (v === currentVal || (!currentVal && !baselineState[type] && opt === select.options[0])) opt.selected = true;
            select.appendChild(opt);
        });
        if (!baselineState[type] && select.options.length > 0) {
            select.options[0].selected = true;
            baselineState[type] = select.options[0].value;
        }
    });
    const osHwSelect = document.getElementById('os-hardware');
    const osData = lastSoftwareData.os;
    if (osHwSelect && osData && osData.hwLabels) {
        osHwSelect.innerHTML = '';
        const curHw = modelSelection.os || '';
        const sorted = [...osData.hwLabels].sort((a, b) => {
            const pa = osData.points.filter(p => p.hardwareLabel === a);
            const pb = osData.points.filter(p => p.hardwareLabel === b);
            const sa = pa.reduce((s, p) => s + p.y, 0) / pa.length;
            const sb = pb.reduce((s, p) => s + p.y, 0) / pb.length;
            return sb - sa;
        });
        sorted.forEach(h => {
            const opt = document.createElement('option');
            opt.value = h;
            opt.textContent = h.length > 40 ? h.substring(0, 40) + '...' : h;
            if (h === curHw) opt.selected = true;
            osHwSelect.appendChild(opt);
        });
        if (!modelSelection.os && osHwSelect.options.length > 0) {
            let preferred = null;
            for (let i = 0; i < osHwSelect.options.length; i++) {
                if (osHwSelect.options[i].value.includes('9800X3D + RX 9070')) {
                    preferred = osHwSelect.options[i];
                    break;
                }
            }
            const target = preferred || osHwSelect.options[0];
            target.selected = true;
            modelSelection.os = target.value;
            const availableOS = [...new Set(osData.points.filter(p => p.hardwareLabel === modelSelection.os).map(p => p.label))].sort();
            const blSelect = document.getElementById('os-baseline');
            if (blSelect && availableOS.length > 0) {
                blSelect.innerHTML = '';
                availableOS.forEach(os => {
                    const opt = document.createElement('option');
                    opt.value = os;
                    opt.textContent = os;
                    blSelect.appendChild(opt);
                });
                let preferred = null;
                for (let i = 0; i < blSelect.options.length; i++) {
                    if (blSelect.options[i].value === 'CachyOS') {
                        preferred = blSelect.options[i];
                        break;
                    }
                }
                const target = preferred || blSelect.options[0];
                target.selected = true;
                baselineState.os = target.value;
            }
            const osChartId = BASELINE_CHART_MAP.os;
            if (chartVizState.os.mode === 'delta' && document.getElementById(osChartId)) {
                renderSoftwareDeltaChart('os');
            }
        }
    }
    const kernelHwSelect = document.getElementById('kernel-hardware');
    const kernelData = lastSoftwareData.kernel;
    if (kernelHwSelect && kernelData && kernelData.hwLabels) {
        kernelHwSelect.innerHTML = '';
        const curHw = modelSelection.kernel || '';
        const sorted = [...kernelData.hwLabels].sort((a, b) => {
            const pa = kernelData.points.filter(p => p.hardwareLabel === a);
            const pb = kernelData.points.filter(p => p.hardwareLabel === b);
            const sa = pa.reduce((s, p) => s + p.y, 0) / pa.length;
            const sb = pb.reduce((s, p) => s + p.y, 0) / pb.length;
            return sb - sa;
        });
        sorted.forEach(h => {
            const opt = document.createElement('option');
            opt.value = h;
            opt.textContent = h.length > 40 ? h.substring(0, 40) + '...' : h;
            if (h === curHw) opt.selected = true;
            kernelHwSelect.appendChild(opt);
        });
        if (!modelSelection.kernel && kernelHwSelect.options.length > 0) {
            let prefHw = null;
            for (let i = 0; i < kernelHwSelect.options.length; i++) {
                if (kernelHwSelect.options[i].value.includes('7800X3D')) {
                    prefHw = kernelHwSelect.options[i];
                    break;
                }
            }
            const hwTarget = prefHw || kernelHwSelect.options[0];
            hwTarget.selected = true;
            modelSelection.kernel = hwTarget.value;
            const availableKernels = [...new Set(kernelData.points.filter(p => p.hardwareLabel === modelSelection.kernel).map(p => p.label))].sort();
            const blSelect = document.getElementById('kernel-baseline');
            if (blSelect && availableKernels.length > 0) {
                blSelect.innerHTML = '';
                availableKernels.forEach(k => {
                    const opt = document.createElement('option');
                    opt.value = k;
                    opt.textContent = k;
                    blSelect.appendChild(opt);
                });
                let prefBl = null;
                for (let i = 0; i < blSelect.options.length; i++) {
                    if (blSelect.options[i].value === 'Kernel 7.0') {
                        prefBl = blSelect.options[i];
                        break;
                    }
                }
                const blTarget = prefBl || blSelect.options[0];
                blTarget.selected = true;
                baselineState.kernel = blTarget.value;
            }
            if (chartVizState.kernel.mode === 'delta' && document.getElementById('kernelScatterChart')) {
                renderSoftwareDeltaChart('kernel');
            }
        }
    }
    ['mesa', 'nvidia'].forEach(type => {
        const hwSelect = document.getElementById(`${type}-hardware`);
        const data = getActiveSoftwareData(type);
        if (hwSelect && data && data.hwLabels) {
            hwSelect.innerHTML = '';
            const curHw = modelSelection[type] || '';
            const sorted = [...data.hwLabels].sort((a, b) => {
                const pa = data.points.filter(p => p.hardwareLabel === a);
                const pb = data.points.filter(p => p.hardwareLabel === b);
                const sa = pa.reduce((s, p) => s + p.y, 0) / pa.length;
                const sb = pb.reduce((s, p) => s + p.y, 0) / pb.length;
                return sb - sa;
            });
            sorted.forEach(h => {
                const opt = document.createElement('option');
                opt.value = h;
                opt.textContent = h.length > 40 ? h.substring(0, 40) + '...' : h;
                if (h === curHw) opt.selected = true;
                hwSelect.appendChild(opt);
            });
            if (!modelSelection[type] && hwSelect.options.length > 0) {
                hwSelect.options[0].selected = true;
                modelSelection[type] = hwSelect.options[0].value;
                const available = [...new Set(data.points.filter(p => p.hardwareLabel === modelSelection[type]).map(p => p.label))].sort();
                const blSelect = document.getElementById(`${type}-baseline`);
                if (blSelect && available.length > 0) {
                    blSelect.innerHTML = '';
                    available.forEach(v => {
                        const opt = document.createElement('option');
                        opt.value = v;
                        opt.textContent = v;
                        blSelect.appendChild(opt);
                    });
                    if (type === 'os') {
                        let pref = null;
                        for (let i = 0; i < blSelect.options.length; i++) {
                            if (blSelect.options[i].value === 'CachyOS') { pref = blSelect.options[i]; break; }
                        }
                        const tgt = pref || blSelect.options[0];
                        tgt.selected = true;
                        baselineState.os = tgt.value;
                    } else {
                        blSelect.options[0].selected = true;
                        baselineState[type] = available[0];
                    }
                }
            }
        }
    });
}

function setupBaselineListeners() {
    ['mesa', 'nvidia', 'kernel', 'os'].forEach(type => {
        const select = document.getElementById(`${type}-baseline`);
        if (!select) return;
        select.addEventListener('change', () => {
            baselineState[type] = select.value;
            renderSoftwareDeltaChart(type);
        });
    });
    ['cpuAverage', 'gpuAverage'].forEach(type => {
        const select = document.getElementById(`${type}-baseline`);
        if (!select) return;
        select.addEventListener('change', () => {
            baselineState[type] = select.value;
            renderAverageChart(type);
        });
    });
}

function setupHardwareListeners() {
    ['os', 'kernel', 'mesa', 'nvidia'].forEach(type => {
        const chartType = type;
        const hwSelect = document.getElementById(`${type}-hardware`);
        if (!hwSelect) return;
        hwSelect.addEventListener('change', () => {
            modelSelection[chartType] = hwSelect.value;
            const data = lastSoftwareData[chartType];
            if (!data) return;
            const available = [...new Set(data.points.filter(p => p.hardwareLabel === hwSelect.value).map(p => p.label))].sort();
            const blSelect = document.getElementById(`${type}-baseline`);
            if (blSelect) {
                blSelect.innerHTML = '';
                available.forEach(v => {
                    const opt = document.createElement('option');
                    opt.value = v;
                    opt.textContent = v;
                    if (v === baselineState[chartType] || (!baselineState[chartType] && opt === blSelect.options[0])) opt.selected = true;
                    blSelect.appendChild(opt);
                });
                if (available.length > 0) {
                    baselineState[chartType] = blSelect.value || available[0];
                }
            }
            renderSoftwareDeltaChart(chartType);
        });
    });
}

function renderAverageChart(type) {
    const cfg = AVERAGE_CHART_CONFIG[type];
    if (!cfg) return;
    const data = getActiveSoftwareData(type);
    if (!data || !document.getElementById(cfg.chartId)) return;
    if (chartInstances[cfg.chartId]) { chartInstances[cfg.chartId].destroy(); delete chartInstances[cfg.chartId]; }
    makeChartScrollable(cfg.chartId, data.map(d => d.name), data.map(d => d.average), cfg.label, cfg.color, cfg.border, cfg.maxItems, undefined, undefined, undefined, true);
}

function openModelSelector(type) {
    const data = getActiveSoftwareData(type);
    if (!data) return;
    const isAverage = type === 'cpuAverage' || type === 'gpuAverage';
    const maxItems = isAverage ? 5 : 10;

    let items;
    if (isAverage) {
        if (!data.length || data.length < 2) return false;
        items = data.map(d => d.name);
    } else {
        items = data.hwLabels;
        if (items.length < 2) return false;
    }

    modelSelectorActiveType = type;
    const modal = document.getElementById('model-select-modal');
    const list = document.getElementById('model-select-list');
    const title = document.getElementById('model-select-title');
    if (!modal || !list) return false;

    const names = { cpuAverage: 'CPU Models', gpuAverage: 'GPU Models', mesa: 'GPU Models', nvidia: 'GPU Models', kernel: 'CPU Models', os: 'Operating Systems' };
    title.textContent = `Select ${names[type] || 'Items'} to Compare (max ${maxItems})`;

    const prevSelected = modelSelection[type] || [];
    list.innerHTML = '';
    items.forEach(v => {
        const label = document.createElement('label');
        label.className = 'model-select-item';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = v;
        cb.checked = prevSelected.includes(v);
        cb.addEventListener('change', () => {
            const checked = list.querySelectorAll('input:checked');
            if (cb.checked && checked.length > maxItems) {
                cb.checked = false;
                return;
            }
        });
        const name = document.createElement('span');
        name.textContent = v;
        label.appendChild(cb);
        label.appendChild(name);
        list.appendChild(label);
    });

    modal.showModal();
    document.body.classList.add('modal-open');
    return true;
}

function renderSoftwareDeltaChart(type) {
    const data = getActiveSoftwareData(type);
    if (!data) return;
    const chartId = BASELINE_CHART_MAP[type];

    if (type === 'os' || type === 'kernel' || type === 'mesa' || type === 'nvidia') {
        const pagEl = document.getElementById(`pag-${chartId}`);
        if (pagEl) pagEl.style.display = 'none';
        const hw = modelSelection[type];
        if (!hw) return;
        const hwPoints = data.points.filter(p => p.hardwareLabel === hw);
        if (hwPoints.length < 2) return;
        const baselineLabel = baselineState[type] || hwPoints[0].label;
        const baselineScore = (hwPoints.find(p => p.label === baselineLabel)?.y || hwPoints[0].y);
        const points = hwPoints.map((p, i) => {
            const delta = baselineScore > 0 ? Math.round(((p.y / baselineScore) - 1) * 100) : 0;
            return { x: i, y: delta, label: p.label, hardwareLabel: hw, count: p.count, baseLabel: baselineLabel, origY: p.y, baseY: baselineScore };
        });
        if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
        renderDivergingBarChart(chartId, { points, hwLabels: [hw], baselineLabel }, chartVizState[type].normalize);
        return;
    }

    const sel = modelSelection[type];
    if (!sel || sel.length < 2) return;
    const filtered = { points: data.points.filter(p => sel.includes(p.hardwareLabel)), hwLabels: data.hwLabels.filter(h => sel.includes(h)) };
    if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
    renderDivergingBarChart(chartId, computeDeltaData(filtered, baselineState[type], chartVizState[type].normalize), chartVizState[type].normalize);
}

function setupModelSelectorListeners() {
    document.getElementById('model-select-confirm')?.addEventListener('click', () => {
        const type = modelSelectorActiveType;
        if (!type) return;
        const checked = document.querySelectorAll('#model-select-list input:checked');
        modelSelection[type] = Array.from(checked).map(cb => cb.value);
        document.getElementById('model-select-modal').close();
        document.body.classList.remove('modal-open');
        if (modelSelection[type].length < 2) return;
        const isAverage = type === 'cpuAverage' || type === 'gpuAverage';
        if (isAverage) {
            renderAverageChart(type);
        } else {
            renderSoftwareDeltaChart(type);
        }
    });
    document.getElementById('model-select-cancel')?.addEventListener('click', () => {
        const type = modelSelectorActiveType;
        document.getElementById('model-select-modal').close();
        document.body.classList.remove('modal-open');
        if (type) {
            chartVizState[type].mode = 'absolute';
            const modeGroup = document.getElementById(VIZ_CHART_IDS[type].mode);
            if (modeGroup) {
                modeGroup.querySelectorAll('.chart-mode-btn').forEach(b => b.classList.remove('active'));
                const absBtn = modeGroup.querySelector('[data-value="absolute"]');
                if (absBtn) absBtn.classList.add('active');
            }
            const isAverage = type === 'cpuAverage' || type === 'gpuAverage';
            if (isAverage) {
                renderAverageChart(type);
            } else {
                renderSoftwareDeltaChart(type);
            }
        }
    });
    document.getElementById('close-model-select')?.addEventListener('click', () => {
        document.getElementById('model-select-cancel')?.click();
    });
}

function setupChartVizControls() {
    ['mesa', 'nvidia', 'kernel', 'os', 'cpuAverage', 'gpuAverage'].forEach(type => {
        const modeGroup = document.getElementById(VIZ_CHART_IDS[type].mode);
        const toggle = document.getElementById(VIZ_CHART_IDS[type].toggle);
        const chartId = BASELINE_CHART_MAP[type];

        const isAverageChart = type === 'cpuAverage' || type === 'gpuAverage';

        if (modeGroup) {
            modeGroup.querySelectorAll('.chart-mode-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    modeGroup.querySelectorAll('.chart-mode-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const val = btn.dataset.value;
                    chartVizState[type].mode = val;
                    const vizRow = modeGroup.closest('.chart-viz-row');
                    const hwRow = vizRow?.querySelector('#os-hw-row, #kernel-hw-row, #mesa-hw-row, #nvidia-hw-row');
                    const blRow = vizRow?.querySelector('[id$="-baseline"]')?.closest('.baseline-row');
                    const isDelta = val === 'delta';
                    if (hwRow) hwRow.style.display = isDelta ? '' : 'none';
                    if (blRow) blRow.style.display = isDelta ? '' : 'none';
                    if (isAverageChart) {
                        if (toggle) toggle.style.display = isDelta ? 'none' : '';
                        renderAverageChart(type);
                    } else if (isDelta) {
                        if (!modelSelection[type]) {
                            if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
                        } else {
                            renderSoftwareDeltaChart(type);
                        }
                    } else {
                        chartVizState[type].normalize = val === 'normalized';
                        const data = getActiveSoftwareData(type);
                        if (!data || !document.getElementById(chartId)) return;
                        if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
                        chartPageState[type] = 0;
                        if (chartVizState[type].normalize) {
                            renderHardwareComparisonBars(chartId, computeNormalizedData(data));
                        } else {
                            renderHardwareComparisonBars(chartId, data);
                        }
                    }
                });
            });
        }

        if (toggle) {
            const cb = toggle.querySelector('.chart-toggle-cb');
            if (cb) {
                cb.checked = chartVizState[type].normalize;
                cb.addEventListener('change', () => {
                    chartVizState[type].normalize = cb.checked;
                    if (isAverageChart) {
                        renderAverageChart(type);
                    } else {
                        const vs = chartVizState[type];
                        if (vs.mode === 'delta') {
                            if (!modelSelection[type] || modelSelection[type].length === 0) {
                                if (!openModelSelector(type)) {
                                    const data = getActiveSoftwareData(type);
                                    if (data && document.getElementById(chartId)) {
                                        if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
                                        chartPageState[type] = 0;
                                        renderHardwareComparisonBars(chartId, data);
                                    }
                                }
                            } else {
                                renderSoftwareDeltaChart(type);
                            }
                        } else {
                            const data = getActiveSoftwareData(type);
                            if (!data || !document.getElementById(chartId)) return;
                            if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
                            chartPageState[type] = 0;
                            if (vs.normalize) {
                                renderHardwareComparisonBars(chartId, computeNormalizedData(data));
                            } else {
                                renderHardwareComparisonBars(chartId, data);
                            }
                        }
                    }
                });
            }
        }

        const groupingGroup = document.getElementById(`${type}-grouping`);
        if (groupingGroup && chartVizState[type].familyMode !== undefined) {
            groupingGroup.querySelectorAll('.chart-mode-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    groupingGroup.querySelectorAll('.chart-mode-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    chartVizState[type].familyMode = btn.dataset.value === 'family';
                    const data = getActiveSoftwareData(type);
                    if (!data || !document.getElementById(chartId)) return;
                    if (chartInstances[chartId]) { chartInstances[chartId].destroy(); delete chartInstances[chartId]; }
                    chartPageState[type] = 0;
                    const vs = chartVizState[type];
                    if (vs.mode === 'delta') {
                        if (modelSelection[type]) renderSoftwareDeltaChart(type);
                    } else if (vs.normalize) {
                        renderHardwareComparisonBars(chartId, computeNormalizedData(data));
                    } else {
                        renderHardwareComparisonBars(chartId, data);
                    }
                    populateBaselineSelects();
                });
            });
        }
    });
    ['mesa', 'nvidia', 'kernel', 'os'].forEach(type => {
        const modeEl = document.getElementById(VIZ_CHART_IDS[type].mode);
        if (!modeEl) return;
        const vizRow = modeEl.closest('.chart-viz-row');
        const hwRow = vizRow?.querySelector('[id$="-hw-row"]');
        const blRow = vizRow?.querySelector('[id$="-baseline"]')?.closest('.baseline-row');
        const toggleLabel = document.getElementById(VIZ_CHART_IDS[type].toggle);
        const isDefaultDelta = chartVizState[type].mode === 'delta';
        if (hwRow) hwRow.style.display = isDefaultDelta ? '' : 'none';
        if (blRow) blRow.style.display = isDefaultDelta ? '' : 'none';
        if (toggleLabel) toggleLabel.style.display = isDefaultDelta ? 'none' : '';
    });
}

// Setup Events (search, filter, sort, sync)
function setupEventListeners() {
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', fetchData);
    document.getElementById('search-input').addEventListener('input', handleFilterChange);
    document.getElementById('os-filter').addEventListener('change', handleFilterChange);
    document.getElementById('cpu-filter').addEventListener('change', handleFilterChange);
    document.getElementById('gpu-filter').addEventListener('change', handleFilterChange);
    document.getElementById('ram-filter').addEventListener('change', handleFilterChange);
    document.getElementById('vram-filter').addEventListener('change', handleFilterChange);
    document.getElementById('arch-filter').addEventListener('change', handleFilterChange);
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', clearAllLeaderboardFilters);
    const copyFilterLinkBtn = document.getElementById('copy-filter-link-btn');
    if (copyFilterLinkBtn) {
        copyFilterLinkBtn.addEventListener('click', () => {
            copyShareLink(window.location.href, copyFilterLinkBtn, 'Copy link');
        });
    }

    // Global normalize: drives every chart, per-chart toggles still override afterwards.
    const normalizeAllCb = document.getElementById('normalize-all-cb');
    if (normalizeAllCb) {
        normalizeAllCb.addEventListener('change', () => {
            const on = normalizeAllCb.checked;
            document.querySelectorAll('.chart-toggle-wrap[data-chart] .chart-toggle-cb').forEach(cb => {
                cb.checked = on;
                const wrap = cb.closest('.chart-toggle-wrap');
                if (wrap && wrap.dataset.chart) chartNorm[wrap.dataset.chart] = on;
            });
            Object.keys(chartVizState).forEach(type => {
                chartVizState[type].normalize = on;
                const toggle = document.getElementById(VIZ_CHART_IDS[type]?.toggle);
                const cb = toggle?.querySelector('.chart-toggle-cb');
                if (cb) cb.checked = on;

                if (type === 'mesa' || type === 'nvidia' || type === 'kernel' || type === 'os') {
                    const nextMode = on ? 'normalized' : 'absolute';
                    if (on || chartVizState[type].mode === 'normalized') {
                        chartVizState[type].mode = nextMode;
                        const modeEl = document.getElementById(VIZ_CHART_IDS[type]?.mode);
                        if (modeEl) {
                            modeEl.querySelectorAll('.chart-mode-btn').forEach(b => {
                                b.classList.toggle('active', b.dataset.value === nextMode);
                            });
                            const vizRow = modeEl.closest('.chart-viz-row');
                            const hwRow = vizRow?.querySelector('[id$="-hw-row"]');
                            const blRow = vizRow?.querySelector('[id$="-baseline"]')?.closest('.baseline-row');
                            if (hwRow) hwRow.style.display = 'none';
                            if (blRow) blRow.style.display = 'none';
                        }
                    }
                }
            });
            renderCharts();
            PILL_STATE.rendered.performance = true;
            if (document.getElementById('osHardwareScatterChart')) renderSoftwareCharts();
            ['cpuAverage', 'gpuAverage'].forEach(t => {
                const cfg = typeof AVERAGE_CHART_CONFIG !== 'undefined' && AVERAGE_CHART_CONFIG[t];
                if (cfg && document.getElementById(cfg.chartId)) renderAverageChart(t);
            });
        });
    }
    
    // Sort columns
    const headers = document.querySelectorAll('#leaderboard-table th.sortable');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const column = header.getAttribute('data-sort');
            handleSort(column);
        });
    });

    // Leaderboard grouping toggle (Best per Contributor vs All Runs)
    const groupingGroup = document.getElementById('lb-grouping-group');
    if (groupingGroup) {
        groupingGroup.querySelectorAll('.chart-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.dataset.value || 'best';
                if (val === leaderboardGrouping) return;
                setLeaderboardGrouping(val);
                handleFilterChange(true);
            });
        });
    }

    // Newest-first sort toggle
    document.getElementById('sort-newest-btn')?.addEventListener('click', applyNewestSort);

    // Pagination controls
    document.getElementById('lb-prev-btn')?.addEventListener('click', () => {
        if (leaderboardPage > 1) {
            leaderboardPage--;
            renderTable();
            document.getElementById('leaderboard-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
    document.getElementById('lb-next-btn')?.addEventListener('click', () => {
        const totalPages = Math.max(1, Math.ceil(filteredData.length / LEADERBOARD_PAGE_SIZE));
        if (leaderboardPage < totalPages) {
            leaderboardPage++;
            renderTable();
            document.getElementById('leaderboard-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    // Clear pinned baseline
    document.getElementById('clear-pinned-baseline-btn')?.addEventListener('click', () => {
        pinnedBaselineRow = null;
        renderTable();
    });

    // Compare Your Hardware autocompletes & filter button
    setupMyHardwareAutocompletes();
    document.getElementById('my-hw-filter-btn')?.addEventListener('click', () => {
        const myRun = myHardwareSelection.run;
        if (!myRun) return;
        leaderboardHardwareFilter = null;
        leaderboardRunFilter = null;
        leaderboardUserFilter = null;
        const searchInput = document.getElementById('search-input');
        const cpuFilter = document.getElementById('cpu-filter');
        const gpuFilter = document.getElementById('gpu-filter');
        if (searchInput) searchInput.value = (myRun.clientId && myRun.clientId !== 'N/D') ? myRun.clientId : (myRun.user || '');
        if (cpuFilter) cpuFilter.value = '';
        if (gpuFilter) gpuFilter.value = '';
        setLeaderboardGrouping('all');
        currentSort = { column: 'date', direction: 'desc' };
        handleFilterChange();
        document.getElementById('leaderboard-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Toggle filters button on mobile
    const toggleFiltersBtn = document.getElementById('toggle-filters-btn');
    const filtersWrapper = document.querySelector('.leaderboard-filters');
    if (toggleFiltersBtn && filtersWrapper) {
        toggleFiltersBtn.addEventListener('click', () => {
            filtersWrapper.classList.toggle('filters-expanded');
            const isExpanded = filtersWrapper.classList.contains('filters-expanded');
            toggleFiltersBtn.classList.toggle('btn-primary', isExpanded);
            toggleFiltersBtn.classList.toggle('btn-secondary', !isExpanded);
        });
    }

    document.addEventListener('change', (e) => {
        const cb = e.target.closest('.chart-toggle-cb');
        if (!cb) return;
        const wrap = cb.closest('.chart-toggle-wrap');
        if (!wrap || !wrap.dataset.chart) return;
        chartNorm[wrap.dataset.chart] = cb.checked;
        renderCharts();
        PILL_STATE.rendered.performance = true;
    });
}

// Fetch Google Sheets Data using JSONP to bypass CORS restrictions
function fetchGoogleSheetDataJSONP() {
    return new Promise((resolve, reject) => {
        const callbackName = "gvizCallback_" + Math.round(Math.random() * 1000000);
        // Extracts the spreadsheet ID from SPREADSHEET_URL or uses the hardcoded ID
        const spreadsheetId = "1nlMgeW0ZFmtwwT3hty8JAFT3sM0SNhMpc24mH3In9zI";
        const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=responseHandler:${callbackName}`;
        
        const script = document.createElement('script');
        script.src = url;
        script.id = callbackName;
        
        // Timeout handling (10 seconds)
        const timeoutId = setTimeout(() => {
            cleanup();
            reject(new Error("Timeout loading Google Sheets data"));
        }, 10000);
        
        function cleanup() {
            clearTimeout(timeoutId);
            const el = document.getElementById(callbackName);
            if (el) el.remove();
            delete window[callbackName];
        }
        
        window[callbackName] = function(data) {
            cleanup();
            resolve(data);
        };
        
        script.onerror = function(err) {
            cleanup();
            reject(err);
        };
        
        document.head.appendChild(script);
    });
}

// Resolve known SoCs whose CPU string is reported as Unknown/N/D
function resolveUnknownCpu(cpuVal, gpuVal, kernelVal) {
    if (/^(?:unknown(?:\s+cpu)?|n\/d)$/i.test((cpuVal || '').trim())) {
        if (/rtx\s+spark\s+n1x/i.test(gpuVal || '') || /\.n1x\./i.test(kernelVal || '')) {
            return 'NVIDIA N1X';
        }
    }
    return cpuVal;
}

// Process data from Google Sheets Visualization API JSON response
function processGvizData(jsonResponse) {
    if (!jsonResponse || !jsonResponse.table || !jsonResponse.table.rows) {
        throw new Error("Invalid format from Google Sheets API");
    }
    
    const rows = jsonResponse.table.rows;
    benchmarkData = rows.map(row => {
        if (!row || !row.c || row.c.length < 5) return null;
        
        const getVal = (idx) => {
            const cell = row.c[idx];
            return cell ? cell.v : null;
        };
        
        const getFormattedVal = (idx) => {
            const cell = row.c[idx];
            if (!cell) return null;
            return cell.f !== undefined ? cell.f : cell.v;
        };
        
        const mainScore = cleanNumber(getVal(8));
        const cpuSingle = cleanNumber(getVal(9));
        const cpuMulti = cleanNumber(getVal(10));
        const gpuScore = cleanNumber(getVal(11));
        
        if (mainScore === null && cpuSingle === null && cpuMulti === null && gpuScore === null) {
            return null;
        }
        
        let cpuVal = getVal(1) || 'Unknown CPU';
        cpuVal = cpuVal.replace(/\s+(w\/|with) Radeon.*/i, '').trim();
        if (cpuVal.trim() === 'Custom APU 0405') {
            cpuVal = 'Steam Deck';
        } else if (cpuVal.trim() === 'Custom APU 0932') {
            cpuVal = 'Steam Deck OLED';
        } else if (/^(?:AMD\s+)?Custom(?:\s+CPU)?\s+1772$/i.test(cpuVal.trim())) {
            cpuVal = 'Steam Machine';
        }
        
        let gpuVal = getVal(3) || 'Unknown GPU';
        if (gpuVal.trim() === 'Graphics') {
            gpuVal = 'Radeon Graphics';
        } else if (gpuVal.trim() === 'AMD Custom GPU 0405') {
            gpuVal = 'Steam Deck';
        } else if (gpuVal.trim() === 'AMD Custom GPU 0932') {
            gpuVal = 'Steam Deck OLED';
        } else if (/intel.*?\barc.*?\b([ab]\d{3})\b/i.test(gpuVal)) {
            const modelMatch = gpuVal.match(/\b([ab]\d{3})\b/i);
            gpuVal = `Arc ${modelMatch[1].toUpperCase()}`;
        }
        
        if (gpuVal.trim() === 'Radeon RX Vega' || gpuVal.trim() === 'Vega 8 Graphics') {
            gpuVal = 'AMD Vega';
        } else if (gpuVal.trim() === 'RX 580') {
            gpuVal = 'RX 580 Series';
        }

        cpuVal = resolveUnknownCpu(cpuVal, gpuVal, getVal(6));
        
        return {
            user: getVal(0) || 'Anonymous',
            cpu: cpuVal,
            ram: getVal(2) || 'N/D',
            gpu: gpuVal,
            vram: getVal(4) || 'N/D',
            driver: getVal(5) || 'N/D',
            vulkanDriver: getVal(21) || 'N/D',
            kernel: getVal(6) || 'N/D',
            os: getVal(7) || 'Linux',
            mainScore: mainScore,
            cpuSingle: cpuSingle,
            cpuMulti: cpuMulti,
            gpuScore: gpuScore,
            dateTime: normalizeDate(getFormattedVal(12)),
            clientId: getVal(13) || 'N/D',
            architecture: getVal(14) || 'N/D',
            packageType: getVal(15) || 'N/D',
            productName: getVal(17) || 'N/D',
            displayServer: getVal(18) || 'N/D',
            desktop: getVal(19) || 'N/D',
            storageType: getVal(20) || 'N/D',
            cpuMaxTemp: cleanNumber(getVal(22)),
            cpuTempDelta: cleanNumber(getVal(23)),
            gpuMaxTemp: cleanNumber(getVal(24)),
            gpuTempDelta: cleanNumber(getVal(25)),
            cpuMaxFreq: cleanNumber(getVal(27)),
            gpuMaxFreq: cleanNumber(getVal(28)),
            cpuMaxPower: cleanNumber(getVal(29)),
            gpuMaxPower: cleanNumber(getVal(30)),
            goverlayVersion: normalizeGoverlayVersion(getFormattedVal(31)),
            gpuRt: cleanNumber(getVal(32))
        };
    }).filter(row => row !== null).map(fillMissingPower);
    
    if (benchmarkData.length === 0) {
        throw new Error("No benchmark records found in Google Sheets");
    }
    
    buildEstimatorIndex();
    populateFilters();
    handleFilterChange(false);
    renderOverviewStats();
    renderCharts();
    PILL_STATE.rendered.performance = true;
}

// Fetch Google Sheet Data
async function fetchData() {
    resetCompareState(false);
    showLoading();
    setSyncStatus('syncing', 'Syncing...');
    
    try {
        const data = await fetchGoogleSheetDataJSONP();
        processGvizData(data);
        setSyncStatus('success', 'Synced (Real-time)');
        hideStatusBanner();
    } catch (e) {
        console.error("Direct JSONP fetch failed, using fallback static data...", e);
        processCSVData(FALLBACK_CSV);
        setSyncStatus('warning', 'Using Fallback Data');
        showStatusBanner('Live data is unavailable right now — showing a cached dataset.', 'warning');
    }
}

// Helper to update sync/refresh button visual state
function setSyncStatus(type, message) {
    const btn = document.getElementById('refresh-btn');
    if (!btn) return;
    const oldIcon = btn.querySelector('i, svg');
    const text = btn.querySelector('span');
    
    // Recreate a clean <i> tag for Lucide (since Lucide replaces it with an <svg> tag)
    const icon = document.createElement('i');
    if (oldIcon) {
        btn.replaceChild(icon, oldIcon);
    } else {
        btn.insertBefore(icon, text);
    }
    
    // Reset classes
    btn.className = 'btn';
    btn.removeAttribute('style'); // reset warning border if set
    
    if (type === 'syncing') {
        btn.classList.add('btn-secondary');
        icon.setAttribute('data-lucide', 'refresh-cw');
        icon.classList.add('spin');
        text.textContent = message;
    } else if (type === 'success') {
        btn.classList.add('btn-primary');
        icon.setAttribute('data-lucide', 'check');
        text.textContent = message;
        setTimeout(() => {
            text.textContent = 'Sync Data';
            // Restore refresh icon on timeout
            const finalIcon = document.createElement('i');
            finalIcon.setAttribute('data-lucide', 'refresh-cw');
            const currentIcon = btn.querySelector('i, svg');
            if (currentIcon) {
                btn.replaceChild(finalIcon, currentIcon);
            }
            lucide.createIcons();
        }, 3000);
    } else {
        btn.classList.add('btn-secondary');
        btn.style.border = '1px solid var(--warning)';
        icon.setAttribute('data-lucide', 'alert-circle');
        text.textContent = message;
    }
    
    lucide.createIcons();
}

// ─── Feedback: status banner & toast ───

function showStatusBanner(message, level) {
    const banner = document.getElementById('status-banner');
    const text = document.getElementById('status-banner-text');
    if (!banner || !text) return;
    text.textContent = message;
    banner.classList.remove('warning', 'info');
    banner.classList.add(level || 'warning');
    banner.hidden = false;
    if (window.lucide) lucide.createIcons();
}

function hideStatusBanner() {
    const banner = document.getElementById('status-banner');
    if (banner) banner.hidden = true;
}

let toastTimer = null;
function showToast(message, level) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('success', 'error', 'warning');
    toast.classList.add(level || 'success', 'visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 4000);
}

function initFeedbackUI() {
    const close = document.getElementById('status-banner-close');
    if (close) close.addEventListener('click', hideStatusBanner);
}

// Show loader in table using animated skeletons
function showLoading() {
    const tbody = document.getElementById('leaderboard-body');
    let skeletonHtml = '';
    
    for (let i = 0; i < 5; i++) {
        skeletonHtml += `
            <tr class="table-skeleton-row">
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell"></div></td>
                <td><div class="table-skeleton-cell"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell medium"></div></td>
                <td><div class="table-skeleton-cell medium"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell short"></div></td>
                <td><div class="table-skeleton-cell"></div></td>
            </tr>
        `;
    }
    tbody.innerHTML = skeletonHtml;
}

// Safe numeric cleaner
function cleanNumber(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'number') return val;
    const cleanStr = String(val).replace(/"/g, '').replace(/,/g, '').trim();
    if (cleanStr === 'N/D' || cleanStr === 'N/A' || cleanStr === '') return null;
    const num = Number(cleanStr);
    return isNaN(num) ? null : num;
}

// Static max-power lookup (approximate TDP/PPT, watts) for rows without a power
// reading. Keeps the offline FALLBACK_CSV and older/partial submissions usable
// in the Pts / W charts. Only models present in the cached fallback dataset
// need entries.
const POWER_LOOKUP = {
    cpu: {
        'Ryzen 7 9800X3D': 162,
        'Ryzen 7 7800X3D': 120,
        'AMD Ryzen 7 7800X3D': 120,
        'Ryzen 7 5800X3D 8-Core': 120,
        'AMD Ryzen 7 5800x3d': 120,
        'AMD Ryzen 9 9950X3D': 200,
        'Ryzen 9 9950X3D': 200,
        'Ryzen 9 9950X3D 16-Core': 200,
        'i7-4790K @ 4.00GHz': 88,
        'Ryzen 7 5800X 8-Core': 142,
        'Ryzen 7 9700X 8-Core': 105,
        '12th Gen i5-12400F': 117,
        'Ryzen 9 7950X3D 16-Core': 162,
        'RYZEN AI MAX+ 395 w/ Radeon 8060S': 120,
        'i5-14600KF': 181,
        'Ryzen 9 5900X 12-Core': 142,
        'Ryzen 7 5700X 8-Core': 76,
        'i7-9700K @ 3.60GHz': 95,
        'Ryzen 5 3600 6-Core': 88,
        'Ryzen 5 5600G with Radeon Graphics': 65,
        'i7-2600K @ 3.40GHz': 95,
        '11th Gen i5-11400H @ 2.70GHz': 95,
        'Ryzen 5 5600 6-Core': 65,
        'AMD Ryzen 5 5600 6-Core': 65
    },
    gpu: {
        'RX 9070 XT': 304,
        'RX 7900 XTX': 355,
        'RTX 5070 Ti': 300,
        'RX 9070': 220,
        'RX 580': 185,
        'RTX 5070': 250,
        'RX 6750 XT': 250,
        'RX 9060 XT': 160,
        'RX 7800 XT': 263,
        'RTX 4090': 450,
        'RX 6800': 250,
        'RTX 3060 Ti': 200,
        'RTX 3050 Laptop GPU': 75,
        'Graphics': 15
    }
};

function fillMissingPower(row) {
    if ((row.cpuMaxPower === null || row.cpuMaxPower === 0) && POWER_LOOKUP.cpu[row.cpu]) {
        row.cpuMaxPower = POWER_LOOKUP.cpu[row.cpu];
    }
    if ((row.gpuMaxPower === null || row.gpuMaxPower === 0) && POWER_LOOKUP.gpu[row.gpu]) {
        row.gpuMaxPower = POWER_LOOKUP.gpu[row.gpu];
    }
    return row;
}


// Process CSV content
function processCSVData(csvText) {
    const parsed = parseCSV(csvText);
    if (parsed.length <= 1) {
        showError('No records found in CSV file.');
        return;
    }
    
    // Map headers to column index
    // Expected headers: Origem / Usuário,CPU,RAM,GPU,VRAM,Driver,Kernel,Operating System,Main Score,CPU Single,CPU Multi,GPU Score,Date/Time
    const headers = parsed[0].map(h => h.toLowerCase().trim());
    
    const dataRows = parsed.slice(1);
    benchmarkData = dataRows.map(row => {
        if (row.length < 5) return null; // skip malformed lines
        
        let cpuVal = row[1] || 'Unknown CPU';
        cpuVal = cpuVal.replace(/\s+(w\/|with) Radeon.*/i, '').trim();
        if (cpuVal.trim() === 'Custom APU 0405') {
            cpuVal = 'Steam Deck';
        } else if (cpuVal.trim() === 'Custom APU 0932') {
            cpuVal = 'Steam Deck OLED';
        } else if (/^(?:AMD\s+)?Custom(?:\s+CPU)?\s+1772$/i.test(cpuVal.trim())) {
            cpuVal = 'Steam Machine';
        }
        
        let gpuVal = row[3] || 'Unknown GPU';
        if (gpuVal.trim() === 'Graphics') {
            gpuVal = 'Radeon Graphics';
        } else if (gpuVal.trim() === 'AMD Custom GPU 0405') {
            gpuVal = 'Steam Deck';
        } else if (gpuVal.trim() === 'AMD Custom GPU 0932') {
            gpuVal = 'Steam Deck OLED';
        } else if (/intel.*?\barc.*?\b([ab]\d{3})\b/i.test(gpuVal)) {
            const modelMatch = gpuVal.match(/\b([ab]\d{3})\b/i);
            gpuVal = `Arc ${modelMatch[1].toUpperCase()}`;
        }
        
        if (gpuVal.trim() === 'Radeon RX Vega' || gpuVal.trim() === 'Vega 8 Graphics') {
            gpuVal = 'AMD Vega';
        } else if (gpuVal.trim() === 'RX 580') {
            gpuVal = 'RX 580 Series';
        }

        cpuVal = resolveUnknownCpu(cpuVal, gpuVal, row[6]);
        
        return {
            user: row[0] || 'Anonymous',
            cpu: cpuVal,
            ram: row[2] || 'N/D',
            gpu: gpuVal,
            vram: row[4] || 'N/D',
            driver: row[5] || 'N/D',
            vulkanDriver: row[21] || 'N/D',
            kernel: row[6] || 'N/D',
            os: row[7] || 'Linux',
            mainScore: cleanNumber(row[8]),
            cpuSingle: cleanNumber(row[9]),
            cpuMulti: cleanNumber(row[10]),
            gpuScore: cleanNumber(row[11]),
            dateTime: normalizeDate(row[12]),
            clientId: row[13] || 'N/D',
            architecture: row[14] || 'N/D',
            packageType: row[15] || 'N/D',
            productName: row[17] || 'N/D',
            displayServer: row[18] || 'N/D',
            desktop: row[19] || 'N/D',
            storageType: row[20] || 'N/D',
            cpuMaxTemp: cleanNumber(row[22]),
            cpuTempDelta: cleanNumber(row[23]),
            gpuMaxTemp: cleanNumber(row[24]),
            gpuTempDelta: cleanNumber(row[25]),
            cpuMaxFreq: cleanNumber(row[27]),
            gpuMaxFreq: cleanNumber(row[28]),
            cpuMaxPower: cleanNumber(row[29]),
            gpuMaxPower: cleanNumber(row[30]),
            goverlayVersion: normalizeGoverlayVersion(row[31]),
            gpuRt: cleanNumber(row[32])
        };
    }).filter(row => row !== null && (row.mainScore !== null || row.cpuSingle !== null || row.cpuMulti !== null || row.gpuScore !== null)).map(fillMissingPower);
    
    // Set up unique Dropdown Filter options
    buildEstimatorIndex();
    populateFilters();
    
    // Initial Filter & Sort (respects URL filters and default grouping)
    handleFilterChange(false);
    
    // Render Dashboard
    renderOverviewStats();
    renderCharts();
    PILL_STATE.rendered.performance = true;
}

// Parses standard CSV string correctly handling encapsulated quotes with commas
function parseCSV(text) {
    const lines = text.split(/\r?\n/);
    const result = [];
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const cells = [];
        let inQuotes = false;
        let currentCell = '';
        
        for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                cells.push(currentCell.trim());
                currentCell = '';
            } else {
                currentCell += char;
            }
        }
        cells.push(currentCell.trim());
        result.push(cells);
    }
    return result;
}

// Numeric parser for RAM/VRAM capacity strings to support numeric sorting
function parseGB(sizeStr) {
    if (!sizeStr) return 0;
    const cleanStr = sizeStr.toString().trim().toUpperCase();
    if (cleanStr === 'N/D' || cleanStr === '') return 0;
    
    // Extract the numeric part and the unit
    const numMatch = cleanStr.match(/^([0-9]+(?:\.[0-9]+)?)\s*([A-Z]*)/);
    if (!numMatch) return 0;
    
    const value = parseFloat(numMatch[1]);
    const unit = numMatch[2];
    
    if (unit.startsWith('M')) {
        // Megabytes to Gigabytes
        return value / 1024;
    } else if (unit.startsWith('T')) {
        // Terabytes to Gigabytes
        return value * 1024;
    } else {
        // Defaults to GB (Gigabytes)
        return value;
    }
}

// Populate Dropdown Filters (OS, CPU, GPU, RAM, VRAM)
function getCpuArchitectureFamily(row) {
    const raw = String(row?.architecture || '').trim();
    const lower = raw.toLowerCase();
    if (!lower || lower === 'n/d') return '';
    if (/^(x86_64|amd64|i[3456]86|x86)/.test(lower)) return 'x86';
    if (/^(aarch64|arm64|arm)/.test(lower)) return 'ARM';
    if (/^riscv/.test(lower)) return 'RISC-V';
    if (/^loongarch/.test(lower)) return 'LoongArch';
    if (/^(ppc|powerpc)/.test(lower)) return 'PowerPC';
    return raw;
}

function populateFilters() {
    const osFilter = document.getElementById('os-filter');
    const cpuFilter = document.getElementById('cpu-filter');
    const gpuFilter = document.getElementById('gpu-filter');
    const ramFilter = document.getElementById('ram-filter');
    const vramFilter = document.getElementById('vram-filter');
    const archFilter = document.getElementById('arch-filter');
    
    // Save current selected values
    const osSelected = osFilter.value;
    const cpuSelected = cpuFilter.value;
    const gpuSelected = gpuFilter.value;
    const ramSelected = ramFilter.value;
    const vramSelected = vramFilter.value;
    const archSelected = archFilter.value;
    
    const osList = new Set();
    const cpuList = new Set();
    const gpuList = new Set();
    const ramList = new Set();
    const vramList = new Set();
    const archList = new Set();
    
    benchmarkData.forEach(row => {
        if (row.os && row.os.trim() !== '' && row.os !== 'N/D') {
            osList.add(row.os.trim());
        }
        if (row.cpu && row.cpu.trim() !== '' && row.cpu !== 'N/D') {
            cpuList.add(row.cpu.trim());
        }
        if (row.gpu && row.gpu.trim() !== '' && row.gpu !== 'N/D') {
            gpuList.add(row.gpu.trim());
        }
        if (row.ram && row.ram.trim() !== '' && row.ram !== 'N/D') {
            ramList.add(row.ram.trim());
        }
        if (row.vram && row.vram.trim() !== '' && row.vram !== 'N/D') {
            vramList.add(row.vram.trim());
        }
        const archFamily = getCpuArchitectureFamily(row);
        if (archFamily) {
            archList.add(archFamily);
        }
    });
    
    // 1. Populate OS
    osFilter.innerHTML = '<option value="">All OS</option>';
    Array.from(osList).sort().forEach(os => {
        const option = document.createElement('option');
        option.value = os;
        option.textContent = os;
        osFilter.appendChild(option);
    });
    if (osList.has(osSelected)) {
        osFilter.value = osSelected;
    }
    
    // 2. Populate CPU
    cpuFilter.innerHTML = '<option value="">All CPU Models</option>';
    Array.from(cpuList).sort().forEach(cpu => {
        const option = document.createElement('option');
        option.value = cpu;
        option.textContent = cpu;
        cpuFilter.appendChild(option);
    });
    if (cpuList.has(cpuSelected)) {
        cpuFilter.value = cpuSelected;
    }
    
    // 3. Populate GPU
    gpuFilter.innerHTML = '<option value="">All GPU Models</option>';
    Array.from(gpuList).sort().forEach(gpu => {
        const option = document.createElement('option');
        option.value = gpu;
        option.textContent = gpu;
        gpuFilter.appendChild(option);
    });
    if (gpuList.has(gpuSelected)) {
        gpuFilter.value = gpuSelected;
    }
    
    // 4. Populate RAM (Numeric Sort)
    ramFilter.innerHTML = '<option value="">All RAM</option>';
    Array.from(ramList).sort((a, b) => parseGB(a) - parseGB(b)).forEach(ram => {
        const option = document.createElement('option');
        option.value = ram;
        option.textContent = ram;
        ramFilter.appendChild(option);
    });
    if (ramList.has(ramSelected)) {
        ramFilter.value = ramSelected;
    }
    
    // 5. Populate VRAM (Numeric Sort)
    vramFilter.innerHTML = '<option value="">All VRAM</option>';
    Array.from(vramList).sort((a, b) => parseGB(a) - parseGB(b)).forEach(vram => {
        const option = document.createElement('option');
        option.value = vram;
        option.textContent = vram;
        vramFilter.appendChild(option);
    });
    if (vramList.has(vramSelected)) {
        vramFilter.value = vramSelected;
    }
    
    // 6. Populate CPU Architecture
    archFilter.innerHTML = '<option value="">All Arch</option>';
    const archOrder = ['x86', 'ARM', 'RISC-V', 'LoongArch', 'PowerPC'];
    Array.from(archList).sort((a, b) => {
        const ia = archOrder.indexOf(a);
        const ib = archOrder.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.localeCompare(b);
    }).forEach(arch => {
        const option = document.createElement('option');
        option.value = arch;
        option.textContent = arch;
        archFilter.appendChild(option);
    });
    if (archList.has(archSelected)) {
        archFilter.value = archSelected;
    }
    
    populateMyHardwareSelects(cpuList, gpuList);
    renderMyHardwareSummary();

    // Initialize filters from URL query parameters
    initUrlFilters();
}

let myHardwareSelection = { run: null };

function setupSearchableDropdown({ inputId, dropdownId, clearId, getMatches, onSelect, onClear }) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    const clearBtn = document.getElementById(clearId);
    if (!input || !dropdown) return;

    const setExpanded = (open) => {
        if (input.hasAttribute('role')) input.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    const renderList = () => {
        const q = input.value.trim().toLowerCase();
        const matches = getMatches(q).slice(0, 40);
        if (clearBtn) clearBtn.hidden = input.value.length === 0;
        if (!matches.length) {
            dropdown.hidden = true;
            setExpanded(false);
            return;
        }
        dropdown.innerHTML = '';
        matches.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hw-dropdown-item';
            btn.setAttribute('role', 'option');
            btn.innerHTML = `<span>${escapeFilterHtml(item.label)}</span>${item.sub ? `<span class="hw-dropdown-sub">${escapeFilterHtml(item.sub)}</span>` : ''}`;
            const choose = () => {
                input.value = item.displayValue || item.label;
                if (clearBtn) clearBtn.hidden = false;
                dropdown.hidden = true;
                setExpanded(false);
                onSelect(item.value);
            };
            btn.addEventListener('mousedown', (e) => { e.preventDefault(); });
            btn.addEventListener('click', choose);
            dropdown.appendChild(btn);
        });
        dropdown.hidden = false;
        setExpanded(true);
    };

    input.addEventListener('focus', renderList);
    input.addEventListener('input', () => {
        if (!input.value.trim()) onClear();
        renderList();
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dropdown.hidden = true;
            setExpanded(false);
            return;
        }
        if (e.key === 'ArrowDown' && !dropdown.hidden) {
            const first = dropdown.querySelector('.hw-dropdown-item');
            if (first) {
                e.preventDefault();
                first.focus();
            }
            return;
        }
        if (e.key === 'Enter' && !dropdown.hidden) {
            const first = dropdown.querySelector('.hw-dropdown-item');
            if (first) {
                e.preventDefault();
                first.click();
            }
        }
    });
    dropdown.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        const items = Array.prototype.slice.call(dropdown.querySelectorAll('.hw-dropdown-item'));
        const idx = items.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        const next = e.key === 'ArrowDown'
            ? items[Math.min(items.length - 1, idx + 1)]
            : items[Math.max(0, idx - 1)];
        if (next) next.focus();
    });
    input.addEventListener('blur', () => {
        setTimeout(() => {
            dropdown.hidden = true;
            setExpanded(false);
        }, 120);
    });
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            clearBtn.hidden = true;
            dropdown.hidden = true;
            setExpanded(false);
            onClear();
            input.focus();
        });
    }
}

function setupMyHardwareAutocompletes() {
    setupSearchableDropdown({
        inputId: 'my-run-input',
        dropdownId: 'my-run-dropdown',
        clearId: 'my-run-clear',
        getMatches: (q) => {
            if (!q) return [];
            return benchmarkData
                .filter(r => {
                    const user = (r.user || '').toLowerCase();
                    const cid = (r.clientId || '').toLowerCase();
                    return user.includes(q) || cid.includes(q);
                })
                .sort((a, b) => {
                    const da = parseDate(a.dateTime);
                    const db = parseDate(b.dateTime);
                    const ta = da ? da.getTime() : 0;
                    const tb = db ? db.getTime() : 0;
                    return tb - ta || (b.mainScore || 0) - (a.mainScore || 0);
                })
                .map(r => {
                    const name = getDisplayName(r);
                    const scoreStr = r.mainScore ? `Main ${r.mainScore.toLocaleString()}` : 'N/D';
                    const cidShort = r.clientId && r.clientId !== 'N/D' ? r.clientId.slice(0, 12) : 'N/D';
                    return {
                        label: `${name} · ${scoreStr}`,
                        sub: `${r.cpu} + ${r.gpu} · ID: ${cidShort} · ${r.dateTime || ''}`,
                        displayValue: `${name} (${cidShort}) · ${r.cpu} + ${r.gpu}`,
                        value: r
                    };
                });
        },
        onSelect: (run) => {
            const prevRun = myHardwareSelection.run;
            myHardwareSelection.run = run;
            pinnedBaselineRow = run;

            // Add selected run to compare selection as baseline so checking another row compares directly
            compareState.active = true;
            if (prevRun && prevRun !== run) {
                compareState.selection = compareState.selection.filter(r => r !== prevRun);
            }
            if (!isCompareSelected(run)) {
                if (compareState.selection.length >= COMPARE_MAX_RUNS) {
                    compareState.selection.shift();
                }
                compareState.selection.unshift(run);
            }
            compareState.baseline = run;

            renderMyHardwareSummary();
            updateCompareUI();
            renderTable();
        },
        onClear: () => {
            const prevRun = myHardwareSelection.run;
            myHardwareSelection.run = null;
            if (prevRun && pinnedBaselineRow === prevRun) {
                pinnedBaselineRow = null;
            }
            if (prevRun && isCompareSelected(prevRun)) {
                compareState.selection = compareState.selection.filter(r => r !== prevRun);
                if (compareState.baseline === prevRun) {
                    compareState.baseline = compareState.selection[0] || null;
                }
                if (compareState.selection.length === 0) {
                    compareState.active = false;
                }
            }
            renderMyHardwareSummary();
            updateCompareUI();
            renderTable();
        }
    });
}

function populateMyHardwareSelects() {}

function renderMyHardwareSummary() {
    const myRun = myHardwareSelection.run;
    const filterBtn = document.getElementById('my-hw-filter-btn');
    if (filterBtn) filterBtn.disabled = !myRun;
    updateRunPanelActions();

    const setMetric = (id, pct, sub) => {
        const pctEl = document.getElementById(`${id}-pct`);
        const subEl = document.getElementById(`${id}-sub`);
        if (pctEl) pctEl.textContent = pct;
        if (subEl) subEl.textContent = sub;
    };

    if (!myRun) {
        setMetric('my-hw-main', '—', 'Select a run above');
        setMetric('my-hw-cpu1t', '—', '—');
        setMetric('my-hw-cpumt', '—', '—');
        setMetric('my-hw-gpu', '—', '—');
        return;
    }

    const matching = [myRun];

    const calcStanding = (field, sourceRuns) => {
        const allVals = benchmarkData
            .map(r => r[field])
            .filter(v => typeof v === 'number' && Number.isFinite(v) && v > 0)
            .sort((a, b) => a - b);
        const targetVals = sourceRuns
            .map(r => r[field])
            .filter(v => typeof v === 'number' && Number.isFinite(v) && v > 0);
        if (!allVals.length || !targetVals.length) {
            return { pct: 'N/D', sub: 'No matching runs' };
        }
        const best = Math.max(...targetVals);
        const median = allVals[Math.floor(allVals.length / 2)];
        const belowOrEq = allVals.filter(v => v <= best).length;
        const topPct = Math.max(1, Math.round(100 - (belowOrEq / allVals.length) * 100));
        return {
            pct: `Top ${topPct}%`,
            sub: `Run ${best.toLocaleString()} · Median ${median.toLocaleString()}`
        };
    };

    const mainRes = calcStanding('mainScore', matching);
    const cpu1tRes = calcStanding('cpuSingle', matching);
    const cpuMtRes = calcStanding('cpuMulti', matching);
    const gpuRes = calcStanding('gpuScore', matching);

    setMetric('my-hw-main', mainRes.pct, mainRes.sub);
    setMetric('my-hw-cpu1t', cpu1tRes.pct, cpu1tRes.sub);
    setMetric('my-hw-cpumt', cpuMtRes.pct, cpuMtRes.sub);
    setMetric('my-hw-gpu', gpuRes.pct, gpuRes.sub);
}

// ─── Hardware performance estimator ───
const ESTIMATOR_MAIN_WEIGHTS = { cpuSingle: 0.35, cpuMulti: 0.15, gpu: 0.5 };
const ESTIMATOR_REFERENCE_TIERS = [
    { label: 'High-End Gamer PC', score: 6896 },
    { label: 'Mid-Range Gamer PC', score: 2352 },
    { label: 'PlayStation 5 Pro', score: 2000 },
    { label: 'Entry Gamer PC', score: 1820 },
    { label: 'Steam Machine', score: 1633 },
    { label: 'XBOX Series X', score: 1625 },
    { label: 'PlayStation 5', score: 1412 },
    { label: 'ROG Ally X', score: 1308 },
    { label: 'Nintendo Switch 2', score: 670 },
    { label: 'Steam Deck', score: 606 },
    { label: 'Raspberry Pi 5', score: 400 }
];
const ESTIMATOR_MIN_COMBO_RUNS = 3;
const ESTIMATOR_MIN_RT_RUNS = 3;
const ESTIMATOR_MODE_COPY = {
    run: 'Find your run to see how it ranks across community submissions.',
    estimate: 'Pick a CPU and GPU to estimate a score from real community runs.'
};

let estimatorIndex = null;
let estimatorState = { mode: 'run', cpu: null, gpu: null, ram: '', estimate: null };

function estimatorComboKey(cpu, gpu) {
    return `${cpu}||${gpu}`;
}

function isIntegratedGpu(gpuName) {
    const name = String(gpuName || '').trim();
    if (!name) return false;
    if (/APU\s*\(/i.test(name)) return true;
    if (/^(Steam Deck|Steam Deck OLED|Steam Machine|BC-250)$/i.test(name)) return true;
    if (/^AMD Vega$/i.test(name)) return true;
    if (/^(?:AMD\s+)?(?:Radeon\s+)?(?:6[6-9]0M|7[0-9]0M|8[0-9]0M|610M|620M|630M|640M|740M|750M)$/i.test(name)) return true;
    if (/^(?:UHD|HD|Iris|Iris Xe|Iris Plus|Arc)$/i.test(name)) return true;
    if (/(Mali|Adreno|PowerVR|VideoCore|Immortalis|Maleoon|Apple M\d)/i.test(name)) return true;
    return false;
}

function pushEstimatorSample(map, key, sample) {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(sample);
}

function buildEstimatorIndex() {
    const index = {
        byCombo: new Map(),
        byCpu: new Map(),
        byGpu: new Map(),
        cpuNames: [],
        gpuNames: [],
        rams: []
    };
    const ramSet = new Set();

    benchmarkData.forEach(row => {
        if (row.mainScore === null && row.cpuSingle === null && row.cpuMulti === null && row.gpuScore === null) return;
        const cpu = normalizeCPU(row.cpu);
        const gpu = normalizeGPU(row.gpu);
        if (!cpu || cpu === 'Unknown CPU' || !gpu || gpu === 'Unknown GPU') return;
        const cpuSingle = (typeof row.cpuSingle === 'number' && row.cpuSingle > 0) ? row.cpuSingle : null;
        const cpuMulti = (typeof row.cpuMulti === 'number' && row.cpuMulti > 0) ? row.cpuMulti : null;
        const gpuScore = (typeof row.gpuScore === 'number' && row.gpuScore > 0) ? row.gpuScore : null;
        if (cpuSingle === null || cpuMulti === null || gpuScore === null) return;
        const gpuRt = (typeof row.gpuRt === 'number' && row.gpuRt > 0) ? row.gpuRt : null;
        const ram = (row.ram && row.ram !== 'N/D') ? String(row.ram).trim() : '';

        pushEstimatorSample(index.byCombo, estimatorComboKey(cpu, gpu), {
            cpuSingle, cpuMulti, gpu: gpuScore, rt: gpuRt, ram
        });
        pushEstimatorSample(index.byCpu, cpu, { cpuSingle, cpuMulti });
        pushEstimatorSample(index.byGpu, gpu, { gpu: gpuScore, rt: gpuRt });
        if (ram) ramSet.add(ram);
    });

    index.cpuNames = Array.from(index.byCpu.keys()).sort((a, b) => a.localeCompare(b));
    index.gpuNames = Array.from(index.byGpu.keys()).sort((a, b) => a.localeCompare(b));
    index.rams = Array.from(ramSet).sort((a, b) => parseGB(a) - parseGB(b));

    estimatorIndex = index;
    populateEstimatorSelects();
    refreshEstimatorAfterData();
}

function estimatorPercentile(sortedValues, p) {
    const n = sortedValues.length;
    if (!n) return null;
    if (n === 1) return sortedValues[0];
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    const next = sortedValues[base + 1];
    return next === undefined ? sortedValues[base] : sortedValues[base] + (next - sortedValues[base]) * rest;
}

function summarizeEstimatorValues(values) {
    const sorted = values
        .filter(v => typeof v === 'number' && Number.isFinite(v) && v > 0)
        .sort((a, b) => a - b);
    if (!sorted.length) return null;
    return {
        n: sorted.length,
        median: estimatorPercentile(sorted, 0.5),
        p25: estimatorPercentile(sorted, 0.25),
        p75: estimatorPercentile(sorted, 0.75)
    };
}

function deriveMainScore(cpuSingle, cpuMulti, gpuScore) {
    const w = ESTIMATOR_MAIN_WEIGHTS;
    return Math.round(cpuSingle * w.cpuSingle + cpuMulti * w.cpuMulti + gpuScore * w.gpu);
}

function computeHardwareEstimate(cpu, gpu, ram) {
    if (!estimatorIndex) {
        return { blocked: true, message: 'Community data is still loading. Try again in a moment.' };
    }
    const cpuSamples = estimatorIndex.byCpu.get(cpu);
    const gpuSamples = estimatorIndex.byGpu.get(gpu);
    if (!cpuSamples || !gpuSamples) {
        const missing = !cpuSamples ? 'CPU' : 'GPU';
        return {
            blocked: true,
            message: `No community runs found for this ${missing} yet. Pick another model from the list.`
        };
    }

    const integrated = isIntegratedGpu(gpu);
    let combo = estimatorIndex.byCombo.get(estimatorComboKey(cpu, gpu)) || null;
    let ramApplied = false;
    if (combo && integrated && ram) {
        const filtered = combo.filter(s => s.ram === ram);
        if (filtered.length >= ESTIMATOR_MIN_COMBO_RUNS) {
            combo = filtered;
            ramApplied = true;
        }
    }

    const useCombo = !!combo && combo.length >= ESTIMATOR_MIN_COMBO_RUNS;
    const c1 = summarizeEstimatorValues((useCombo ? combo : cpuSamples).map(s => s.cpuSingle));
    const cm = summarizeEstimatorValues((useCombo ? combo : cpuSamples).map(s => s.cpuMulti));
    const g = summarizeEstimatorValues((useCombo ? combo : gpuSamples).map(s => s.gpu));
    if (!c1 || !cm || !g) {
        return { blocked: true, message: 'Not enough usable samples for this hardware yet.' };
    }

    const rtSource = useCombo ? combo : gpuSamples;
    const rtValues = rtSource.map(s => s.rt).filter(v => typeof v === 'number' && v > 0);
    const rt = rtValues.length >= ESTIMATOR_MIN_RT_RUNS ? summarizeEstimatorValues(rtValues) : null;

    const weakest = Math.min(c1.n, cm.n, g.n);
    const level = weakest >= 10 ? 'high' : (weakest >= 3 ? 'medium' : 'low');

    return {
        blocked: false,
        cpu,
        gpu,
        integrated,
        ramApplied,
        path: useCombo ? 'combo' : 'model',
        components: { cpu1t: c1, cpuMulti: cm, gpu: g },
        main: {
            median: deriveMainScore(c1.median, cm.median, g.median),
            low: deriveMainScore(c1.p25, cm.p25, g.p25),
            high: deriveMainScore(c1.p75, cm.p75, g.p75)
        },
        confidence: { level, n: weakest },
        sampleCounts: {
            cpu: cpuSamples.length,
            gpu: gpuSamples.length,
            combo: combo ? combo.length : 0
        },
        rt
    };
}

function initEstimator() {
    const card = document.getElementById('hw-compare-card');
    if (!card) return;
    card.querySelectorAll('.hw-mode-toggle .chart-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => setEstimatorMode(btn.dataset.mode, true));
    });
    document.getElementById('hw-run-handoff')?.addEventListener('click', () => setEstimatorMode('estimate', true));
    document.getElementById('est-run-btn')?.addEventListener('click', runEstimator);
    document.getElementById('est-ram-select')?.addEventListener('change', (e) => {
        estimatorState.ram = e.target.value;
        clearEstimatorResult();
    });
    ['est-cpu-input', 'est-gpu-input'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', (e) => {
            const field = id === 'est-cpu-input' ? 'cpu' : 'gpu';
            if (estimatorState[field] && e.target.value.trim() !== estimatorState[field]) {
                estimatorState[field] = null;
                clearEstimatorResult();
            }
            updateEstimatorControls();
        });
    });
    setupEstimatorAutocompletes();
    updateEstimatorControls();
    setEstimatorMode(resolveInitialEstimatorMode());
}

function resolveInitialEstimatorMode() {
    const params = new URLSearchParams(window.location.search);
    return (params.has('run') || params.has('test') || params.has('user')) ? 'run' : 'estimate';
}

function setupEstimatorAutocompletes() {
    const buildMatches = (kind) => (q) => {
        if (!estimatorIndex) return [];
        const names = kind === 'cpu' ? estimatorIndex.cpuNames : estimatorIndex.gpuNames;
        const map = kind === 'cpu' ? estimatorIndex.byCpu : estimatorIndex.byGpu;
        const needle = (q || '').trim().toLowerCase();
        const list = needle ? names.filter(name => name.toLowerCase().includes(needle)) : names;
        return list.map(name => {
            const samples = map.get(name) || [];
            const isIgpu = kind === 'gpu' && isIntegratedGpu(name);
            return {
                label: name,
                sub: `${samples.length} ${samples.length === 1 ? 'run' : 'runs'}${isIgpu ? ' · integrated' : ''}`,
                value: name
            };
        });
    };

    setupSearchableDropdown({
        inputId: 'est-cpu-input',
        dropdownId: 'est-cpu-dropdown',
        clearId: 'est-cpu-clear',
        getMatches: buildMatches('cpu'),
        onSelect: (name) => {
            estimatorState.cpu = name;
            clearEstimatorResult();
            updateEstimatorControls();
        },
        onClear: () => {
            estimatorState.cpu = null;
            clearEstimatorResult();
            updateEstimatorControls();
        }
    });

    setupSearchableDropdown({
        inputId: 'est-gpu-input',
        dropdownId: 'est-gpu-dropdown',
        clearId: 'est-gpu-clear',
        getMatches: buildMatches('gpu'),
        onSelect: (name) => {
            estimatorState.gpu = name;
            clearEstimatorResult();
            updateEstimatorControls();
        },
        onClear: () => {
            estimatorState.gpu = null;
            clearEstimatorResult();
            updateEstimatorControls();
        }
    });
}

function populateEstimatorSelects() {
    if (!estimatorIndex) return;
    const ramSelect = document.getElementById('est-ram-select');
    if (ramSelect) {
        const current = ramSelect.value;
        ramSelect.innerHTML = '<option value="">Any RAM</option>';
        estimatorIndex.rams.forEach(ram => {
            const opt = document.createElement('option');
            opt.value = ram;
            opt.textContent = ram;
            ramSelect.appendChild(opt);
        });
        const stillValid = Array.prototype.some.call(ramSelect.options, opt => opt.value === current);
        ramSelect.value = stillValid ? current : '';
        estimatorState.ram = ramSelect.value;
    }

    const cpuInput = document.getElementById('est-cpu-input');
    if (estimatorState.cpu && !estimatorIndex.byCpu.has(estimatorState.cpu)) {
        estimatorState.cpu = null;
        if (cpuInput) cpuInput.value = '';
    }
    const gpuInput = document.getElementById('est-gpu-input');
    if (estimatorState.gpu && !estimatorIndex.byGpu.has(estimatorState.gpu)) {
        estimatorState.gpu = null;
        if (gpuInput) gpuInput.value = '';
    }
    updateEstimatorControls();
}

function updateEstimatorControls() {
    const btn = document.getElementById('est-run-btn');
    const ramSelect = document.getElementById('est-ram-select');
    const ramHint = document.getElementById('est-ram-hint');
    const integrated = !!estimatorState.gpu && isIntegratedGpu(estimatorState.gpu);

    if (btn) btn.disabled = !(estimatorState.cpu && estimatorState.gpu);
    if (ramSelect) {
        ramSelect.disabled = !integrated;
        if (!integrated) {
            ramSelect.value = '';
            estimatorState.ram = '';
        }
    }
    if (ramHint) {
        ramHint.textContent = integrated
            ? 'Shared memory budget for this iGPU'
            : 'Only affects shared-memory iGPUs';
    }
}

function updateRunPanelActions() {
    const hasRun = !!myHardwareSelection.run;
    const inRunMode = estimatorState.mode === 'run';
    const filterBtn = document.getElementById('my-hw-filter-btn');
    if (filterBtn) {
        filterBtn.hidden = !(hasRun && inRunMode);
        filterBtn.disabled = !hasRun;
    }
    const handoff = document.getElementById('hw-run-handoff');
    if (handoff) handoff.hidden = hasRun || !inRunMode;
}

function setEstimatorMode(mode, focusFirst = false) {
    estimatorState.mode = mode === 'estimate' ? 'estimate' : 'run';
    const card = document.getElementById('hw-compare-card');
    if (card) card.classList.toggle('estimator-mode', estimatorState.mode === 'estimate');
    const subtitle = document.getElementById('hw-mode-subtitle');
    if (subtitle) subtitle.textContent = ESTIMATOR_MODE_COPY[estimatorState.mode];
    card?.querySelectorAll('.hw-mode-toggle .chart-mode-btn').forEach(btn => {
        const active = btn.dataset.mode === estimatorState.mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    card?.querySelectorAll('[data-mode-panel]').forEach(panel => {
        const show = panel.dataset.modePanel === estimatorState.mode;
        const isSummary = panel.id === 'est-summary';
        panel.hidden = !(show && (!isSummary || !!estimatorState.estimate));
    });
    updateRunPanelActions();
    if (focusFirst) {
        setTimeout(() => {
            const target = estimatorState.mode === 'estimate'
                ? document.getElementById('est-cpu-input')
                : document.getElementById('my-run-input');
            target?.focus();
        }, 60);
    }
    if (estimatorState.mode === 'estimate') {
        setTimeout(() => {
            chartInstances.estTierChart?.resize();
            chartInstances.estComponentChart?.resize();
        }, 60);
    }
}

function resolveEstimatorModel(kind, text) {
    if (!estimatorIndex || !text) return null;
    const value = String(text).trim();
    if (!value) return null;
    const map = kind === 'cpu' ? estimatorIndex.byCpu : estimatorIndex.byGpu;
    if (map.has(value)) return value;
    const lower = value.toLowerCase();
    return Array.from(map.keys()).find(name => name.toLowerCase() === lower) || null;
}

function runEstimator() {
    const cpu = resolveEstimatorModel('cpu', document.getElementById('est-cpu-input')?.value);
    const gpu = resolveEstimatorModel('gpu', document.getElementById('est-gpu-input')?.value);
    if (!cpu || !gpu) {
        const missing = !cpu && !gpu ? 'CPU and GPU' : (!cpu ? 'CPU' : 'GPU');
        renderEstimatorBlocked(`Select a known ${missing} from the list — no community runs match the typed value.`);
        return;
    }
    estimatorState.cpu = cpu;
    estimatorState.gpu = gpu;
    updateEstimatorControls();
    const estimate = computeHardwareEstimate(cpu, gpu, estimatorState.ram);
    renderEstimatorResult(estimate, true);
}

function renderEstimatorBlocked(message) {
    const blockedEl = document.getElementById('est-blocked');
    const summary = document.getElementById('est-summary');
    if (blockedEl) {
        blockedEl.hidden = false;
        blockedEl.textContent = message;
    }
    if (summary) summary.hidden = true;
    estimatorState.estimate = null;
    destroyEstimatorCharts();
}

function destroyEstimatorCharts() {
    ['estTierChart', 'estComponentChart'].forEach(id => {
        if (chartInstances[id]) {
            chartInstances[id].destroy();
            delete chartInstances[id];
        }
    });
}

function clearEstimatorResult() {
    estimatorState.estimate = null;
    const summary = document.getElementById('est-summary');
    if (summary) summary.hidden = true;
    const blockedEl = document.getElementById('est-blocked');
    if (blockedEl) blockedEl.hidden = true;
    destroyEstimatorCharts();
}

function renderEstimatorResult(estimate, focusResult = false) {
    if (!estimate || estimate.blocked) {
        renderEstimatorBlocked(estimate?.message || 'No estimate available for this hardware.');
        return;
    }
    estimatorState.estimate = estimate;
    const blockedEl = document.getElementById('est-blocked');
    if (blockedEl) blockedEl.hidden = true;

    const summary = document.getElementById('est-summary');
    if (summary) {
        summary.hidden = estimatorState.mode !== 'estimate';
        if (!summary.hidden && focusResult) {
            summary.setAttribute('tabindex', '-1');
            summary.focus({ preventScroll: true });
        }
    }

    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };
    setText('est-main-value', estimate.main.median.toLocaleString());
    setText('est-main-range', `Range ${estimate.main.low.toLocaleString()} – ${estimate.main.high.toLocaleString()}`);
    setText('est-tier-label', estimatorTierLabel(estimate.main.median));

    const badge = document.getElementById('est-confidence');
    if (badge) {
        badge.hidden = false;
        badge.textContent = `${estimate.confidence.level} confidence`;
        badge.classList.remove('is-high', 'is-medium', 'is-low');
        badge.classList.add(`is-${estimate.confidence.level}`);
    }
    const pathNote = estimate.path === 'combo'
        ? `Exact configuration · ${estimate.sampleCounts.combo} runs`
        : `Combined model data · CPU ${estimate.sampleCounts.cpu} runs · GPU ${estimate.sampleCounts.gpu} runs`;
    setText('est-path-note', pathNote);

    setText('est-cpu1t-value', Math.round(estimate.components.cpu1t.median).toLocaleString());
    setText('est-cpu1t-sub', `${estimate.components.cpu1t.n} runs`);
    setText('est-cpumt-value', Math.round(estimate.components.cpuMulti.median).toLocaleString());
    setText('est-cpumt-sub', `${estimate.components.cpuMulti.n} runs`);
    setText('est-gpu-value', Math.round(estimate.components.gpu.median).toLocaleString());
    setText('est-gpu-sub', `${estimate.components.gpu.n} runs`);

    const rtRow = document.getElementById('est-rt-row');
    if (rtRow) {
        if (estimate.rt) {
            rtRow.hidden = false;
            setText('est-rt-value', Math.round(estimate.rt.median).toLocaleString());
            setText('est-rt-sub', `${estimate.rt.n} runs`);
        } else {
            rtRow.hidden = true;
        }
    }

    updateEstimatorAccessibleSummary(estimate);
    requestAnimationFrame(() => renderEstimatorCharts(estimate));
}

function estimatorTierLabel(score) {
    const tiers = [...ESTIMATOR_REFERENCE_TIERS].sort((a, b) => b.score - a.score);
    const below = tiers.find(t => t.score <= score);
    if (!below) return 'Below Raspberry Pi 5';
    const above = tiers.find(t => t.score > score);
    if (!above) return 'Above High-End Gamer PC';
    return `Above ${below.label}`;
}

function updateEstimatorAccessibleSummary(estimate) {
    const el = document.getElementById('est-chart-summary');
    if (!el) return;
    const tierText = ` ${estimatorTierLabel(estimate.main.median)}.`;
    el.textContent =
        `Estimated Main Score ${estimate.main.median.toLocaleString()}, range ${estimate.main.low.toLocaleString()} to ${estimate.main.high.toLocaleString()}, ` +
        `${estimate.confidence.level} confidence. CPU single thread ${Math.round(estimate.components.cpu1t.median).toLocaleString()}, ` +
        `CPU multi thread ${Math.round(estimate.components.cpuMulti.median).toLocaleString()}, ` +
        `GPU ${Math.round(estimate.components.gpu.median).toLocaleString()}.${tierText}`;
}

const estimatorValueLabelPlugin = {
    id: 'estimatorValueLabels',
    afterDatasetsDraw(chart) {
        const ctx = chart.ctx;
        ctx.save();
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        chart.data.datasets.forEach((dataset, datasetIndex) => {
            const meta = chart.getDatasetMeta(datasetIndex);
            if (meta.hidden) return;
            meta.data.forEach((element, index) => {
                const value = dataset.data[index];
                if (!value) return;
                ctx.fillStyle = chart.$estimateIndex === index ? '#fbbf24' : 'rgba(255,255,255,0.8)';
                ctx.fillText(Number(value).toLocaleString(), element.x + 6, element.y);
            });
        });
        ctx.restore();
    }
};

const estimatorRangePlugin = {
    id: 'estimatorRange',
    afterDatasetsDraw(chart) {
        const idx = chart.$estimateIndex;
        if (idx === undefined || idx === null || idx < 0) return;
        const meta = chart.getDatasetMeta(0);
        const el = meta && meta.data[idx];
        if (!el) return;
        const xScale = chart.scales.x;
        const x1 = xScale.getPixelForValue(chart.$rangeLow);
        const x2 = xScale.getPixelForValue(chart.$rangeHigh);
        if (!Number.isFinite(x1) || !Number.isFinite(x2)) return;
        const ctx = chart.ctx;
        const left = Math.min(x1, x2);
        const width = Math.max(2, Math.abs(x2 - x1));
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.fillRect(left, el.y - 3, width, 6);
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(left, el.y - 7);
        ctx.lineTo(left, el.y + 7);
        ctx.moveTo(left + width, el.y - 7);
        ctx.lineTo(left + width, el.y + 7);
        ctx.stroke();
        ctx.restore();
    }
};

function renderEstimatorCharts(estimate) {
    renderEstimatorTierChart(estimate);
    renderEstimatorComponentChart(estimate);
}

function renderEstimatorTierChart(estimate) {
    const canvas = document.getElementById('estTierChart');
    if (!canvas) return;
    if (chartInstances.estTierChart) {
        chartInstances.estTierChart.destroy();
        delete chartInstances.estTierChart;
    }
    const items = ESTIMATOR_REFERENCE_TIERS.map(t => ({ ...t }));
    items.push({ label: 'Your estimated build', score: estimate.main.median, isEstimate: true });
    items.sort((a, b) => b.score - a.score);
    const estimateIndex = items.findIndex(i => i.isEstimate);

    const colors = items.map(i => i.isEstimate ? 'rgba(56, 189, 248, 0.9)' : 'rgba(148, 163, 184, 0.45)');
    const borders = items.map(i => i.isEstimate ? '#38bdf8' : 'rgba(148, 163, 184, 0.7)');

    const chart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: items.map(i => i.label),
            datasets: [{
                label: 'Main Score',
                data: items.map(i => i.score),
                backgroundColor: colors,
                borderColor: borders,
                borderWidth: items.map(i => i.isEstimate ? 2 : 1),
                borderRadius: 5,
                barPercentage: 0.78,
                categoryPercentage: 0.82
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 54 } },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 }, callback: v => Number(v).toLocaleString() }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: '#f3f4f6',
                        font: { family: "'Outfit', sans-serif", size: 11, weight: 600 },
                        callback: function (value) {
                            const label = this.getLabelForValue(value);
                            return label.length > 26 ? label.slice(0, 25) + '…' : label;
                        }
                    }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        label: (ctx) => ctx.dataIndex === estimateIndex
                            ? `Estimated ${ctx.parsed.x.toLocaleString()} (${estimate.main.low.toLocaleString()}–${estimate.main.high.toLocaleString()})`
                            : `${ctx.parsed.x.toLocaleString()} points`
                    }
                }
            }
        },
        plugins: [estimatorRangePlugin, estimatorValueLabelPlugin]
    });
    chart.$estimateIndex = estimateIndex;
    chart.$rangeLow = estimate.main.low;
    chart.$rangeHigh = estimate.main.high;
    chart.update('none');
    chartInstances.estTierChart = chart;
}

function renderEstimatorComponentChart(estimate) {
    const canvas = document.getElementById('estComponentChart');
    if (!canvas) return;
    if (chartInstances.estComponentChart) {
        chartInstances.estComponentChart.destroy();
        delete chartInstances.estComponentChart;
    }
    const labels = ['CPU 1T', 'CPU MT', 'GPU Score'];
    const values = [
        Math.round(estimate.components.cpu1t.median),
        Math.round(estimate.components.cpuMulti.median),
        Math.round(estimate.components.gpu.median)
    ];
    const colors = [SCORE_COLORS.cpuSingle.bg, SCORE_COLORS.cpuMulti.bg, SCORE_COLORS.gpu.bg];
    const borders = [SCORE_COLORS.cpuSingle.border, SCORE_COLORS.cpuMulti.border, SCORE_COLORS.gpu.border];

    chartInstances.estComponentChart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Score',
                data: values,
                backgroundColor: colors,
                borderColor: borders,
                borderWidth: 1.5,
                borderRadius: 5,
                barPercentage: 0.7,
                categoryPercentage: 0.75
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 48 } },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 }, callback: v => Number(v).toLocaleString() }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#f3f4f6', font: { family: "'Outfit', sans-serif", size: 11, weight: 600 } }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: { ...CHART_TOOLTIP_STYLE, callbacks: { label: (ctx) => `${ctx.parsed.x.toLocaleString()} points` } }
            }
        },
        plugins: [estimatorValueLabelPlugin]
    });
}

function refreshEstimatorAfterData() {
    if (!estimatorIndex) return;
    if (estimatorState.estimate && !estimatorState.estimate.blocked) {
        const { cpu, gpu } = estimatorState.estimate;
        if (!estimatorIndex.byCpu.has(cpu) || !estimatorIndex.byGpu.has(gpu)) {
            renderEstimatorBlocked('The selected hardware is no longer present in the refreshed dataset.');
            return;
        }
        const estimate = computeHardwareEstimate(cpu, gpu, estimatorState.ram);
        renderEstimatorResult(estimate);
    }
}

function formatRunTimestampKey(dateStr) {
    if (!dateStr || dateStr === 'N/D') return '';
    const cleaned = String(dateStr).replace(',', '').trim();
    const parts = cleaned.split(/\s+/);
    const datePart = parts[0] || '';
    const timePart = (parts[1] || '00:00:00').replace(/:/g, '').padEnd(6, '0').slice(0, 6);
    if (datePart.includes('-')) {
        const [y, m, d] = datePart.split('-');
        if (y && m && d) return `${y.padStart(4, '0')}${m.padStart(2, '0')}${d.padStart(2, '0')}${timePart}`;
    } else if (datePart.includes('/')) {
        const [d, m, y] = datePart.split('/');
        if (y && m && d) return `${y.padStart(4, '0')}${m.padStart(2, '0')}${d.padStart(2, '0')}${timePart}`;
    }
    return '';
}

function getRunId(row) {
    if (!row) return '';
    const cid = (row.clientId && row.clientId !== 'N/D')
        ? String(row.clientId).trim().slice(0, 12)
        : (row.user || 'anon').toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'anon';
    const ts = formatRunTimestampKey(row.dateTime);
    return ts ? `${cid}-${ts}` : `${cid}-${row.mainScore || 0}`;
}

function findRunById(runId) {
    if (!runId) return null;
    const target = String(runId).trim();
    const targetLower = target.toLowerCase();
    const exact = benchmarkData.find(r => getRunId(r) === target);
    if (exact) return exact;
    const ci = benchmarkData.find(r => getRunId(r).toLowerCase() === targetLower);
    if (ci) return ci;

    // Support <fullClientId>-<timestamp> or <shortClientId>-<timestamp>
    const dashIdx = targetLower.lastIndexOf('-');
    if (dashIdx > 0) {
        const cidPart = targetLower.slice(0, dashIdx);
        const tsPart = targetLower.slice(dashIdx + 1);
        const byPrefixAndTs = benchmarkData.find(r => {
            const rCid = (r.clientId || '').toLowerCase();
            const rTs = formatRunTimestampKey(r.dateTime);
            return rTs === tsPart && (rCid === cidPart || rCid.startsWith(cidPart) || cidPart.startsWith(rCid.slice(0, 12)));
        });
        if (byPrefixAndTs) return byPrefixAndTs;
    }

    // Fallback: match by clientId (exact or prefix) and return most recent run
    const byClient = benchmarkData
        .filter(r => {
            const rCid = (r.clientId || '').toLowerCase();
            return rCid && rCid !== 'n/d' && (rCid === targetLower || rCid.startsWith(targetLower));
        })
        .sort((a, b) => {
            const da = parseDate(a.dateTime);
            const db = parseDate(b.dateTime);
            return (db ? db.getTime() : 0) - (da ? da.getTime() : 0) || (b.mainScore || 0) - (a.mainScore || 0);
        });
    return byClient[0] || null;
}

function setLeaderboardGrouping(mode) {
    leaderboardGrouping = mode === 'all' ? 'all' : 'best';
    const groupingGroup = document.getElementById('lb-grouping-group');
    if (groupingGroup) {
        groupingGroup.querySelectorAll('.chart-mode-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.value === leaderboardGrouping);
        });
    }
}

function copyShareLink(url, btn, defaultLabel = '') {
    const finish = () => {
        if (!btn) return;
        const span = btn.querySelector('span');
        if (span) {
            const orig = defaultLabel || span.textContent;
            span.textContent = 'Copied!';
            setTimeout(() => { span.textContent = orig; }, 1800);
        } else {
            const origHtml = btn.innerHTML;
            btn.textContent = 'Copied!';
            btn.classList.add('active');
            setTimeout(() => {
                btn.innerHTML = origHtml;
                btn.classList.remove('active');
                if (window.lucide) lucide.createIcons();
            }, 1800);
        }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(finish).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            document.body.removeChild(ta);
            finish();
        });
    }
}

// Update URL query parameters based on active filters
function updateUrlFilters() {
    const currentParams = new URLSearchParams(window.location.search);
    const searchVal = document.getElementById('search-input').value.trim();
    const osVal = document.getElementById('os-filter').value;
    const cpuVal = document.getElementById('cpu-filter').value;
    const gpuVal = document.getElementById('gpu-filter').value;
    const ramVal = document.getElementById('ram-filter').value;
    const vramVal = document.getElementById('vram-filter').value;
    const archVal = document.getElementById('arch-filter').value;

    const params = new URLSearchParams();
    const tabVal = currentParams.get('tab');
    const subtabVal = currentParams.get('subtab');
    if (tabVal) params.set('tab', tabVal);
    if (subtabVal) params.set('subtab', subtabVal);
    if (leaderboardRunFilter) params.set('run', getRunId(leaderboardRunFilter));
    if (leaderboardUserFilter) params.set('user', leaderboardUserFilter);
    if (leaderboardGrouping === 'all') params.set('mode', 'all');
    if (searchVal) params.set('search', searchVal);
    if (osVal) params.set('os', osVal);
    if (cpuVal) params.set('cpu', cpuVal);
    if (gpuVal) params.set('gpu', gpuVal);
    if (ramVal) params.set('ram', ramVal);
    if (vramVal) params.set('vram', vramVal);
    if (archVal) params.set('arch', archVal);
    if (compareState.view === 'results' && compareState.selection.length >= 2) {
        const compareIds = compareState.selection.map(r => getRunId(r)).filter(Boolean);
        if (compareIds.length >= 2) {
            params.set('compare', compareIds.join(','));
            const base = getCompareBaseline();
            if (base && base !== compareState.selection[0]) {
                const baseId = getRunId(base);
                if (baseId) params.set('baseline', baseId);
            }
        }
    }

    const newQueryString = params.toString();
    const newUrl = window.location.pathname + (newQueryString ? '?' + newQueryString : '');
    window.history.replaceState(null, '', newUrl);
}

// Parse URL query parameters to pre-populate filters
let urlFiltersInitialized = false;
function initUrlFilters() {
    if (urlFiltersInitialized) return;
    const params = new URLSearchParams(window.location.search);
    
    const runVal = params.get('run') || params.get('test');
    const userVal = params.get('user');
    const modeVal = params.get('mode');
    const searchVal = params.get('search');
    const osVal = params.get('os');
    const cpuVal = params.get('cpu');
    const gpuVal = params.get('gpu');
    const ramVal = params.get('ram');
    const vramVal = params.get('vram');
    const archVal = params.get('arch');

    let applied = false;
    if (modeVal === 'all' || modeVal === 'best') {
        setLeaderboardGrouping(modeVal);
        applied = true;
    }

    if (runVal) {
        const targetRun = findRunById(runVal);
        if (targetRun) {
            leaderboardRunFilter = targetRun;
            expandedLeaderboardRow = targetRun;
            setLeaderboardGrouping('all');
            myHardwareSelection.run = targetRun;
            const myRunInput = document.getElementById('my-run-input');
            const myRunClear = document.getElementById('my-run-clear');
            if (myRunInput) {
                const name = getDisplayName(targetRun);
                const cidShort = targetRun.clientId && targetRun.clientId !== 'N/D' ? targetRun.clientId.slice(0, 12) : 'N/D';
                myRunInput.value = `${name} (${cidShort}) · ${targetRun.cpu} + ${targetRun.gpu}`;
            }
            if (myRunClear) myRunClear.hidden = false;
            renderMyHardwareSummary();
            applied = true;
        }
    }

    if (userVal) {
        leaderboardUserFilter = userVal;
        if (modeVal !== 'best') {
            setLeaderboardGrouping('all');
        }
        currentSort = { column: 'date', direction: 'desc' };
        applied = true;
    }

    if (searchVal) {
        document.getElementById('search-input').value = searchVal;
        applied = true;
    }
    
    const osFilter = document.getElementById('os-filter');
    if (osVal && [...osFilter.options].some(opt => opt.value === osVal)) {
        osFilter.value = osVal;
        applied = true;
    }
    const cpuFilter = document.getElementById('cpu-filter');
    if (cpuVal && [...cpuFilter.options].some(opt => opt.value === cpuVal)) {
        cpuFilter.value = cpuVal;
        applied = true;
    }
    const gpuFilter = document.getElementById('gpu-filter');
    if (gpuVal && [...gpuFilter.options].some(opt => opt.value === gpuVal)) {
        gpuFilter.value = gpuVal;
        applied = true;
    }
    const ramFilter = document.getElementById('ram-filter');
    if (ramVal && [...ramFilter.options].some(opt => opt.value === ramVal)) {
        ramFilter.value = ramVal;
        applied = true;
    }
    const vramFilter = document.getElementById('vram-filter');
    if (vramVal && [...vramFilter.options].some(opt => opt.value === vramVal)) {
        vramFilter.value = vramVal;
        applied = true;
    }
    const archFilter = document.getElementById('arch-filter');
    if (archVal && [...archFilter.options].some(opt => opt.value === archVal)) {
        archFilter.value = archVal;
        applied = true;
    }

    const compareParam = params.get('compare');
    const baselineParam = params.get('baseline');

    urlFiltersInitialized = true;

    if (applied) {
        handleFilterChange(false);
    }

    if (compareParam) {
        const resolved = [];
        compareParam.split(',').map(s => s.trim()).filter(Boolean).forEach(id => {
            if (resolved.length >= COMPARE_MAX_RUNS) return;
            const match = findRunById(id);
            if (match && !resolved.includes(match)) resolved.push(match);
        });
        if (resolved.length >= 2) {
            compareState.active = true;
            compareState.selection = resolved;
            const baseMatch = baselineParam ? findRunById(baselineParam) : null;
            compareState.baseline = (baseMatch && resolved.includes(baseMatch)) ? baseMatch : resolved[0];
            updateCompareUI();
            refreshVisibleCompareRows();
            openCompareView();
        }
    }
}

// Handle Filters
// ─── Leaderboard active-filter indicators ───
const LEADERBOARD_FILTER_FIELDS = [
    { id: 'search-input', label: 'Search' },
    { id: 'os-filter', label: 'OS' },
    { id: 'cpu-filter', label: 'CPU' },
    { id: 'gpu-filter', label: 'GPU' },
    { id: 'ram-filter', label: 'RAM' },
    { id: 'vram-filter', label: 'VRAM' },
    { id: 'arch-filter', label: 'Arch' },
];

function escapeFilterHtml(value) {
    return String(value).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

function renderActiveFilterChips() {
    const wrap = document.getElementById('active-filters');
    const box = document.getElementById('active-filter-chips');
    if (!wrap || !box) return;
    const active = LEADERBOARD_FILTER_FIELDS
        .map(f => ({ ...f, value: (document.getElementById(f.id)?.value || '').trim() }))
        .filter(f => f.value);
    if (leaderboardHardwareFilter) {
        active.push({
            id: 'hardware-filter',
            label: 'Hardware',
            value: `${leaderboardHardwareFilter.cpu} + ${leaderboardHardwareFilter.gpu}`
        });
    }
    if (leaderboardUserFilter) {
        active.push({ id: 'user-filter', label: 'User', value: leaderboardUserFilter });
    }
    if (leaderboardRunFilter) {
        active.push({ id: 'run-filter', label: 'Run', value: getCompareRunLabel(leaderboardRunFilter) });
    }
    if (active.length === 0) {
        wrap.hidden = true;
        box.innerHTML = '';
        return;
    }
    wrap.hidden = false;
    box.innerHTML = active.map(f => (
        `<span class="filter-chip">` +
        `<span class="filter-chip-label">${escapeFilterHtml(f.label)}</span>` +
        `<span class="filter-chip-value">${escapeFilterHtml(f.value)}</span>` +
        `<button type="button" class="filter-chip-remove" data-filter-id="${escapeFilterHtml(f.id)}" ` +
        `aria-label="Remove ${escapeFilterHtml(f.label)} filter">` +
        `<i data-lucide="x" aria-hidden="true"></i></button>` +
        `</span>`
    )).join('');
    box.querySelectorAll('.filter-chip-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-filter-id');
            if (id === 'hardware-filter') {
                leaderboardHardwareFilter = null;
            } else if (id === 'user-filter') {
                leaderboardUserFilter = null;
                if (currentSort.column === 'date') currentSort = { column: 'mainScore', direction: 'desc' };
            } else if (id === 'run-filter') {
                leaderboardRunFilter = null;
            } else {
                const el = document.getElementById(id);
                if (el) el.value = '';
            }
            handleFilterChange();
        });
    });
    if (window.lucide) lucide.createIcons();
}

function clearAllLeaderboardFilters() {
    LEADERBOARD_FILTER_FIELDS.forEach(f => {
        const el = document.getElementById(f.id);
        if (el) el.value = '';
    });
    leaderboardHardwareFilter = null;
    leaderboardUserFilter = null;
    leaderboardRunFilter = null;
    if (currentSort.column === 'date') currentSort = { column: 'mainScore', direction: 'desc' };
    handleFilterChange();
}

// Open the leaderboard filtered to a single run's exact hardware (normalized CPU + GPU).
// Used by the chart-bar drilldown.
function openLeaderboardForHardware(row) {
    if (!row) return;
    leaderboardUserFilter = null;
    leaderboardRunFilter = null;
    leaderboardHardwareFilter = { cpu: normalizeCPU(row.cpu), gpu: normalizeGPU(row.gpu) };
    handleFilterChange(true);
    if (window.switchTab) window.switchTab('leaderboard');
    document.getElementById('leaderboard-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Open the leaderboard filtered to a single username's runs.
// Used by username clicks (leaderboard badge + Top Contributors chart).
function openLeaderboardForUser(name) {
    if (!name || name === 'Anonymous') return;
    leaderboardHardwareFilter = null;
    leaderboardRunFilter = null;
    leaderboardUserFilter = name;
    setLeaderboardGrouping('all');
    currentSort = { column: 'date', direction: 'desc' };
    handleFilterChange(true);
    if (window.switchTab) window.switchTab('leaderboard');
    document.getElementById('leaderboard-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Benchmark comparison ───
function getCompareRunLabel(row) {
    const name = getDisplayName(row);
    const score = (typeof row.mainScore === 'number' && Number.isFinite(row.mainScore))
        ? row.mainScore.toLocaleString()
        : 'N/D';
    return `${name} · ${score}`;
}

function getCompareShortLabel(row) {
    const name = getDisplayName(row);
    return name.length > 18 ? `${name.slice(0, 17)}…` : name;
}

function isCompareSelected(row) {
    return compareState.selection.indexOf(row) !== -1;
}

function getCompareBaseline() {
    return compareState.baseline || compareState.selection[0] || null;
}

function updateCompareUI() {
    const btn = document.getElementById('compare-mode-btn');
    const bar = document.getElementById('compare-bar');
    const count = document.getElementById('compare-count');
    const baselineLabel = document.getElementById('compare-baseline-label');
    const startBtn = document.getElementById('compare-start-btn');

    if (btn) {
        btn.classList.toggle('active', compareState.active);
        btn.setAttribute('aria-pressed', compareState.active ? 'true' : 'false');
    }
    const n = compareState.selection.length;
    if (bar) bar.hidden = n === 0;
    if (count) count.textContent = `${n} selected`;
    if (baselineLabel) {
        const baseline = getCompareBaseline();
        baselineLabel.textContent = baseline
            ? `Baseline: ${getCompareRunLabel(baseline)}`
            : 'Select 2–5 runs';
    }
    if (startBtn) {
        startBtn.disabled = n < 2;
        startBtn.textContent = n > 0 ? `Compare (${n})` : 'Compare';
    }
}

function refreshVisibleCompareRows() {
    const tbody = document.getElementById('leaderboard-body');
    if (!tbody) return;
    const baseline = getCompareBaseline();
    tbody.querySelectorAll('tr').forEach(tr => {
        const row = tr.__benchmarkRow;
        if (!row) return;
        const selected = isCompareSelected(row);
        tr.classList.add('compare-selectable');
        tr.classList.toggle('compare-selected', selected);
        tr.classList.toggle('compare-baseline', selected && baseline === row);
        const cb = tr.querySelector('.compare-row-checkbox');
        if (cb) {
            cb.checked = selected;
            cb.setAttribute('aria-label', `Select ${getDisplayName(row)} benchmark run`);
        }
        const cmpBtn = tr.querySelector('.lb-cmp-btn');
        if (cmpBtn) {
            cmpBtn.classList.toggle('active', selected);
            cmpBtn.textContent = selected ? 'Added' : 'Compare';
        }
    });
}

function resetCompareState(renderAfter = false) {
    compareState.active = false;
    compareState.selection = [];
    compareState.baseline = null;
    compareState.view = 'leaderboard';

    const leaderboardView = document.getElementById('leaderboard-view');
    const compareView = document.getElementById('compare-view');
    const compareResults = document.getElementById('compare-results');
    const bar = document.getElementById('compare-bar');
    const btn = document.getElementById('compare-mode-btn');
    const table = document.getElementById('leaderboard-table');

    if (leaderboardView) leaderboardView.hidden = false;
    if (compareView) compareView.hidden = true;
    if (compareResults) compareResults.innerHTML = '';
    if (bar) bar.hidden = true;
    if (btn) {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    }
    if (table) table.classList.remove('compare-mode');
    updateCompareUI();
    if (renderAfter && benchmarkData.length) renderTable();
}

function enterCompareMode() {
    compareState.active = true;
    compareState.selection = [];
    compareState.baseline = null;
    compareState.view = 'leaderboard';
    const leaderboardView = document.getElementById('leaderboard-view');
    const compareView = document.getElementById('compare-view');
    const table = document.getElementById('leaderboard-table');
    if (leaderboardView) leaderboardView.hidden = false;
    if (compareView) compareView.hidden = true;
    if (table) table.classList.add('compare-mode');
    renderTable();
    updateCompareUI();
    const btn = document.getElementById('compare-mode-btn');
    if (btn) btn.focus();
}

function exitCompareMode() {
    resetCompareState(true);
    const btn = document.getElementById('compare-mode-btn');
    if (btn) btn.focus();
}

function toggleCompareSelection(row) {
    if (!compareState.active || !row) return;
    const idx = compareState.selection.indexOf(row);
    if (idx !== -1) {
        compareState.selection.splice(idx, 1);
        if (compareState.baseline === row) {
            compareState.baseline = compareState.selection[0] || null;
        }
    } else {
        if (compareState.selection.length >= COMPARE_MAX_RUNS) {
            showToast(`Maximum ${COMPARE_MAX_RUNS} runs for comparison`, 'warning');
            return;
        }
        compareState.selection.push(row);
        if (!compareState.baseline) compareState.baseline = row;
    }
    updateCompareUI();
    refreshVisibleCompareRows();
}

function clearCompareSelection() {
    compareState.selection = [];
    compareState.baseline = null;
    updateCompareUI();
    refreshVisibleCompareRows();
}

function computeCompareDelta(value, baselineValue) {
    if (typeof value !== 'number' || typeof baselineValue !== 'number' ||
        !Number.isFinite(value) || !Number.isFinite(baselineValue) || baselineValue === 0) {
        return null;
    }
    return ((value - baselineValue) / baselineValue) * 100;
}

function formatCompareValue(value) {
    return (typeof value === 'number' && Number.isFinite(value)) ? value.toLocaleString() : 'N/D';
}

function formatCompareDelta(delta) {
    if (delta === null || !Number.isFinite(delta)) return 'N/D';
    const rounded = Math.abs(delta) < 0.05 ? 0 : delta;
    return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`;
}

function compareDeltaClass(delta, lowerIsBetter = false) {
    if (delta === null || !Number.isFinite(delta)) return 'delta-na';
    if (Math.abs(delta) < 0.05) return 'delta-neutral';
    const isPositive = lowerIsBetter ? delta < 0 : delta > 0;
    return isPositive ? 'delta-positive' : 'delta-negative';
}

function buildCompareRankMap() {
    const sorted = [...benchmarkData].sort((a, b) => (b.mainScore || 0) - (a.mainScore || 0));
    const rankMap = new Map();
    sorted.forEach((row, index) => rankMap.set(row, index + 1));
    return rankMap;
}

function renderCompareRadarSvg(runs) {
    const axes = [
        { label: 'Main', get: r => r.mainScore },
        { label: 'CPU 1T', get: r => r.cpuSingle },
        { label: 'CPU MT', get: r => r.cpuMulti },
        { label: 'GPU', get: r => r.gpuScore },
        { label: 'GPU RT', get: r => r.gpuRt },
        { label: 'CPU Eff', get: r => getRowCpuEff(r) },
    ];
    const size = 250;
    const cx = size / 2;
    const cy = size / 2;
    const rMax = 84;
    const angleFor = i => (-Math.PI / 2) + (i * 2 * Math.PI / axes.length);
    const maxVals = axes.map(ax => Math.max(...runs.map(r => {
        const v = ax.get(r);
        return (typeof v === 'number' && Number.isFinite(v) && v > 0) ? v : 0;
    }), 1));

    const gridSvg = [0.25, 0.5, 0.75, 1].map(scale => {
        const pts = axes.map((_, i) => {
            const a = angleFor(i);
            return `${(cx + Math.cos(a) * rMax * scale).toFixed(1)},${(cy + Math.sin(a) * rMax * scale).toFixed(1)}`;
        }).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="rgba(148, 163, 184, 0.2)" stroke-width="1" />`;
    }).join('');

    const axisSvg = axes.map((ax, i) => {
        const a = angleFor(i);
        const x2 = (cx + Math.cos(a) * rMax).toFixed(1);
        const y2 = (cy + Math.sin(a) * rMax).toFixed(1);
        const lx = (cx + Math.cos(a) * (rMax + 18)).toFixed(1);
        const ly = (cy + Math.sin(a) * (rMax + 18)).toFixed(1);
        return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="rgba(148, 163, 184, 0.2)" stroke-width="1" /><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="#94a3b8" font-size="10">${ax.label}</text>`;
    }).join('');

    const polysSvg = runs.map((run, idx) => {
        const color = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
        const pts = axes.map((ax, i) => {
            const raw = ax.get(run);
            const val = (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) ? raw : 0;
            const ratio = Math.min(1, val / maxVals[i]);
            const a = angleFor(i);
            return `${(cx + Math.cos(a) * rMax * ratio).toFixed(1)},${(cy + Math.sin(a) * rMax * ratio).toFixed(1)}`;
        }).join(' ');
        return `<polygon points="${pts}" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2" />`;
    }).join('');

    const legend = runs.map((run, idx) => {
        const color = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
        return `<span class="compare-legend-item"><span class="compare-legend-dot" style="background:${color}"></span>${escapeFilterHtml(getCompareShortLabel(run))}</span>`;
    }).join('');

    return `
        <div class="compare-radar-wrap">
            <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Normalized radar comparison across 6 axes">${gridSvg}${axisSvg}${polysSvg}</svg>
            <div class="compare-legend">${legend}</div>
        </div>`;
}

function renderCompareBarsHtml(runs) {
    const barMetrics = [
        { label: 'Main Score', get: r => r.mainScore, fmt: v => v.toLocaleString() },
        { label: 'CPU Single', get: r => r.cpuSingle, fmt: v => v.toLocaleString() },
        { label: 'CPU Multi', get: r => r.cpuMulti, fmt: v => v.toLocaleString() },
        { label: 'GPU Score', get: r => r.gpuScore, fmt: v => v.toLocaleString() },
        { label: 'GPU RT', get: r => r.gpuRt, fmt: v => v.toLocaleString() },
        { label: 'GPU Max Power', get: r => r.gpuMaxPower, fmt: v => `${v.toLocaleString()} W` },
    ];

    return barMetrics.map(m => {
        const maxVal = Math.max(...runs.map(r => {
            const v = m.get(r);
            return (typeof v === 'number' && Number.isFinite(v) && v > 0) ? v : 0;
        }), 1);
        const rowsHtml = runs.map((run, idx) => {
            const val = m.get(run);
            const hasVal = typeof val === 'number' && Number.isFinite(val) && val > 0;
            const pct = hasVal ? Math.round((val / maxVal) * 100) : 0;
            const color = COMPARE_SERIES_COLORS[idx % COMPARE_SERIES_COLORS.length];
            return `
                <div class="compare-bar-row">
                    <span class="compare-bar-name" title="${escapeFilterHtml(getCompareRunLabel(run))}">${escapeFilterHtml(getCompareShortLabel(run))}</span>
                    <div class="compare-bar-track"><div class="compare-bar-fill" style="width:${pct}%;background:${color};"></div></div>
                    <span class="compare-bar-val">${hasVal ? m.fmt(val) : 'N/D'}</span>
                </div>`;
        }).join('');
        return `<div class="compare-bar-group"><div class="compare-bar-label">${m.label}</div>${rowsHtml}</div>`;
    }).join('');
}

function renderCompareResults() {
    const container = document.getElementById('compare-results');
    if (!container) return;
    const baseline = getCompareBaseline();
    if (!baseline || compareState.selection.length < 2) return;

    const runs = [baseline, ...compareState.selection.filter(row => row !== baseline)];
    const rankMap = buildCompareRankMap();
    const allSameHardware = compareState.selection.every(row =>
        normalizeCPU(row.cpu) === normalizeCPU(baseline.cpu) &&
        normalizeGPU(row.gpu) === normalizeGPU(baseline.gpu)
    );

    const baselineOptions = compareState.selection.map((row, index) =>
        `<option value="${index}"${row === baseline ? ' selected' : ''}>${escapeFilterHtml(getCompareRunLabel(row))}</option>`
    ).join('');

    const cards = runs.map(row => {
        const isBaseline = row === baseline;
        const rank = rankMap.get(row);
        const envDetails = [
            row.architecture && row.architecture !== 'N/D' ? row.architecture : null,
            row.desktop && row.desktop !== 'N/D' ? row.desktop : null,
            row.displayServer && row.displayServer !== 'N/D' ? row.displayServer : null,
            row.storageType && row.storageType !== 'N/D' ? row.storageType : null,
        ].filter(Boolean).join(' · ');
        return `
            <div class="compare-run-card${isBaseline ? ' baseline' : ''}">
                <div class="compare-run-name">
                    ${escapeFilterHtml(getDisplayName(row))}
                    ${isBaseline ? '<span class="compare-run-badge">Baseline</span>' : ''}
                </div>
                <div class="compare-run-score">${formatCompareValue(row.mainScore)}</div>
                <div class="compare-run-context">
                    <span>${escapeFilterHtml(normalizeCPU(row.cpu))}</span>
                    <span>${escapeFilterHtml(normalizeGPU(row.gpu))}</span>
                    <span>RAM ${escapeFilterHtml(row.ram || 'N/D')} · VRAM ${escapeFilterHtml(row.vram || 'N/D')}</span>
                    <span>${escapeFilterHtml(row.os || 'N/D')} · ${escapeFilterHtml(row.kernel || 'N/D')}</span>
                    ${envDetails ? `<span>${escapeFilterHtml(envDetails)}</span>` : ''}
                    ${row.driver && row.driver !== 'N/D' ? `<span>Driver: ${escapeFilterHtml(row.driver)}</span>` : ''}
                    <span>Rank #${rank || 'N/D'}</span>
                </div>
            </div>`;
    }).join('');

    let tableRows = '';
    COMPARE_SECTION_ORDER.forEach(sectionName => {
        const sectionMetrics = COMPARE_METRICS.filter(m => m.section === sectionName);
        if (!sectionMetrics.length) return;
        tableRows += `<tr class="compare-section-row"><td colspan="${runs.length + 1}">${escapeFilterHtml(sectionName)}</td></tr>`;
        sectionMetrics.forEach((metric, rowIdx) => {
            const getVal = r => (metric.getValue ? metric.getValue(r) : r[metric.key]);
            const baseVal = getVal(baseline);
            const validVals = runs.map(r => getVal(r)).filter(v => typeof v === 'number' && Number.isFinite(v));
            const bestVal = validVals.length > 1
                ? (metric.lowerIsBetter ? Math.min(...validVals) : Math.max(...validVals))
                : null;
            const cells = runs.map(row => {
                const isBaseline = row === baseline;
                const value = getVal(row);
                const isNumeric = typeof value === 'number' && Number.isFinite(value);
                const isBest = isNumeric && bestVal !== null && value === bestVal;
                const delta = isBaseline ? null : computeCompareDelta(value, baseVal);
                const deltaHtml = isBaseline
                    ? '<span class="compare-delta delta-neutral">baseline</span>'
                    : `<span class="compare-delta ${compareDeltaClass(delta, Boolean(metric.lowerIsBetter))}">${formatCompareDelta(delta)}</span>`;
                const displayVal = isNumeric
                    ? (metric.format ? metric.format(value) : formatCompareValue(value))
                    : 'N/D';
                return `<td class="compare-cell">
                    <span class="compare-value${isBest ? ' is-best' : ''}">${isBest ? '★ ' : ''}${displayVal}</span>
                    ${deltaHtml}
                </td>`;
            }).join('');
            tableRows += `<tr class="${rowIdx % 2 === 1 ? 'compare-row-alt' : ''}"><th scope="row">${escapeFilterHtml(metric.label)}</th>${cells}</tr>`;
        });
    });

    const tableHeaders = runs.map(row => {
        const isBaseline = row === baseline;
        const label = isBaseline
            ? `Baseline · ${getCompareShortLabel(row)}`
            : getCompareShortLabel(row);
        return `<th scope="col" title="${escapeFilterHtml(getCompareRunLabel(row))}">${escapeFilterHtml(label)}</th>`;
    }).join('');

    const chartsHtml = compareShowCharts ? `
        <div class="compare-charts-grid">
            <div class="compare-chart-card">
                <div class="compare-chart-title">Normalized Profile (Radar)</div>
                <div class="compare-chart-sub">100% = highest selected run per axis</div>
                ${renderCompareRadarSvg(runs)}
            </div>
            <div class="compare-chart-card">
                <div class="compare-chart-title">Category Comparison (Normalized)</div>
                <div class="compare-chart-sub">Relative scale against top selected run per metric</div>
                <div class="compare-bars-wrap">${renderCompareBarsHtml(runs)}</div>
            </div>
        </div>` : '';

    container.innerHTML = `
        <div class="compare-controls">
            <label class="compare-baseline-control">
                <span>Baseline</span>
                <select id="compare-baseline-select" class="compare-baseline-select" aria-label="Select baseline run">
                    ${baselineOptions}
                </select>
            </label>
            <div class="compare-controls-right">
                <label class="compare-charts-toggle">
                    <input type="checkbox" id="compare-charts-toggle-cb"${compareShowCharts ? ' checked' : ''} />
                    <span>Show Charts</span>
                </label>
                <span class="compare-hardware-note ${allSameHardware ? 'same' : 'diff'}">
                    <i data-lucide="${allSameHardware ? 'check-circle' : 'alert-triangle'}" aria-hidden="true"></i>
                    ${allSameHardware ? 'Same hardware' : 'Hardware differs — deltas include hardware differences'}
                </span>
            </div>
        </div>
        <div class="compare-run-grid">${cards}</div>
        ${chartsHtml}
        <div class="compare-table-wrap">
            <table class="compare-table">
                <caption class="visually-hidden">Benchmark comparison against the selected baseline</caption>
                <thead><tr><th scope="col">Metric</th>${tableHeaders}</tr></thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>`;

    const chartsToggleCb = document.getElementById('compare-charts-toggle-cb');
    if (chartsToggleCb) {
        chartsToggleCb.addEventListener('change', (e) => {
            compareShowCharts = e.target.checked;
            renderCompareResults();
        });
    }

    const baselineSelect = document.getElementById('compare-baseline-select');
    if (baselineSelect) {
        baselineSelect.addEventListener('change', () => {
            const index = Number(baselineSelect.value);
            compareState.baseline = compareState.selection[index] || compareState.selection[0] || null;
            renderCompareResults();
            updateCompareUI();
            refreshVisibleCompareRows();
            updateUrlFilters();
        });
    }
    if (window.lucide) lucide.createIcons();
}

function openCompareView() {
    if (compareState.selection.length < 2) return;
    compareState.view = 'results';
    const leaderboardView = document.getElementById('leaderboard-view');
    const compareView = document.getElementById('compare-view');
    if (leaderboardView) leaderboardView.hidden = true;
    if (compareView) compareView.hidden = false;
    renderCompareResults();
    updateUrlFilters();
    const backBtn = document.getElementById('compare-back-btn');
    if (backBtn) backBtn.focus();
}

function backToLeaderboardView() {
    compareState.view = 'leaderboard';
    const leaderboardView = document.getElementById('leaderboard-view');
    const compareView = document.getElementById('compare-view');
    if (leaderboardView) leaderboardView.hidden = false;
    if (compareView) compareView.hidden = true;
    updateCompareUI();
    refreshVisibleCompareRows();
    updateUrlFilters();
    const startBtn = document.getElementById('compare-start-btn');
    if (startBtn) startBtn.focus();
}

function setupCompareListeners() {
    const modeBtn = document.getElementById('compare-mode-btn');
    if (modeBtn) {
        modeBtn.addEventListener('click', () => {
            if (compareState.active) exitCompareMode();
            else enterCompareMode();
        });
    }
    const clearBtn = document.getElementById('compare-clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', clearCompareSelection);
    const startBtn = document.getElementById('compare-start-btn');
    if (startBtn) startBtn.addEventListener('click', openCompareView);
    const backBtn = document.getElementById('compare-back-btn');
    if (backBtn) backBtn.addEventListener('click', backToLeaderboardView);
    const shareBtn = document.getElementById('compare-share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            updateUrlFilters();
            copyShareLink(window.location.href, shareBtn, 'Share link');
        });
    }
}

// Build the lowercased text blob a leaderboard row is searched against. Includes the
// raw fields, the canonical (normalized) hardware names, and console aliases so short
// forms like "PS4"/"PS5" match rows whose raw values are "Jaguar"/"BC-250".
function leaderboardSearchBlob(row) {
    const parts = [
        row.cpu, row.gpu, row.os, row.kernel, row.user, row.clientId,
        normalizeCPU(row.cpu), normalizeGPU(row.gpu)
    ];
    const hw = `${row.cpu || ''} ${row.gpu || ''}`;
    if (/bc-?250|ps5|playstation\s*5/i.test(hw)) parts.push('ps5 playstation 5');
    if (/dg\d{3,}|liverpool|jaguar|ps4|playstation\s*4/i.test(hw)) parts.push('ps4 playstation 4');
    if (/xbox|durango|scarlett/i.test(hw)) parts.push('xbox');
    return parts.filter(Boolean).join(' ').toLowerCase();
}

function handleFilterChange(updateUrl = true) {
    const searchQuery = document.getElementById('search-input').value.toLowerCase().trim();
    const osSelection = document.getElementById('os-filter').value;
    const cpuSelection = document.getElementById('cpu-filter').value;
    const gpuSelection = document.getElementById('gpu-filter').value;
    const ramSelection = document.getElementById('ram-filter').value;
    const vramSelection = document.getElementById('vram-filter').value;
    const archSelection = document.getElementById('arch-filter').value;
    
    filteredData = benchmarkData.filter(row => {
        // Search filter — raw fields + canonical names + console aliases
        const matchesSearch = !searchQuery || leaderboardSearchBlob(row).includes(searchQuery);
            
        // Dropdown filters
        const matchesOs = !osSelection || row.os === osSelection;
        const matchesCpu = !cpuSelection || row.cpu === cpuSelection;
        const matchesGpu = !gpuSelection || row.gpu === gpuSelection;
        const matchesRam = !ramSelection || row.ram === ramSelection;
        const matchesVram = !vramSelection || row.vram === vramSelection;
        const matchesArch = !archSelection || getCpuArchitectureFamily(row) === archSelection;

        // Hardware-combo drilldown filter (set by a chart-bar click) — normalized CPU+GPU
        const hw = leaderboardHardwareFilter;
        const matchesHardware = !hw ||
            (normalizeCPU(row.cpu) === hw.cpu && normalizeGPU(row.gpu) === hw.gpu);

        // User drilldown filter (set by a username click) — case-insensitive username equality
        const matchesUser = !leaderboardUserFilter ||
            (row.user || '').toLowerCase() === leaderboardUserFilter.toLowerCase();

        // Single-run filter (set by ?run= URL parameter)
        const matchesRun = !leaderboardRunFilter || row === leaderboardRunFilter;

        return matchesSearch && matchesOs && matchesCpu && matchesGpu && matchesRam && matchesVram && matchesArch && matchesHardware && matchesUser && matchesRun;
    });


    if (leaderboardGrouping === 'best') {
        const bestByContrib = {};
        filteredData.forEach(row => {
            const user = (row.user || '').trim().toLowerCase();
            const key = (user && user !== 'anonymous') ? `u:${user}` : `c:${row.clientId || 'N/D'}`;
            const cur = bestByContrib[key];
            if (!cur || (row.mainScore || 0) > (cur.mainScore || 0)) {
                bestByContrib[key] = row;
            }
        });
        filteredData = Object.values(bestByContrib);
    }

    leaderboardPage = 1;

    // Keep current sort
    sortData(currentSort.column, currentSort.direction);
    syncLeaderboardSortUi();
    
    // Re-render
    renderTable();

    // Sync with URL if needed
    if (updateUrl) {
        updateUrlFilters();
    }

    // Invalidate lazy-rendered pills so they re-render on next activation
    PILL_STATE.rendered.efficiency = false;

    renderActiveFilterChips();
}

// Render Overview Statistics
function renderOverviewStats() {
    renderStats(PILL_STATE.active || 'performance');
}

const STATS_PILL_LABELS = {
    performance: ['Top CPU Single-Thread', 'Top CPU Multi-Thread', 'Top GPU Score', 'Lowest Main Score'],
    efficiency: ['Top CPU Pts/W', 'Top GPU Pts/W', 'Top CPU Pts/MHz', 'Best Thermal GPU'],
    curiosity: ['Rarest CPU', 'Oldest CPU', 'Oldest GPU', 'Rarest GPU']
};

const STATS_ICONS = { cpu: 'cpu', binary: 'binary', zap: 'zap', sprout: 'sprout' };

const STAT_TOOLTIPS = {
    performance: [
        'Winner is the CPU model with the highest single-core benchmark score. Each CPU model is represented by its best single submission — no averaging across multiple runs of the same hardware.',
        'Winner is the CPU model with the highest multi-core benchmark score. Each CPU model is represented by its best single submission — no averaging across multiple runs of the same hardware.',
        'Winner is the GPU model with the highest GPU benchmark score. Each GPU model is represented by its best single submission — no averaging across multiple runs of the same hardware.',
        'Winner is the submission with the lowest main score among all benchmarks. Highlights the most modest hardware in the database.'
    ],
    efficiency: [
        'Winner is the CPU model with the highest multi-core score per watt. Formula: cpuMulti ÷ cpuMaxPower, using the highest plausible max power recorded for that model across submissions. Higher ratios mean the CPU delivers more performance per watt.',
        'Winner is the GPU model with the highest score per watt. Formula: gpuScore ÷ gpuMaxPower, using the highest plausible max power recorded for that model across submissions. Higher ratios mean the GPU delivers more performance per watt.',
        'Winner is the hardware+user combo with the highest CPU single-core score per MHz of clock frequency. Formula: cpuSingle ÷ cpuMaxFreq. Higher ratios indicate more work done per clock cycle — a sign of strong architectural efficiency.',
        'GPU model with the best gpuScore per gpuTempDelta. Higher ratios mean more performance per °C.'
    ],
    curiosity: [
        'The rarest CPU present by curated real rarity, exotica first — engineering samples, console/custom APUs, exotic architectures, embedded and server silicon. Mainstream handhelds are excluded; only hardware present in the database is shown.',
        'The oldest CPU model on the platform by curated release year — hardware still running Linux after more than a decade. Unique models only.',
        'The oldest GPU model on the platform by curated release year. Unique models only.',
        'The rarest discrete/professional GPU present by curated real rarity — TITAN, Radeon Pro/AI Pro, Quadro/RTX Ada, Arc Pro, legacy flagships and rare SKUs. APUs and console parts are covered by Rarest CPU; mainstream handhelds are excluded.'
    ]
};

// Expose the full value behind any stat value that is visually truncated
// (.stat-value uses ellipsis); counter-animated values prefer their target.
// Relative indicator behind the stat-card podium: how far the winner leads #2.
function setPodiumGap(card, top, second, lowerIsBetter) {
    if (!card) return;
    let bar = card.querySelector('.podium-gap');
    if (!bar) {
        bar = document.createElement('span');
        bar.className = 'podium-gap';
        bar.setAttribute('aria-hidden', 'true');
        card.appendChild(bar);
    }
    let pct = 0;
    if (typeof top === 'number' && typeof second === 'number' && top !== 0 && second !== 0) {
        pct = lowerIsBetter ? (1 - top / second) : (1 - second / top);
        pct = Math.max(0, Math.min(1, pct)) * 100;
    }
    bar.style.setProperty('--podium-fill', pct.toFixed(1) + '%');
}

function clearPodiumGaps() {
    document.querySelectorAll('#stats-grid .stat-card .podium-gap').forEach(bar => {
        bar.style.setProperty('--podium-fill', '0%');
    });
}

function applyStatValueTitles() {
    document.querySelectorAll('.stat-value').forEach(el => {
        const target = el.dataset.counterTarget;
        const full = (target !== undefined && target !== '')
            ? Number(target).toLocaleString()
            : (el.textContent || '').trim();
        if (!full || full === '-' || full === 'NaN') {
            el.removeAttribute('title');
            el.removeAttribute('aria-label');
            return;
        }
        el.title = full;
        el.setAttribute('aria-label', full);
    });
}

function renderStats(pill) {
    const pills = ['performance', 'efficiency', 'curiosity'];
    const idx = pills.indexOf(pill);
    if (idx === -1) return;

    // Visual card order: the four stat cards are shared across pills, so reorder via CSS
    // `order` on the grid items (DOM stays put). Curiosity pairs Rarest CPU/GPU, then
    // Oldest CPU/GPU; other pills keep the natural order.
    // DOM order is [cpu-single, cpu-multi, gpu, humble]; index -> visual rank.
    const statCards = document.querySelectorAll('#stats-grid .stat-card');
    const curiosityOrder = [1, 3, 4, 2];
    statCards.forEach((card, i) => {
        card.style.order = pill === 'curiosity' ? String(curiosityOrder[i]) : '';
    });

    // Stop in-flight counter animations so they cannot overwrite the values set below
    // (e.g. the Performance pill's animated GPU score bleeding into the Curiosity pill).
    ['stat-top-cpu-single', 'stat-top-cpu-multi', 'stat-top-gpu', 'stat-most-humble-score'].forEach(id => {
        cancelCounter(id);
        const el = document.getElementById(id);
        if (el) delete el.dataset.counterTarget;
    });

    if (pill === 'performance') {
        document.getElementById('stat-label-1').textContent = STATS_PILL_LABELS.performance[0];
        document.getElementById('stat-label-2').textContent = STATS_PILL_LABELS.performance[1];
        document.getElementById('stat-label-3').textContent = STATS_PILL_LABELS.performance[2];
        document.getElementById('stat-label-4').textContent = STATS_PILL_LABELS.performance[3];
        ['stat-top-cpu-single','stat-top-cpu-multi','stat-top-gpu','stat-most-humble-score']
            .forEach(id => { const el = document.getElementById(id); if (el) delete el.dataset.counterTarget; });
        renderOverviewStatsImpl();
        const perfTips = document.querySelectorAll('#stats-grid .stat-card .winner-info-tooltip');
        STAT_TOOLTIPS.performance.forEach((t, i) => { if (perfTips[i]) perfTips[i].textContent = t; });
        applyStatValueTitles();
        return;
    }

    document.getElementById('stat-label-1').textContent = STATS_PILL_LABELS[pill][0];
    document.getElementById('stat-label-2').textContent = STATS_PILL_LABELS[pill][1];
    document.getElementById('stat-label-3').textContent = STATS_PILL_LABELS[pill][2];
    document.getElementById('stat-label-4').textContent = STATS_PILL_LABELS[pill][3];

    if (pill === 'efficiency') {
        const effData = getHardwareScopedData(benchmarkData);
        const effGpuData = getHardwareScopedData(benchmarkData, { excludeDesktopGpuForMobile: true });
        const cpuPowerEff = computeCpuPowerEfficiency(effData);
        const gpuPowerEff = computeGpuPowerEfficiency(effGpuData);
        const cpuEff = computeCpuEfficiency(effData);

        // Card 1: Most Efficient CPU by power
        document.getElementById('stat-top-cpu-single').textContent = cpuPowerEff.length > 0 ? `${(Math.trunc(cpuPowerEff[0].ratio * 100) / 100).toFixed(2)} Pts / W` : '-';
        document.getElementById('stat-top-cpu-single-sub').textContent = cpuPowerEff.length > 0 ? cpuPowerEff[0].name : '-';
        document.getElementById('stat-cpu-single-second').textContent = cpuPowerEff[1] ? `#2 ${cpuPowerEff[1].name} — ${(Math.trunc(cpuPowerEff[1].ratio * 100) / 100).toFixed(2)} Pts / W` : '#2 -';
        document.getElementById('stat-cpu-single-third').textContent = cpuPowerEff[2] ? `#3 ${cpuPowerEff[2].name} — ${(Math.trunc(cpuPowerEff[2].ratio * 100) / 100).toFixed(2)} Pts / W` : '#3 -';

        // Card 2: Most Efficient GPU by power
        document.getElementById('stat-top-cpu-multi').textContent = gpuPowerEff.length > 0 ? `${(Math.trunc(gpuPowerEff[0].ratio * 100) / 100).toFixed(2)} Pts / W` : '-';
        document.getElementById('stat-top-cpu-multi-sub').textContent = gpuPowerEff.length > 0 ? gpuPowerEff[0].name : '-';
        document.getElementById('stat-cpu-multi-second').textContent = gpuPowerEff[1] ? `#2 ${gpuPowerEff[1].name} — ${(Math.trunc(gpuPowerEff[1].ratio * 100) / 100).toFixed(2)} Pts / W` : '#2 -';
        document.getElementById('stat-cpu-multi-third').textContent = gpuPowerEff[2] ? `#3 ${gpuPowerEff[2].name} — ${(Math.trunc(gpuPowerEff[2].ratio * 100) / 100).toFixed(2)} Pts / W` : '#3 -';

        // Card 3: Most Efficient CPU by clock
        document.getElementById('stat-top-gpu').textContent = cpuEff.length > 0 ? `${(Math.trunc(cpuEff[0].ratio * 100) / 100).toFixed(2)} Pts / MHz` : '-';
        document.getElementById('stat-top-gpu-sub').textContent = cpuEff.length > 0 ? cpuEff[0].name : '-';
        document.getElementById('stat-gpu-second').textContent = cpuEff[1] ? `#2 ${cpuEff[1].name} — ${(Math.trunc(cpuEff[1].ratio * 100) / 100).toFixed(2)} Pts / MHz` : '#2 -';
        document.getElementById('stat-gpu-third').textContent = cpuEff[2] ? `#3 ${cpuEff[2].name} — ${(Math.trunc(cpuEff[2].ratio * 100) / 100).toFixed(2)} Pts / MHz` : '#3 -';

        // Card 4: Best Thermal GPU
        const gpuThermalSorted = computeThermalEfficiency(effGpuData);
        document.getElementById('stat-most-humble-score').textContent = gpuThermalSorted.length > 0 ? `${(Math.trunc(gpuThermalSorted[0].ratio * 10) / 10).toFixed(1)} Pts / ºC` : '-';
        document.getElementById('stat-most-humble-hardware').textContent = gpuThermalSorted.length > 0 ? gpuThermalSorted[0].name : '-';
        document.getElementById('stat-humble-second').textContent = gpuThermalSorted[1] ? `#2 ${gpuThermalSorted[1].name} — ${(Math.trunc(gpuThermalSorted[1].ratio * 10) / 10).toFixed(1)} Pts / ºC` : '#2 -';
        document.getElementById('stat-humble-third').textContent = gpuThermalSorted[2] ? `#3 ${gpuThermalSorted[2].name} — ${(Math.trunc(gpuThermalSorted[2].ratio * 10) / 10).toFixed(1)} Pts / ºC` : '#3 -';

        const effCards = document.querySelectorAll('#stats-grid .stat-card');
        setPodiumGap(effCards[0], cpuPowerEff[0]?.ratio, cpuPowerEff[1]?.ratio);
        setPodiumGap(effCards[1], gpuPowerEff[0]?.ratio, gpuPowerEff[1]?.ratio);
        setPodiumGap(effCards[2], cpuEff[0]?.ratio, cpuEff[1]?.ratio);
        setPodiumGap(effCards[3], gpuThermalSorted[0]?.ratio, gpuThermalSorted[1]?.ratio);
    } else if (pill === 'curiosity') {
        const data = collectSpecimenData();
        const uniqueBy = (arr, keyFn) => {
            const seen = new Set();
            return arr.filter(item => {
                const k = keyFn(item);
                if (seen.has(k)) return false;
                seen.add(k);
                return true;
            });
        };

        // Card 1: Rarest CPU (highest-ranked curated rare CPU present)
        const rareCpus = resolveCuratedPodium(RARE_CPUS, data.annotated, r => r.cpu, normalizeCPU);
        document.getElementById('stat-top-cpu-single').textContent = rareCpus[0] ? rareCpus[0].name : '-';
        document.getElementById('stat-top-cpu-single-sub').textContent = rareCpus[0] ? rareCpus[0].reason : '-';
        document.getElementById('stat-cpu-single-second').textContent = rareCpus[1] ? `#2 ${rareCpus[1].name} — ${rareCpus[1].reason}` : '#2 -';
        document.getElementById('stat-cpu-single-third').textContent = rareCpus[2] ? `#3 ${rareCpus[2].name} — ${rareCpus[2].reason}` : '#3 -';

        // Deterministic tie-break for the "oldest" podiums: ascending sample count (rarest
        // first), then normalized key. Rarest-first fits the Curiosity theme and avoids a
        // ubiquitous integrated GPU dominating same-year podiums; alphabetical alone would
        // let name ordering decide the oldest model.
        const cpuSamples = {};
        data.annotated.forEach(a => { const k = normalizeCPU(a.row.cpu); cpuSamples[k] = (cpuSamples[k] || 0) + 1; });
        const gpuSamples = {};
        data.annotated.forEach(a => { const k = normalizeGPU(a.row.gpu); gpuSamples[k] = (gpuSamples[k] || 0) + 1; });

        // Card 2: Oldest CPU (lowest curated CPU year, unique model)
        const cpuWithYear = uniqueBy(
            data.annotated.filter(a => a.specimen.cpuYear)
                .sort((a, b) => {
                    const yearDiff = a.specimen.cpuYear - b.specimen.cpuYear;
                    if (yearDiff) return yearDiff;
                    const ka = normalizeCPU(a.row.cpu), kb = normalizeCPU(b.row.cpu);
                    return ((cpuSamples[ka] || 0) - (cpuSamples[kb] || 0)) || ka.localeCompare(kb);
                }),
            a => normalizeCPU(a.row.cpu)
        );
        document.getElementById('stat-top-cpu-multi').textContent = cpuWithYear[0] ? String(cpuWithYear[0].specimen.cpuYear) : '-';
        document.getElementById('stat-top-cpu-multi-sub').textContent = cpuWithYear[0] ? normalizeCPU(cpuWithYear[0].row.cpu) : '-';
        document.getElementById('stat-cpu-multi-second').textContent = cpuWithYear[1] ? `#2 ${normalizeCPU(cpuWithYear[1].row.cpu)} — ${cpuWithYear[1].specimen.cpuYear}` : '#2 -';
        document.getElementById('stat-cpu-multi-third').textContent = cpuWithYear[2] ? `#3 ${normalizeCPU(cpuWithYear[2].row.cpu)} — ${cpuWithYear[2].specimen.cpuYear}` : '#3 -';

        // Card 3: Oldest GPU (lowest curated GPU year, unique model)
        const gpuWithYear = uniqueBy(
            data.annotated.filter(a => a.specimen.gpuYear)
                .sort((a, b) => {
                    const yearDiff = a.specimen.gpuYear - b.specimen.gpuYear;
                    if (yearDiff) return yearDiff;
                    const ka = normalizeGPU(a.row.gpu), kb = normalizeGPU(b.row.gpu);
                    return ((gpuSamples[ka] || 0) - (gpuSamples[kb] || 0)) || ka.localeCompare(kb);
                }),
            a => normalizeGPU(a.row.gpu)
        );
        document.getElementById('stat-top-gpu').textContent = gpuWithYear[0] ? String(gpuWithYear[0].specimen.gpuYear) : '-';
        document.getElementById('stat-top-gpu-sub').textContent = gpuWithYear[0] ? normalizeGPU(gpuWithYear[0].row.gpu) : '-';
        document.getElementById('stat-gpu-second').textContent = gpuWithYear[1] ? `#2 ${normalizeGPU(gpuWithYear[1].row.gpu)} — ${gpuWithYear[1].specimen.gpuYear}` : '#2 -';
        document.getElementById('stat-gpu-third').textContent = gpuWithYear[2] ? `#3 ${normalizeGPU(gpuWithYear[2].row.gpu)} — ${gpuWithYear[2].specimen.gpuYear}` : '#3 -';

        // Card 4: Rarest GPU (highest-ranked curated rare GPU present)
        const rareGpus = resolveCuratedPodium(RARE_GPUS, data.annotated, r => r.gpu, normalizeGPU);
        document.getElementById('stat-most-humble-score').textContent = rareGpus[0] ? rareGpus[0].name : '-';
        document.getElementById('stat-most-humble-hardware').textContent = rareGpus[0] ? rareGpus[0].reason : '-';
        document.getElementById('stat-humble-second').textContent = rareGpus[1] ? `#2 ${rareGpus[1].name} — ${rareGpus[1].reason}` : '#2 -';
        document.getElementById('stat-humble-third').textContent = rareGpus[2] ? `#3 ${rareGpus[2].name} — ${rareGpus[2].reason}` : '#3 -';
        clearPodiumGaps();
    }

    // Update help tooltips
    const tips = document.querySelectorAll('#stats-grid .stat-card .winner-info-tooltip');
    STAT_TOOLTIPS[pill].forEach((t, i) => { if (tips[i]) tips[i].textContent = t; });
    applyStatValueTitles();
}

function renderOverviewStatsImpl() {
    
    function bestPerModel(data, scoreField, normalizeFn, unknownStr) {
        const best = {};
        data.filter(r => r[scoreField] !== null).forEach(r => {
            const key = normalizeFn(r);
            if (!key || key === unknownStr) return;
            if (!best[key] || r[scoreField] > best[key][scoreField]) best[key] = r;
        });
        return Object.values(best).sort((a, b) => b[scoreField] - a[scoreField]).slice(0, 3);
    }

    const scopedPerfData = getHardwareScopedData(benchmarkData);
    const scopedPerfGpuData = getHardwareScopedData(benchmarkData, { excludeDesktopGpuForMobile: true });

    const singleTop = bestPerModel(scopedPerfData, 'cpuSingle', r => normalizeCPU(r.cpu), 'Unknown CPU');
    if (singleTop[0]) {
        document.getElementById('stat-top-cpu-single').textContent = animateCounter('stat-top-cpu-single', singleTop[0].cpuSingle || 0);
        document.getElementById('stat-top-cpu-single-sub').textContent = trunc(normalizeCPU(singleTop[0].cpu));
        document.getElementById('stat-cpu-single-second').textContent = singleTop[1] ? `#2 ${trunc(normalizeCPU(singleTop[1].cpu))} — ${singleTop[1].cpuSingle.toLocaleString()}` : '#2 -';
        document.getElementById('stat-cpu-single-third').textContent = singleTop[2] ? `#3 ${trunc(normalizeCPU(singleTop[2].cpu))} — ${singleTop[2].cpuSingle.toLocaleString()}` : '#3 -';
    }

    const multiTop = bestPerModel(scopedPerfData, 'cpuMulti', r => normalizeCPU(r.cpu), 'Unknown CPU');
    if (multiTop[0]) {
        document.getElementById('stat-top-cpu-multi').textContent = animateCounter('stat-top-cpu-multi', multiTop[0].cpuMulti || 0, true);
        document.getElementById('stat-top-cpu-multi-sub').textContent = trunc(normalizeCPU(multiTop[0].cpu));
        document.getElementById('stat-cpu-multi-second').textContent = multiTop[1] ? `#2 ${trunc(normalizeCPU(multiTop[1].cpu))} — ${multiTop[1].cpuMulti.toLocaleString()}` : '#2 -';
        document.getElementById('stat-cpu-multi-third').textContent = multiTop[2] ? `#3 ${trunc(normalizeCPU(multiTop[2].cpu))} — ${multiTop[2].cpuMulti.toLocaleString()}` : '#3 -';
    }

    const gpuTop = bestPerModel(scopedPerfGpuData, 'gpuScore', r => normalizeGPU(r.gpu), 'Unknown GPU');
    if (gpuTop[0]) {
        document.getElementById('stat-top-gpu').textContent = animateCounter('stat-top-gpu', gpuTop[0].gpuScore || 0, true);
        document.getElementById('stat-top-gpu-sub').textContent = trunc(normalizeGPU(gpuTop[0].gpu));
        document.getElementById('stat-gpu-second').textContent = gpuTop[1] ? `#2 ${trunc(normalizeGPU(gpuTop[1].gpu))} — ${gpuTop[1].gpuScore.toLocaleString()}` : '#2 -';
        document.getElementById('stat-gpu-third').textContent = gpuTop[2] ? `#3 ${trunc(normalizeGPU(gpuTop[2].gpu))} — ${gpuTop[2].gpuScore.toLocaleString()}` : '#3 -';
    }

    const humbles = [...scopedPerfData]
        .filter(r => r.mainScore !== null && r.mainScore > 0)
        .sort((a, b) => a.mainScore - b.mainScore)
        .slice(0, 3);
    if (humbles[0]) {
        document.getElementById('stat-most-humble-score').textContent = animateCounter('stat-most-humble-score', humbles[0].mainScore);
        document.getElementById('stat-most-humble-hardware').textContent = trunc(normalizeCPU(humbles[0].cpu) + ' + ' + normalizeGPU(humbles[0].gpu));
        document.getElementById('stat-humble-second').textContent = humbles[1] ? `#2 ${trunc(normalizeCPU(humbles[1].cpu) + ' + ' + normalizeGPU(humbles[1].gpu))} — ${humbles[1].mainScore.toLocaleString()}` : '#2 -';
        document.getElementById('stat-humble-third').textContent = humbles[2] ? `#3 ${trunc(normalizeCPU(humbles[2].cpu) + ' + ' + normalizeGPU(humbles[2].gpu))} — ${humbles[2].mainScore.toLocaleString()}` : '#3 -';
    }

    const perfCards = document.querySelectorAll('#stats-grid .stat-card');
    setPodiumGap(perfCards[0], singleTop[0]?.cpuSingle, singleTop[1]?.cpuSingle);
    setPodiumGap(perfCards[1], multiTop[0]?.cpuMulti, multiTop[1]?.cpuMulti);
    setPodiumGap(perfCards[2], gpuTop[0]?.gpuScore, gpuTop[1]?.gpuScore);
    setPodiumGap(perfCards[3], humbles[0]?.mainScore, humbles[1]?.mainScore);
}

const TRUNC = 30;
function trunc(s) { return s && s.length > TRUNC ? s.substring(0, TRUNC - 3) + '...' : s || '-'; }
// Keep the sortable table headers and the "Newest" toolbar toggle in sync with currentSort.
function syncLeaderboardSortUi() {
    let iconChanged = false;
    const isDateSort = currentSort.column === 'date';

    document.querySelectorAll('#leaderboard-table th.sortable').forEach(header => {
        header.classList.remove('sorted-asc', 'sorted-desc');
        const isActive = !isDateSort && header.getAttribute('data-sort') === currentSort.column;
        if (isActive) {
            header.classList.add(currentSort.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
        }
        // Lucide replaces the original <i> with an <svg> that keeps data-lucide,
        // so target either form instead of assuming an <i> is still there.
        const icon = header.querySelector('[data-lucide]');
        if (!icon) return;
        const desired = isActive
            ? (currentSort.direction === 'asc' ? 'chevron-up' : 'chevron-down')
            : 'chevrons-up-down';
        if (icon.getAttribute('data-lucide') !== desired) {
            icon.setAttribute('data-lucide', desired);
            iconChanged = true;
        }
    });

    const newestBtn = document.getElementById('sort-newest-btn');
    if (newestBtn) {
        newestBtn.classList.toggle('active', isDateSort);
        newestBtn.setAttribute('aria-pressed', isDateSort ? 'true' : 'false');
    }

    if (iconChanged && window.lucide) lucide.createIcons();
}

function handleSort(column) {
    let direction = 'asc';
    if (currentSort.column === column && currentSort.direction === 'asc') {
        direction = 'desc';
    }

    currentSort = { column, direction };
    syncLeaderboardSortUi();

    sortData(column, direction);
    renderTable();
}

// Toggle the "by submission date, newest first" ordering.
function applyNewestSort() {
    if (currentSort.column === 'date') {
        currentSort = { column: 'mainScore', direction: 'desc' };
    } else {
        currentSort = { column: 'date', direction: 'desc' };
        // In "Best per Contributor" the visible date belongs to each user's best run,
        // not their latest submission, so show every run to keep the order meaningful.
        if (leaderboardGrouping !== 'all') setLeaderboardGrouping('all');
    }
    handleFilterChange();
}

// Sort Logic Helper
function getRowCpuEff(r) {
    if (!r || r.cpuSingle === null || r.cpuMaxFreq === null || r.cpuMaxFreq <= 0) return null;
    return r.cpuSingle / r.cpuMaxFreq;
}

function getRowGpuEff(r) {
    if (!r || r.gpuScore === null || r.gpuMaxFreq === null || r.gpuMaxFreq <= 0) return null;
    return r.gpuScore / r.gpuMaxFreq;
}

function sortData(column, direction) {
    const isAsc = direction === 'asc';
    
    filteredData.sort((a, b) => {
        let valA, valB;
        
        switch (column) {
            case 'rank':
                // Rank is based on Main Score descending
                valA = a.mainScore || 0;
                valB = b.mainScore || 0;
                // Swap values to match direction (rank 1 = highest main score)
                return isAsc ? valB - valA : valA - valB;
            case 'clientId':
                valA = a.clientId.toLowerCase();
                valB = b.clientId.toLowerCase();
                break;
            case 'cpu':
                valA = a.cpu.toLowerCase();
                valB = b.cpu.toLowerCase();
                break;
            case 'cpuMaxFreq':
                valA = a.cpuMaxFreq || 0;
                valB = b.cpuMaxFreq || 0;
                break;
            case 'ram':
                valA = a.ram.toLowerCase();
                valB = b.ram.toLowerCase();
                break;
            case 'gpu':
                valA = a.gpu.toLowerCase();
                valB = b.gpu.toLowerCase();
                break;
            case 'gpuMaxFreq':
                valA = a.gpuMaxFreq || 0;
                valB = b.gpuMaxFreq || 0;
                break;
            case 'cpuEff':
                valA = getRowCpuEff(a) || 0;
                valB = getRowCpuEff(b) || 0;
                break;
            case 'gpuEff':
                valA = getRowGpuEff(a) || 0;
                valB = getRowGpuEff(b) || 0;
                break;
            case 'vram':
                valA = a.vram.toLowerCase();
                valB = b.vram.toLowerCase();
                break;
            case 'os':
                valA = a.os.toLowerCase();
                valB = b.os.toLowerCase();
                break;
            case 'kernel':
                valA = a.kernel.toLowerCase();
                valB = b.kernel.toLowerCase();
                break;
            case 'mainScore':
                valA = a.mainScore || 0;
                valB = b.mainScore || 0;
                break;
            case 'cpuSingle':
                valA = a.cpuSingle || 0;
                valB = b.cpuSingle || 0;
                break;
            case 'cpuMulti':
                valA = a.cpuMulti || 0;
                valB = b.cpuMulti || 0;
                break;
            case 'gpuScore':
                valA = a.gpuScore || 0;
                valB = b.gpuScore || 0;
                break;
            case 'date': {
                const kA = formatRunTimestampKey(a.dateTime);
                const kB = formatRunTimestampKey(b.dateTime);
                if (!kA && !kB) { valA = valB = 0; break; }
                if (!kA) { valA = 0; valB = 1; break; }
                if (!kB) { valA = 1; valB = 0; break; }
                valA = Number(kA);
                valB = Number(kB);
                break;
            }
            default:
                valA = a.mainScore || 0;
                valB = b.mainScore || 0;
        }
        
        if (valA < valB) return isAsc ? -1 : 1;
        if (valA > valB) return isAsc ? 1 : -1;
        return 0;
    });
}

// Helper to highlight search matches safely
function highlightText(text, query) {
    if (!text) return '';
    if (!query) return text;
    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) return text;
    
    const escapedQuery = cleanQuery.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return text.toString().replace(regex, '<mark class="search-highlight">$1</mark>');
}

// Render Table Rows
function updatePinnedColumnWidth() {
    const table = document.getElementById('leaderboard-table');
    if (!table) return;
    const firstCol = table.querySelector('thead th:nth-child(1)');
    if (!firstCol) return;
    const w = firstCol.getBoundingClientRect().width;
    if (w > 0) table.style.setProperty('--pin-col1-width', w + 'px');
}

function formatInlineDeltaBadge(val, baseVal) {
    if (!pinnedBaselineRow || typeof val !== 'number' || typeof baseVal !== 'number' || baseVal <= 0) return '';
    const pct = ((val - baseVal) / baseVal) * 100;
    const rounded = Math.round(pct * 10) / 10;
    const cls = rounded > 0 ? 'pos' : rounded < 0 ? 'neg' : 'zero';
    const sign = rounded > 0 ? '+' : '';
    return `<span class="lb-delta-badge ${cls}">${sign}${rounded}%</span>`;
}

function renderTable() {
    const tbody = document.getElementById('leaderboard-body');
    const searchQuery = document.getElementById('search-input')?.value?.trim() || '';

    const countEl = document.getElementById('leaderboard-count');
    const totalResults = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / LEADERBOARD_PAGE_SIZE));
    if (leaderboardPage > totalPages) leaderboardPage = totalPages;

    if (countEl) {
        const modeLabel = leaderboardGrouping === 'best' ? 'contributors' : 'runs';
        countEl.textContent = `${totalResults.toLocaleString()} ${totalResults === 1 ? 'result' : modeLabel}`;
    }

    const bannerEl = document.getElementById('pinned-baseline-banner');
    const bannerTextEl = document.getElementById('pinned-baseline-text');
    if (bannerEl && bannerTextEl) {
        if (pinnedBaselineRow) {
            bannerEl.hidden = false;
            bannerTextEl.textContent = `Baseline: ${normalizeCPU(pinnedBaselineRow.cpu)} + ${normalizeGPU(pinnedBaselineRow.gpu)}`;
        } else {
            bannerEl.hidden = true;
        }
    }

    const pagEl = document.getElementById('leaderboard-pagination');
    const pageInfoEl = document.getElementById('lb-page-info');
    const prevBtn = document.getElementById('lb-prev-btn');
    const nextBtn = document.getElementById('lb-next-btn');
    if (pagEl) {
        pagEl.hidden = totalResults <= LEADERBOARD_PAGE_SIZE;
        if (pageInfoEl) pageInfoEl.textContent = `Page ${leaderboardPage} of ${totalPages}`;
        if (prevBtn) prevBtn.disabled = leaderboardPage <= 1;
        if (nextBtn) nextBtn.disabled = leaderboardPage >= totalPages;
    }

    if (totalResults === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                    No benchmark results match your search or filters.
                </td>
            </tr>
        `;
        return;
    }

    const sortedByScore = [...benchmarkData].sort((a, b) => (b.mainScore || 0) - (a.mainScore || 0));
    const maxMain = sortedByScore[0]?.mainScore || 1;
    const startIdx = (leaderboardPage - 1) * LEADERBOARD_PAGE_SIZE;
    const pageRows = filteredData.slice(startIdx, startIdx + LEADERBOARD_PAGE_SIZE);

    tbody.innerHTML = '';
    const compareActive = compareState.active;

    pageRows.forEach(row => {
        const absoluteRank = sortedByScore.findIndex(r => r === row) + 1;
        let rankContent = `${absoluteRank}`;
        if (absoluteRank === 1) {
            rankContent = `<i data-lucide="trophy" style="display: inline-block; width: 13px; height: 13px; margin-right: 4px; vertical-align: text-bottom; color: #ffd700; fill: rgba(255, 215, 0, 0.2);"></i>${absoluteRank}`;
        } else if (absoluteRank === 2) {
            rankContent = `<i data-lucide="trophy" style="display: inline-block; width: 13px; height: 13px; margin-right: 4px; vertical-align: text-bottom; color: #c0c0c0; fill: rgba(192, 192, 192, 0.2);"></i>${absoluteRank}`;
        } else if (absoluteRank === 3) {
            rankContent = `<i data-lucide="trophy" style="display: inline-block; width: 13px; height: 13px; margin-right: 4px; vertical-align: text-bottom; color: #cd7f32; fill: rgba(205, 127, 50, 0.2);"></i>${absoluteRank}`;
        }

        const compareSelected = isCompareSelected(row);
        const isPinned = pinnedBaselineRow === row;
        const formFactor = classifyDevice(row);
        const displayName = getDisplayName(row);
        const isNamed = row.user && row.user.toLowerCase() !== 'anonymous';

        const contribHtml = row.clientId === 'N/D'
            ? '<span class="nd-cell">N/D</span>'
            : isNamed
                ? `<span class="client-id-badge clickable" role="button" tabindex="0" title="Show all tests from ${escapeFilterHtml(row.user)}" data-user="${escapeFilterHtml(row.user)}"><span class="client-id-text">${highlightText(displayName, searchQuery)}</span></span>`
                : `<span class="client-id-badge"><span class="client-id-text">${highlightText(displayName, searchQuery)}</span></span>`;

        const mainPctWidth = row.mainScore ? Math.min(100, Math.round((row.mainScore / maxMain) * 100)) : 0;
        const base = pinnedBaselineRow && pinnedBaselineRow !== row ? pinnedBaselineRow : null;
        const cpuEffVal = getRowCpuEff(row);
        const gpuEffVal = getRowGpuEff(row);
        const baseCpuEff = base ? getRowCpuEff(base) : null;
        const baseGpuEff = base ? getRowGpuEff(base) : null;

        const tr = document.createElement('tr');
        tr.__benchmarkRow = row;
        tr.className = 'lb-main-row';
        if (compareSelected) tr.classList.add('compare-selected');
        if (isPinned) tr.classList.add('lb-pinned-baseline');

        tr.innerHTML = `
            <td class="rank-cell"><span class="rank-content"><input type="checkbox" class="compare-row-checkbox"${compareSelected ? ' checked' : ''} aria-label="Select ${escapeFilterHtml(displayName)} benchmark run"><span class="rank-number">${rankContent}</span></span></td>
            <td>
                <div class="lb-hw-cell">
                    <div class="lb-hw-primary">${highlightText(row.cpu, searchQuery)} + ${highlightText(row.gpu, searchQuery)}</div>
                    <div class="lb-hw-sub">
                        ${contribHtml}
                        <span class="lb-form-tag">${formFactor}</span>
                        <span>${row.ram || 'N/D'}</span>
                    </div>
                </div>
            </td>
            <td title="${escapeFilterHtml(row.os || '')}">${highlightText(row.os && row.os.length > 22 ? row.os.substring(0, 22) + '…' : (row.os || 'N/D'), searchQuery)}</td>
            <td class="score-cell main">
                <div class="lb-score-wrap">
                    <div class="lb-score-top">
                        <span>${row.mainScore ? row.mainScore.toLocaleString() : '<span class="nd-cell">N/D</span>'}</span>
                        ${base ? formatInlineDeltaBadge(row.mainScore, base.mainScore) : ''}
                    </div>
                    <div class="lb-score-bar-track"><div class="lb-score-bar-fill" style="width:${mainPctWidth}%"></div></div>
                </div>
            </td>
            <td class="score-cell secondary">
                <div class="lb-score-top">
                    <span>${row.cpuSingle ? row.cpuSingle.toLocaleString() : 'N/D'}</span>
                    ${base ? formatInlineDeltaBadge(row.cpuSingle, base.cpuSingle) : ''}
                </div>
                <div class="lb-hw-sub">MT: ${row.cpuMulti ? row.cpuMulti.toLocaleString() : 'N/D'} ${base ? formatInlineDeltaBadge(row.cpuMulti, base.cpuMulti) : ''}</div>
            </td>
            <td class="score-cell secondary">
                <div class="lb-score-top">
                    <span>${row.gpuScore ? row.gpuScore.toLocaleString() : '<span class="nd-cell">N/D</span>'}</span>
                    ${base ? formatInlineDeltaBadge(row.gpuScore, base.gpuScore) : ''}
                </div>
                <div class="lb-hw-sub">RT: ${row.gpuRt ? row.gpuRt.toLocaleString() : 'N/D'} ${base ? formatInlineDeltaBadge(row.gpuRt, base.gpuRt) : ''}</div>
            </td>
            <td class="score-cell secondary">
                <div class="lb-score-top">
                    <span>${cpuEffVal !== null ? (Math.trunc(cpuEffVal * 100) / 100).toFixed(2) : '<span class="nd-cell">N/D</span>'}</span>
                    ${base ? formatInlineDeltaBadge(cpuEffVal, baseCpuEff) : ''}
                </div>
                <div class="lb-hw-sub">${cpuEffVal !== null ? 'Pts/MHz' : ''}</div>
            </td>
            <td class="score-cell secondary">
                <div class="lb-score-top">
                    <span>${gpuEffVal !== null ? (Math.trunc(gpuEffVal * 100) / 100).toFixed(2) : '<span class="nd-cell">N/D</span>'}</span>
                    ${base ? formatInlineDeltaBadge(gpuEffVal, baseGpuEff) : ''}
                </div>
                <div class="lb-hw-sub">${gpuEffVal !== null ? 'Pts/MHz' : ''}</div>
            </td>
            <td>
                <div class="lb-row-actions">
                    <button type="button" class="lb-action-btn lb-pin-btn${isPinned ? ' active' : ''}" title="${isPinned ? 'Unpin baseline' : 'Pin as baseline'}">${isPinned ? 'Pinned' : 'Pin'}</button>
                    <button type="button" class="lb-action-btn lb-cmp-btn${compareSelected ? ' active' : ''}" title="Select for side-by-side comparison">${compareSelected ? 'Added' : 'Compare'}</button>
                    <button type="button" class="lb-action-btn lb-share-btn" title="Copy direct link to this test"><i data-lucide="share-2" style="width:12px;height:12px;" aria-hidden="true"></i></button>
                </div>
            </td>
        `;

        const userBadge = tr.querySelector('.client-id-badge.clickable');
        if (userBadge) {
            const name = userBadge.getAttribute('data-user');
            userBadge.addEventListener('click', (e) => { e.stopPropagation(); openLeaderboardForUser(name); });
            userBadge.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLeaderboardForUser(name); }
            });
        }

        const pinBtn = tr.querySelector('.lb-pin-btn');
        if (pinBtn) {
            pinBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                pinnedBaselineRow = (pinnedBaselineRow === row) ? null : row;
                renderTable();
            });
        }

        const cmpBtn = tr.querySelector('.lb-cmp-btn');
        if (cmpBtn) {
            cmpBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                compareState.active = true;
                if (pinnedBaselineRow && pinnedBaselineRow !== row) {
                    compareState.selection = [pinnedBaselineRow, row];
                    compareState.baseline = pinnedBaselineRow;
                    updateCompareUI();
                    refreshVisibleCompareRows();
                    openCompareView();
                    return;
                }
                toggleCompareSelection(row);
                renderTable();
            });
        }

        const shareBtn = tr.querySelector('.lb-share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const runId = getRunId(row);
                const shareUrl = `${window.location.origin}${window.location.pathname}?run=${encodeURIComponent(runId)}`;
                copyShareLink(shareUrl, shareBtn);
            });
        }

        const compareCheckbox = tr.querySelector('.compare-row-checkbox');
        if (compareCheckbox) {
            compareCheckbox.addEventListener('click', (e) => e.stopPropagation());
            compareCheckbox.addEventListener('change', (e) => {
                e.stopPropagation();
                compareState.active = true;
                toggleCompareSelection(row);
            });
        }

        tr.addEventListener('click', (e) => {
            if (e.target.closest('input, button, a, .client-id-badge')) return;
            expandedLeaderboardRow = (expandedLeaderboardRow === row) ? null : row;
            renderTable();
        });

        tbody.appendChild(tr);

        if (expandedLeaderboardRow === row) {
            const detailTr = document.createElement('tr');
            detailTr.className = 'leaderboard-detail-row';
            detailTr.innerHTML = `
                <td colspan="9">
                    <div class="lb-detail-grid">
                        <div class="lb-detail-item"><span class="lb-detail-label">CPU Max Freq</span><span class="lb-detail-val">${row.cpuMaxFreq ? `${row.cpuMaxFreq.toLocaleString()} MHz` : 'N/D'}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">GPU Max Freq</span><span class="lb-detail-val">${row.gpuMaxFreq ? `${row.gpuMaxFreq.toLocaleString()} MHz` : 'N/D'}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">VRAM</span><span class="lb-detail-val">${escapeFilterHtml(row.vram || 'N/D')}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">Kernel</span><span class="lb-detail-val">${escapeFilterHtml(row.kernel || 'N/D')}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">Driver</span><span class="lb-detail-val">${escapeFilterHtml(row.driver || 'N/D')}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">GOverlay</span><span class="lb-detail-val">${escapeFilterHtml(row.goverlayVersion || 'N/D')}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">Client ID</span><span class="lb-detail-val">${escapeFilterHtml(row.clientId || 'N/D')}</span></div>
                        <div class="lb-detail-item"><span class="lb-detail-label">Date</span><span class="lb-detail-val">${escapeFilterHtml(row.dateTime || 'N/D')}</span></div>
                    </div>
                </td>
            `;
            tbody.appendChild(detailTr);
        }
    });

    if (window.lucide) {
        lucide.createIcons();
    }
}

// Helper to parse dates in format DD/MM/YYYY HH:MM:SS or YYYY-MM-DD HH:MM:SS
function parseDate(dateStr) {
    if (!dateStr || dateStr === 'N/D') return null;
    const datePart = dateStr.split(' ')[0];
    if (datePart.includes('-')) {
        const parts = datePart.split('-');
        if (parts.length < 3) return null;
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else if (datePart.includes('/')) {
        const parts = datePart.split('/');
        if (parts.length < 3) return null;
        return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
    }
    return null;
}

function normalizeDate(str) {
    if (!str || str === 'N/D') return 'N/D';
    const d = parseDate(str);
    if (!d) return str;
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const timePart = str.includes(' ') ? str.split(' ').slice(1).join(' ') : '';
    const time = timePart && /^\d{2}:\d{2}:\d{2}/.test(timePart.trim()) ? timePart.trim() : '';
    return time ? `${dd}/${mm}/${d.getFullYear()}, ${time}` : `${dd}/${mm}/${d.getFullYear()}`;
}

// Helper to normalize CPU names for popularity chart
function normalizeCPU(name) {
    if (!name) return 'Unknown CPU';
    let clean = name.replace(/^(AMD|Intel|Intel\(R\))\s+/i, '');
    clean = clean.replace(/\s+\d+-Core$/i, ''); // strip " 16-Core" etc.
    clean = clean.replace(/\s+Eight-Core$/i, ''); // strip " Eight-Core"
    clean = clean.replace(/\s+@\s+\d+\.\d+GHz.*/i, ''); // strip "@ 4.00GHz" etc.
    if (/^eng\s*sample/i.test(clean)) return 'AMD Engineering Sample';
    if (/^100-0000\d+$/i.test(clean)) return `AMD Engineering Sample (${clean})`;
    if (/^dg1501/i.test(clean)) return 'PS4 Pro APU (AMD)';
    if (/^dg\d{3,}/i.test(clean)) return 'PlayStation 4 APU (AMD)';
    if (/^bc-?250/i.test(clean)) return 'PS5 APU (BC-250)';
    if (/^(liverpool|jaguar)\b/i.test(clean)) return 'PlayStation 4 APU (AMD)';
    if (/^Custom(?:\s+CPU)?\s+1772$/i.test(clean)) return 'Steam Machine';
    return clean.replace(/\s+/g, ' ').trim();
}

// Helper to normalize GPU names for popularity chart
function normalizeGPU(name) {
    if (!name) return 'Unknown GPU';
    if (/^(AMD\s*)?Radeon\s*Graphics|^Graphics$/i.test(name.trim())) return 'AMD Vega';
    let clean = name.replace(/^(AMD|Intel|NVIDIA|Radeon|Intel\(R\))\s+/i, '');
    clean = clean.replace(/(?:^\s*|\s+)Graphics.*/i, ''); // strip " Graphics"
    clean = clean.replace(/\(tm\)/gi, '');
    clean = clean.replace(/\(R\)/gi, '');
    clean = clean.replace(/Laptop\s+GPU/gi, 'Mobile');
    clean = clean.trim();
    if (/^AMD\s*Vega|^Vega\s*\d|^Vega$|^Radeon.*Vega|^RX\s*Vega/i.test(clean)) return 'AMD Vega';
    if (/^100-0000\d+$/i.test(clean)) return `AMD Engineering Sample (${clean})`;
    if (/^dg1501/i.test(clean)) return 'PS4 Pro APU (AMD)';
    if (/^dg\d{3,}/i.test(clean)) return 'PlayStation 4 APU (AMD)';
    if (/^bc-?250/i.test(clean)) return 'PS5 APU (BC-250)';
    if (/^(liverpool|jaguar)\b/i.test(clean)) return 'PlayStation 4 APU (AMD)';
    if (/^Custom(?:\s+CPU)?\s+1772$/i.test(clean)) return 'Steam Machine';
    return clean.replace(/\s+/g, ' ').trim();
}

// Helper to normalize OS / distribution names to a canonical family.
// Collapses version/edition/variant suffixes (e.g. "Fedora Linux 44 (KDE
// Plasma Desktop Edition)", "Fedora 44 KDE", "Fedora Linux 44 (Forty Four)")
// into a single "Fedora" series so charts don't explode into near-duplicates.
function normalizeOSName(os) {
    const raw = (os || '').trim();
    if (!raw || raw === 'N/D') return 'Other';
    const o = raw.toLowerCase();
    if (o.includes('cachyos') || o.includes('cachy os')) return 'CachyOS';
    if (o.includes('arch')) return 'Arch Linux';
    if (o.includes('endeavouros') || o.includes('endeavour os')) return 'EndeavourOS';
    if (o.includes('manjaro')) return 'Manjaro';
    if (o.includes('garuda')) return 'Garuda';
    if (o.includes('pikaos') || o.includes('pika os')) return 'PikaOS';
    if (o.includes('steamos')) return 'SteamOS';
    if (o.includes('bazzite')) return 'Bazzite';
    if (o.includes('nobara')) return 'Nobara';
    if (o.includes('mint')) return 'Linux Mint';
    if (o.includes('pop!_os') || o.includes('pop_os')) return 'Pop!_OS';
    if (o.includes('zorin')) return 'Zorin OS';
    if (o.includes('ubuntu')) return 'Ubuntu';
    if (o.includes('fedora')) return 'Fedora';
    if (o.includes('debian')) return 'Debian';
    return raw.split(' ')[0];
}

// Normalize GOverlay version strings: Google Sheets can interpret the build
// number as a year (e.g., "1.8.2007" -> "1.8.7", "1.9.2001" -> "1.9.1").
function normalizeGoverlayVersion(v) {
    if (!v || v === 'N/D') return 'N/D';
    const s = String(v).trim();
    const parts = s.split('.');
    if (parts.length !== 3) return s;
    const buildNum = parseInt(parts[2], 10);
    if (isNaN(buildNum)) return s;
    let build = buildNum;
    if (buildNum >= 2000 && buildNum <= 2099) {
        build = buildNum - 2000;
    }
    return `${parts[0]}.${parts[1]}.${build}`;
}

// Compute median of a numeric array
function median(arr) {
    if (!arr || arr.length === 0) return 0;
    const sorted = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Classify a normalized GPU name into a canonical family
function classifyGPUFamily(normalizedName) {
    if (!normalizedName) return null;
    const name = normalizedName.trim();
    const lower = name.toLowerCase();

    // Mobile: check suffix first (before desktop classification)
    const isMobile = /\b(mobile|laptop)\b/i.test(name);

    // AMD Radeon families
    if (/\brx\s*5\d{2}(?:\s*xt)?\b/i.test(lower) || /\brx\s*5xx\b/i.test(lower) || /580\s*series/i.test(lower) || /590\s*series/i.test(lower))
        return 'RX 500';
    if (/\brx\s*vega\b/i.test(lower) || lower === 'amd vega')
        return 'RX Vega';
    if (/\brx\s*5\d{3}\b/i.test(lower))
        return 'RX 5000';
    if (/\brx\s*6\d{3}\b/i.test(lower))
        return 'RX 6000';
    if (/\brx\s*7\d{3}\b/i.test(lower))
        return 'RX 7000';
    if (/\brx\s*9\d{3}\b/i.test(lower))
        return 'RX 9000';

    // NVIDIA GeForce families
    if (/\bgtx?\s*9\d{2}\b/i.test(lower))
        return isMobile ? 'GTX 900 Mobile' : 'GTX 900';
    if (/\bgtx?\s*10\d{2}\b/i.test(lower))
        return isMobile ? 'GTX 10 Mobile' : 'GTX 10';
    if (/\bgtx?\s*16\d{2}\b/i.test(lower))
        return isMobile ? 'GTX 16 Mobile' : 'GTX 16';
    if (/\brtx?\s*20\d{2}\b/i.test(lower))
        return isMobile ? 'RTX 20 Mobile' : 'RTX 20';
    if (/\brtx?\s*30\d{2}\b/i.test(lower))
        return isMobile ? 'RTX 30 Mobile' : 'RTX 30';
    if (/\brtx?\s*40\d{2}\b/i.test(lower))
        return isMobile ? 'RTX 40 Mobile' : 'RTX 40';
    if (/\brtx?\s*50\d{2}\b/i.test(lower))
        return isMobile ? 'RTX 50 Mobile' : 'RTX 50';

    // Intel Arc families
    if (/\barc\s*a\d/i.test(lower))
        return 'Arc A-Series';
    if (/\barc\s*b\d/i.test(lower))
        return 'Arc B-Series';

    return null;
}

// Classify a normalized CPU name into a canonical family
function classifyCPUFamily(normalizedName) {
    if (!normalizedName) return null;
    const name = normalizedName.trim();
    const lower = name.toLowerCase();

    // Exclude non-CPU devices
    if (/raspberry|orange pi|custom apu|steam deck|steam machine|mali/i.test(lower)) return null;

    // Mobile: check suffix H/HX/HK/HS/U/Y
    const isMobile = /\b\d{3,4}(h|hs|hx|u|y)\b/i.test(lower) || /ryzen ai.*\b(hx|hs)\b/i.test(lower) || /z1\s*extreme/i.test(lower);

    // AMD Ryzen (X3D, XT, G, etc. variants all same family)
    const ryzenMatch = lower.match(/ryzen\s*(ai\s*)?\s*[3579]\s*(\d)(\d{3})/i);
    if (ryzenMatch) {
        const gen = parseInt(ryzenMatch[2]);
        const familyNum = ryzenMatch[1] ? `Ryzen AI ${gen}00` : `Ryzen ${gen}000`;
        return isMobile ? `${familyNum} Mobile` : familyNum;
    }
    // Ryzen Z1
    if (/ryzen\s+z1/i.test(lower)) return 'Ryzen Z1';

    // Intel Core: try "Xth Gen" prefix first
    const genMatch = lower.match(/(\d+)(?:th|st|nd|rd)\s*gen\s*(?:intel\s*)?(?:core\s*)?[iu]?[3579][-_]/i);
    if (genMatch) {
        const gen = genMatch[1];
        return isMobile ? `Core ${gen}th Gen Mobile` : `Core ${gen}th Gen`;
    }

    // Intel: 5-digit model (e.g., i7-12700K → Core 12th Gen)
    const intel5Match = lower.match(/[iu][3579][-_](\d{2})\d{3}/i);
    if (intel5Match) {
        const gen = parseInt(intel5Match[1]);
        if (gen >= 10) return isMobile ? `Core ${gen}th Gen Mobile` : `Core ${gen}th Gen`;
    }

    // Intel: 4-digit model (e.g., i7-4790K → Core 4th Gen)
    const intel4Match = lower.match(/[iu][3579][-_](\d)\d{3}/i);
    if (intel4Match) {
        const gen = parseInt(intel4Match[1]);
        if (gen >= 2 && gen <= 9) return `Core ${gen}th Gen`;
    }

    // AMD with "with Radeon Graphics" suffix — already matched above
    // Remaining APUs with Radeon
    if (/ryzen.*with radeon/i.test(lower)) return null;

    return null;
}

// Helper to get top hardware by frequency
function getTopHardware(data, type, limit = 10, order = 'desc') {
    const counts = {};
    data.forEach(r => {
        const name = type === 'cpu' ? normalizeCPU(r.cpu) : normalizeGPU(r.gpu);
        if (name && name !== 'Unknown CPU' && name !== 'Unknown GPU' && name !== 'N/D') {
            counts[name] = (counts[name] || 0) + 1;
        }
    });
    return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => order === 'asc'
            ? (a.count - b.count) || a.name.localeCompare(b.name)
            : (b.count - a.count) || a.name.localeCompare(b.name))
        .slice(0, limit);
}

// Helper to get OS distribution
function getOSDistribution(data) {
    const osMap = {};
    data.forEach(r => {
        const osClean = normalizeOSName(r.os || 'Unknown OS') || 'Other';
        osMap[osClean] = (osMap[osClean] || 0) + 1;
    });

    // Sort operating systems by frequency descending
    const sortedOS = Object.entries(osMap).sort((a, b) => b[1] - a[1]);

    if (sortedOS.length <= 10) {
        const result = {};
        sortedOS.forEach(([key, val]) => {
            result[key] = val;
        });
        return result;
    }

    // Top 10 most used
    const top10 = sortedOS.slice(0, 10);
    const others = sortedOS.slice(10);
    
    // Sum all others
    const otherSum = others.reduce((sum, curr) => sum + curr[1], 0);

    const finalMap = {};
    top10.forEach(([key, val]) => {
        finalMap[key] = val;
    });

    // Add/merge into 'Other'
    finalMap['Other'] = (finalMap['Other'] || 0) + otherSum;

    return finalMap;
}

// Classify a device as Handheld, Notebook, or Desktop
function classifyDevice(r) {
    const cpu = (r.cpu || '').toLowerCase();
    const gpu = (r.gpu || '').toLowerCase();
    const os = (r.os || '').toLowerCase();
    const kernel = (r.kernel || '').toLowerCase();

    // Handheld detection signatures
    const isHandheld = 
        cpu.includes('steam deck') || 
        gpu.includes('steam deck') ||
        cpu.includes('z1 extreme') || 
        cpu.includes('z1') ||
        os.includes('rog ally') ||
        kernel.includes('rog ally') ||
        os.includes('steam deck') ||
        os.includes('deck') ||
        os.includes('ally') ||
        os.includes('legion go') ||
        cpu.includes('claw') ||
        gpu.includes('custom apu 0405') ||
        gpu.includes('amd custom gpu 0405') ||
        cpu.includes('custom apu 0405');

    if (isHandheld) {
        return 'Handheld';
    }

    // SBC detection (aarch64 architecture)
    const arch = (r.architecture || '').toLowerCase();
    if (arch === 'aarch64') {
        return 'SBC';
    }

    // Notebook/Laptop detection signatures
    const isLaptop = 
        gpu.includes('laptop') || 
        gpu.includes('mobile') ||
        // Intel mobile CPUs: suffix H, HX, HK, U, Y
        /\b(i[3579]-\d{4,5}[h|u])\b/i.test(cpu) ||
        /\b(i[3579]-\d{5}hx)\b/i.test(cpu) ||
        /\b(core.*?[h|u|hx|hs])\b/i.test(cpu) ||
        // AMD mobile CPUs: suffix H, HS, HX, U. Also Ryzen AI (usually mobile)
        /\bryzen.*?\b\d{4}(h|hs|u|hx)\b/i.test(cpu) ||
        cpu.includes('ryzen ai') ||
        cpu.includes('intel core m') ||
        gpu.includes('geforce mx');

    if (isLaptop) {
        return 'Notebook';
    }

    return 'Desktop';
}

// ===== Specimen classification: curated "curious hardware" taxonomy =====

// Rarest first — used to pick a row's overall tier from its tags
const SPECIMEN_TIER_ORDER = { S: 0, A: 1, B: 2, C: 3 };

// Curated release-year tables (raw model signatures -> year). Unknown models skip
// year-based tags. Entries are matched top-down (first match wins): specific and legacy
// entries come before broad generation ranges so a model is never dated by a newer family.
const CPU_YEARS = [
    // --- Legacy CPUs (pre-2011) ---
    { match: /Xeon\s+X5450/i, year: 2007 },
    { match: /Core2 Quad.*Q9550|Q9550/i, year: 2008 },
    { match: /\bi7\s+950\b/i, year: 2008 },
    { match: /Pentium Dual-Core.*T4200|T4200/i, year: 2009 },
    { match: /Xeon\s+X3440/i, year: 2009 },
    { match: /\bi5[\s-]+750\b/i, year: 2009 },
    { match: /Phenom II X4 965/i, year: 2009 },
    { match: /Phenom II X6 1100T/i, year: 2010 },
    { match: /Xeon\s+X567[05]|Xeon\s+X5690/i, year: 2010 },

    // --- 2011-2015 gap families ---
    { match: /Celeron 29\d{2}U/i, year: 2013 },
    { match: /Celeron\s+N2840/i, year: 2014 },
    { match: /Pentium G32[45]0/i, year: 2014 },
    { match: /Pentium\s+N3700/i, year: 2015 },
    { match: /i7-5775[CR]/i, year: 2015 },
    { match: /m[357]-6Y\d{2}/i, year: 2015 },
    { match: /A6-5200|GX-420CA/i, year: 2013 },
    { match: /Liverpool|Jaguar/i, year: 2013 },
    { match: /A8-7410|Athlon X4 870K|E2-7110/i, year: 2015 },
    { match: /A9-9420/i, year: 2016 },
    { match: /DG1501/i, year: 2016 },
    { match: /A6-9500|A10-9700/i, year: 2017 },
    { match: /Xeon.*E3-\d{4}M?\s*[vV]2/i, year: 2012 },
    { match: /Xeon.*E3-\d{4}M?\s*[vV]3/i, year: 2014 },
    { match: /Xeon.*E3-\d{4}M?\s*[vV]5/i, year: 2015 },
    { match: /Xeon.*E3-\d{4}M?\s*[vV]6/i, year: 2017 },
    { match: /Xeon.*E5-\d+[A-Z]?\s+0\b/i, year: 2012 },
    { match: /Xeon.*E5-\d+[A-Z]?\s+[vV]2/i, year: 2013 },
    { match: /Xeon.*E5-\d+[A-Z]?\s+[vV]4/i, year: 2016 },
    { match: /Athlon 3000G/i, year: 2019 },
    { match: /Athlon Gold 3150U/i, year: 2020 },
    { match: /Pentium GOLD 6500Y/i, year: 2019 },
    { match: /Celeron 6305|Pentium Gold 7505|Pentium Silver N6000/i, year: 2020 },
    { match: /Pentium Gold 8505/i, year: 2022 },
    { match: /N(95|97|100|150|200|355)\b|i3-N30\d/i, year: 2023 },

    // --- Curated anchors (pre-existing) ---
    { match: /i7-2600K/i, year: 2011 },
    { match: /i5-3470|i7-3770/i, year: 2012 },
    { match: /i7-4770/i, year: 2013 },
    { match: /i7-4790K/i, year: 2014 },
    { match: /i5-5250U|i5-5300U/i, year: 2015 },
    { match: /i5-6400|i5-6500|i7-6700/i, year: 2015 },
    { match: /i7-7700K/i, year: 2017 },
    { match: /i7-8700K|i5-8400/i, year: 2017 },
    { match: /i7-9700K|i5-9400/i, year: 2018 },
    { match: /i5-10500|i7-10700/i, year: 2020 },
    { match: /i7-10870H/i, year: 2020 },
    { match: /i5-11400|i7-11700/i, year: 2021 },
    { match: /i5-11400H/i, year: 2021 },
    { match: /12th Gen|i5-12400|i7-12700K|i9-12900K/i, year: 2022 },
    { match: /13th Gen|i9-13900/i, year: 2023 },
    { match: /Core Ultra|14th Gen/i, year: 2024 },
    { match: /Xeon.*E5-\d+ v3/i, year: 2014 },
    { match: /Xeon.*E5-\d+ v4/i, year: 2016 },
    { match: /Xeon.*E-2\d{3}/i, year: 2018 },
    { match: /Xeon.*(Gold|W-\d{4})/i, year: 2017 },
    { match: /Threadripper PRO (5|7)\d{3}/i, year: 2023 },
    { match: /FX(\(tm\))?-\d{4}/i, year: 2011 },
    { match: /Ryzen 7 3800XT|Ryzen 9 3900X|Ryzen 5 3600/i, year: 2019 },
    { match: /Ryzen 5 5600|Ryzen 7 5800X3D/i, year: 2020 },
    { match: /Ryzen 5 7600X|Ryzen 7 7800X3D|Ryzen 9 7950X3D/i, year: 2022 },
    { match: /Ryzen 9 9950X3D|Ryzen 7 9800X3D|Ryzen 9 9900X3D/i, year: 2024 },
    { match: /Ryzen AI 9 HX 370/i, year: 2024 },
    { match: /RYZEN AI MAX/i, year: 2025 },
    { match: /Ryzen Z1 Extreme/i, year: 2023 },
    { match: /Ryzen Z1\b/i, year: 2023 },
    { match: /Ryzen Z2|Ryzen AI Z2/i, year: 2025 },
    { match: /Steam Deck OLED/i, year: 2023 },
    { match: /Steam Deck$/i, year: 2022 },
    { match: /Steam Machine|Custom(?:\s+CPU)?\s+1772/i, year: 2026 },
    { match: /BC-?250/i, year: 2021 },
    { match: /Oryon/i, year: 2024 },
    { match: /RK3588/i, year: 2022 },
    { match: /Threadripper/i, year: 2017 },
    { match: /EPYC/i, year: 2017 },

    // --- Generation ranges (fallback; specific entries above win) ---
    { match: /\bi[3579]-2\d{3}/i, year: 2011 },
    { match: /\bi[3579]-3\d{3}/i, year: 2012 },
    { match: /\bi[3579]-4\d{3}/i, year: 2013 },
    { match: /\bi[3579]-5\d{3}/i, year: 2015 },
    { match: /\bi[3579]-6\d{3}/i, year: 2015 },
    { match: /\bi[3579]-7\d{3}/i, year: 2017 },
    { match: /\bi[3579]-8\d{3}/i, year: 2017 },
    { match: /\bi[3579]-9\d{3}/i, year: 2018 },
    { match: /\bi[3579]-10\d{2}/i, year: 2020 },
    { match: /\bi[3579]-11\d{2}/i, year: 2021 },
    { match: /\bi[3579]-12\d{2}/i, year: 2022 },
    { match: /\bi[3579]-13\d{2}/i, year: 2023 },
    { match: /\bi[3579]-14\d{2}/i, year: 2024 },
    { match: /\bUltra X?[3579] 1\d{2}/i, year: 2024 },
    { match: /\bUltra X?[3579] 2\d{2}/i, year: 2025 },
    { match: /\bUltra X?[3579] 3\d{2}/i, year: 2025 },
    { match: /\b5 1\d{2}U\b|\b5 2\d{2}H\b|\b5 320\b/i, year: 2024 },
    { match: /\b7 2\d{2}H\b/i, year: 2025 },
    { match: /Ryzen\s+[3579]\s+PRO\s+1\d{3}/i, year: 2017 },
    { match: /Ryzen\s+[3579]\s+PRO\s+2\d{3}/i, year: 2018 },
    { match: /Ryzen\s+[3579]\s+PRO\s+3\d{3}/i, year: 2019 },
    { match: /Ryzen\s+[3579]\s+PRO\s+4\d{3}/i, year: 2020 },
    { match: /Ryzen\s+[3579]\s+PRO\s+5\d{3}/i, year: 2020 },
    { match: /Ryzen\s+[3579]\s+PRO\s+6\d{3}/i, year: 2022 },
    { match: /Ryzen\s+[3579]\s+PRO\s+7\d{3}/i, year: 2022 },
    { match: /Ryzen\s+[3579]\s+PRO\s+8\d{3}/i, year: 2024 },
    { match: /Ryzen\s+[3579]\s+1\d{3}/i, year: 2017 },
    { match: /Ryzen\s+[3579]\s+2\d{3}/i, year: 2018 },
    { match: /Ryzen\s+[3579]\s+3\d{3}/i, year: 2019 },
    { match: /Ryzen\s+[3579]\s+4\d{3}/i, year: 2020 },
    { match: /Ryzen\s+[3579]\s+5\d{3}/i, year: 2020 },
    { match: /Ryzen\s+[3579]\s+6\d{3}/i, year: 2022 },
    { match: /Ryzen\s+[3579]\s+7\d{3}/i, year: 2022 },
    { match: /Ryzen\s+[3579]\s+8\d{3}/i, year: 2024 },
    { match: /Ryzen\s+[3579]\s+9\d{3}/i, year: 2024 },
    { match: /Ryzen\s+[3579]\s+H?\s*\d{3}\b/i, year: 2024 },
    { match: /Ryzen AI/i, year: 2024 },
];

const GPU_YEARS = [
    // --- Legacy GPUs (pre-2015) ---
    { match: /R9 200 \/ HD 7900|R9 200 Series/i, year: 2012 },
    { match: /\bHD 77\d{2}\b/i, year: 2012 },
    { match: /GTX 650\b/i, year: 2012 },
    { match: /R7 200 Series/i, year: 2013 },
    { match: /HD 85\d{2}M/i, year: 2013 },
    { match: /Quadro K620|Quadro K1100M/i, year: 2013 },
    { match: /GT 730\b/i, year: 2014 },
    { match: /GTX 750 Ti/i, year: 2014 },
    { match: /GTX 850M/i, year: 2014 },
    { match: /HD 8400 \/ R3/i, year: 2014 },
    { match: /\bR2\b/i, year: 2014 },
    { match: /R7 370|R9 M370X/i, year: 2015 },
    { match: /R5 M330|R5 M445|R5 M465/i, year: 2015 },
    { match: /940MX/i, year: 2016 },
    { match: /920A\b/i, year: 2016 },
    // Legacy Intel HD Graphics (generation-accurate years)
    { match: /HD Graphics 4000/i, year: 2012 },
    { match: /HD Graphics 4[46]00/i, year: 2013 },
    { match: /HD Graphics 5000/i, year: 2013 },
    { match: /HD Graphics 5[35]00/i, year: 2015 },
    { match: /HD Graphics 6000/i, year: 2015 },
    { match: /HD Graphics 405/i, year: 2015 },

    // --- Curated anchors (pre-existing) ---
    { match: /R9 Fury/i, year: 2015 },
    { match: /R9 3\d\d/i, year: 2015 },
    { match: /HD Graphics [2-6]\d{3}/i, year: 2015 },
    { match: /GTX 9\d\d/i, year: 2015 },
    { match: /GTX 10\d\d/i, year: 2016 },
    { match: /GT 1030/i, year: 2017 },
    { match: /RX 580|RX 590/i, year: 2017 },
    { match: /UHD Graphics 6\d{2}/i, year: 2018 },
    { match: /GTX 16\d\d/i, year: 2019 },
    { match: /RX 5\d{3} XT|RX 6\d{3}/i, year: 2020 },
    { match: /RTX 30\d\d/i, year: 2020 },
    { match: /RX 6\d{3} XT/i, year: 2021 },
    { match: /RTX 4090/i, year: 2022 },
    { match: /RX 7\d{3}/i, year: 2022 },
    { match: /Arc [AB]\d{3}/i, year: 2022 },
    { match: /Mali G\d+/i, year: 2022 },
    { match: /RTX 40\d\d/i, year: 2023 },
    { match: /VideoCore VII/i, year: 2023 },
    { match: /RX 7\d{3} XT/i, year: 2023 },
    { match: /Steam Deck OLED/i, year: 2023 },
    { match: /Arc B\d{3}/i, year: 2024 },
    { match: /RTX 50\d\d/i, year: 2025 },
    { match: /RX 9\d{3}/i, year: 2025 },
    { match: /Arc Pro B60/i, year: 2025 },
    { match: /Steam Deck$/i, year: 2022 },
    { match: /Steam Machine/i, year: 2026 },

    // --- Identifiable post-2015 gaps ---
    { match: /GTX 6\d{2}|GTX 7\d{2}/i, year: 2012 },
    { match: /GT 6\d{2}|GT 7\d{2}/i, year: 2013 },
    { match: /GTX 8\d{2}M|GT 8\d{2}M/i, year: 2014 },
    { match: /RX (460|470|480)/i, year: 2016 },
    { match: /RX (5500|5600|5700)|Radeon VII|Pro VII|\bVII\b/i, year: 2019 },
    { match: /RX (550|560|570)/i, year: 2017 },
    { match: /RX Vega|Vega \d|Vega Graphics|^Radeon\s+Graphics$|^AMD Vega$/i, year: 2017 },
    { match: /RTX A\d{4}|RTX \d000 Ada/i, year: 2022 },
    { match: /RTX 20\d\d/i, year: 2018 },
    { match: /TITAN Xp/i, year: 2017 },
    { match: /TITAN RTX/i, year: 2018 },
    { match: /MX110|MX130/i, year: 2016 },
    { match: /MX150|MX230|MX250/i, year: 2018 },
    { match: /MX330|MX350|MX450/i, year: 2020 },
    { match: /MX550|MX570/i, year: 2022 },
    { match: /Quadro P\d{3,4}/i, year: 2017 },
    { match: /Quadro M\d{4}M/i, year: 2015 },
    { match: /\bT[56]00\b/i, year: 2021 },
    { match: /RTX A\d{4}|RTX \d000 Ada/i, year: 2022 },
    { match: /Pro WX 3200/i, year: 2019 },
    { match: /Pro WX/i, year: 2016 },
    { match: /Pro W\d{3,4}|Pro V\d{3,4}/i, year: 2020 },
    { match: /HD Graphics 5(15|20|30)/i, year: 2015 },
    { match: /HD Graphics 6(20|30)/i, year: 2016 },
    { match: /UHD Graphics 7(30|70)/i, year: 2022 },
    { match: /Iris Plus/i, year: 2019 },
    { match: /Iris Pro/i, year: 2015 },
    { match: /Iris Xe/i, year: 2020 },
    { match: /Ryzen Z1/i, year: 2023 },
    { match: /\b8060S\b/i, year: 2025 },
    { match: /\b(?:840|860|880|890)M Graphics/i, year: 2024 },
    { match: /\b(?:740|760|780)M Graphics/i, year: 2023 },
    { match: /\b(?:610|660|680)M\b/i, year: 2022 },
    { match: /Adreno X1/i, year: 2024 },
    { match: /\bArc\b.*\b[AB]\d{3}/i, year: 2022 },
    { match: /Radeon E9\d{3}/i, year: 2017 },
    { match: /\bR9700\b/i, year: 2025 },
    { match: /Mali-?G\d+/i, year: 2022 },
];

// Curated rare-hardware rankings for the Rarest CPU / Rarest GPU curiosity cards.
// Ordered by editorial rarity (highest first), NOT by sample count — sample count
// alone leaves hundreds of models tied at one submission. Each entry matches a
// family by raw model string and carries the reason shown as the card sub-label.
// Only hardware present in the dataset is surfaced; absent entries are skipped.
const RARE_CPUS = [
    { match: /100-0000/i,                                 reason: 'AMD engineering sample (OPN)' },
    { match: /dg1501/i,                                   reason: 'PS4 Pro APU (part ID)' },
    { match: /liverpool|jaguar/i,                         reason: 'PlayStation 4 APU' },
    { match: /eng\s*sample|genuine intel 0000/i,          reason: 'Engineering sample' },
    { match: /custom zen 2/i,                             reason: 'Custom AMD APU' },
    { match: /oryon/i,                                    reason: 'ARM Snapdragon (Oryon)' },
    { match: /rk3588/i,                                   reason: 'ARM SBC (RK3588)' },
    { match: /cortex-a53/i,                               reason: 'ARM SBC (Cortex-A53)' },
    { match: /gx-420ca/i,                                 reason: 'Embedded AMD SoC' },
    { match: /e2-7110/i,                                  reason: 'Low-power AMD APU' },
    { match: /xeon gold|epyc/i,                           reason: 'Datacenter silicon' },
    { match: /threadripper pro/i,                         reason: 'Workstation HEDT' },
    { match: /a10-9700|a6-9500/i,                         reason: 'Bristol Ridge APU' },
    { match: /a6-5200|a8-7410/i,                          reason: 'Kabini / Beema APU' },
    { match: /phenom ii x6 1100t/i,                       reason: 'Last pre-FX hexacore' },
    { match: /phenom ii x4 965/i,                         reason: 'Phenom II quad-core' },
    { match: /fx-8350/i,                                  reason: 'Final FX flagship' },
    { match: /fx-8120/i,                                  reason: 'Bulldozer FX' },
    { match: /fx-6300/i,                                  reason: 'Final FX six-core' },
    { match: /x5450|x3440|x5675|x5690/i,                  reason: 'Harpertown / Westmere Xeon' },
];

const RARE_GPUS = [
    { match: /ai pro r9700/i,                             reason: 'Radeon AI Pro workstation' },
    { match: /rtx 6000 ada/i,                             reason: 'NVIDIA Ada flagship workstation' },
    { match: /arc pro b60/i,                              reason: 'Intel Arc Pro workstation' },
    { match: /titan xp|titan rtx/i,                       reason: 'NVIDIA TITAN' },
    { match: /pro vii|pro v620|pro w5500|pro w7500|pro wx/i, reason: 'Radeon Pro workstation' },
    { match: /^(?:amd\s+)?vii$/i,                         reason: 'Radeon VII halo flagship' },
    { match: /rtx 4000 ada|rtx 2000 ada/i,                reason: 'NVIDIA Ada mobile workstation' },
    { match: /quadro rtx/i,                               reason: 'Quadro RTX workstation' },
    { match: /rtx a\d{4}/i,                               reason: 'NVIDIA RTX A-series workstation' },
    { match: /quadro [kmp]/i,                             reason: 'Quadro workstation' },
    { match: /\bt[5-9]\d{2}\b/i,                          reason: 'NVIDIA T-series workstation' },
    { match: /e9170|embedded radeon/i,                    reason: 'Embedded Polaris' },
    { match: /r9 fury/i,                                  reason: 'Legacy GCN Fury' },
    { match: /r9 200|r9 3\d\d|hd 7900/i,                  reason: 'Legacy GCN flagship' },
    { match: /rx 7650 gre/i,                              reason: 'China-only GRE SKU' },
    { match: /rx 6750 gre/i,                              reason: 'China-only GRE SKU' },
    { match: /9060 xt lp|6600 le|rx 5500(?!\s*(?:xt|m))|5600 oem|3050 oem/i, reason: 'Rare OEM/low-power SKU' },
    { match: /rx 6\d{3}m|rx 7\d{3}s/i,                    reason: 'Rare mobile RDNA' },
];

// Resolve a curated podium: walk entries in rank order, take the first entry whose
// hardware is present, choosing the rarest (fewest submissions) present model within
// the entry. Dedupe by normalized model and cap at three.
function resolveCuratedPodium(entries, annotated, rawOf, normOf) {
    const podium = [];
    const seen = new Set();
    for (const entry of entries) {
        const counts = new Map();
        for (const { row } of annotated) {
            const raw = rawOf(row);
            if (!raw || !entry.match.test(raw)) continue;
            const key = normOf(raw);
            counts.set(key, (counts.get(key) || 0) + 1);
        }
        const ranked = [...counts.entries()]
            .sort((a, b) => (a[1] - b[1]) || a[0].localeCompare(b[0]));
        const pick = ranked.find(([name]) => !seen.has(name));
        if (!pick) continue;
        seen.add(pick[0]);
        podium.push({ name: pick[0], reason: entry.reason });
        if (podium.length === 3) break;
    }
    return podium;
}

// Tag metadata: tier drives ordering + color, label is shown in chips
const SPECIMEN_TAG_META = {
    'es':          { tier: 'S', label: 'ES' },
    'console':     { tier: 'S', label: 'Console' },
    'exotic-arch': { tier: 'S', label: 'Exotic arch' },
    'custom-apu':  { tier: 'A', label: 'Custom APU' },
    'vm':          { tier: 'A', label: 'VM' },
    'sbc':         { tier: 'A', label: 'SBC' },
    'server':      { tier: 'B', label: 'Server' },
    'embedded':    { tier: 'B', label: 'Embedded' },
    'workstation': { tier: 'B', label: 'Workstation' },
    'fossil':      { tier: 'B', label: 'Fossil' },
    'anachronism': { tier: 'B', label: 'Anachronism' },
    'exotic-gpu':  { tier: 'C', label: 'Legacy GPU' },
    'rare-sku':    { tier: 'C', label: 'Rare SKU' },
};

function lookupHardwareYear(name, table) {
    if (!name) return null;
    for (const entry of table) {
        if (entry.match.test(name)) return entry.year;
    }
    return null;
}

// Classify a benchmark row into specimen tags. Tolerates false positives by design.
function classifySpecimen(row) {
    const cpuRaw = row.cpu || '';
    const gpuRaw = row.gpu || '';
    const cpuNorm = normalizeCPU(cpuRaw);
    const archRaw = (row.architecture || '').trim();
    const archLower = archRaw.toLowerCase();
    const os = row.os || '';
    const kernel = row.kernel || '';
    const driver = row.driver || '';
    const hasArch = archLower && archLower !== 'n/d';
    const now = new Date().getFullYear();

    const cpuYear = lookupHardwareYear(cpuRaw, CPU_YEARS);
    const gpuYear = lookupHardwareYear(gpuRaw, GPU_YEARS);

    const tags = [];

    if (/eng\s*sample/i.test(cpuRaw) || /eng\s*sample/i.test(gpuRaw) ||
        /genuine intel.*\b0{4}\b/i.test(cpuRaw) || /^0{4}/.test(cpuRaw.trim()) ||
        /^100-0000\d{4,}/.test(cpuRaw.trim())) {
        tags.push('es');
    }

    if (/(?:^|\s)dg\d{3,}|bc-?250|liverpool|jaguar|oberon|ariel|durango|scarlett|grizzly/i.test(`${cpuRaw} ${gpuRaw}`) ||
        /playstation|ps[45]\b|xbox|nintendo|steam machine/i.test(`${cpuRaw} ${gpuRaw} ${os}`)) {
        tags.push('console');
    }

    if (/custom\s+(?:zen|apu|gpu)/i.test(`${cpuRaw} ${gpuRaw}`) &&
        !/(?:^|\s)dg\d{3,}|bc-?250|liverpool|jaguar|oberon|ariel|durango|scarlett|grizzly/i.test(`${cpuRaw} ${gpuRaw}`)) {
        tags.push('custom-apu');
    }

    if (hasArch && !['x86_64', 'amd64', 'i386', 'i686', 'aarch64', 'arm64'].includes(archLower)) {
        tags.push('exotic-arch');
    }

    if (/\bvm\b|virtual|qemu|kvm/i.test(`${os} ${kernel}`)) {
        tags.push('vm');
    }

    if (classifyDevice(row) === 'SBC' || archLower === 'aarch64' || archLower === 'arm64' ||
        /raspberry pi|orange pi|banana pi|rock pi|rockchip|allwinner|pine64|odroid|nanopi|khadas|videocore|mali|rk3\d{3}/i.test(`${cpuRaw} ${gpuRaw}`)) {
        tags.push('sbc');
    }

    if (/xeon|epyc|threadripper/i.test(cpuRaw)) {
        tags.push('server');
    }

    if (/gx-420ca|embedded radeon|e9170/i.test(`${cpuRaw} ${gpuRaw}`)) {
        tags.push('embedded');
    }

    if (/threadripper pro/i.test(cpuRaw) ||
        /quadro|titan|\bradeon pro\b|\bfirepro\b|\binstinct\b|rtx a\d{4}|rtx \d000 ada|arc pro|\btesla\b|\bt[5-9]\d{2}\b|ai pro r9700|\bpro\s+(?:w|v|vii|wx)/i.test(gpuRaw)) {
        tags.push('workstation');
    }

    if (cpuYear && (now - cpuYear) >= 10) tags.push('fossil');
    if (cpuYear && gpuYear && (gpuYear - cpuYear) >= 8) tags.push('anachronism');

    if (/^\s*(r[579])\b|radeon hd|\bhd \d{4}\b|\bhd graphics [2-6]|uhd graphics 6\d{2}|geforce (gt|gtx) \d|\bgtx? [6-9]\d{2}|\bgt [6-8]\d{2}\b|\b\d{3}mx\b/i.test(gpuRaw)) tags.push('exotic-gpu');

    if (/\bgre\b|\boem\b|\bxt lp\b|\b6600 le\b|\brx 5500(?!\s*(?:xt|m))|\brx [67]\d{3}[ms]\b/i.test(gpuRaw)) tags.push('rare-sku');

    let tier = null;
    tags.forEach(tag => {
        const meta = SPECIMEN_TAG_META[tag];
        if (!meta) return;
        if (tier === null || SPECIMEN_TIER_ORDER[meta.tier] < SPECIMEN_TIER_ORDER[tier]) {
            tier = meta.tier;
        }
    });

    const archLabel = hasArch ? archRaw : 'ARM';
    const cpuAge = cpuYear ? now - cpuYear : null;
    const gap = (cpuYear && gpuYear) ? gpuYear - cpuYear : null;
    const reasonFor = (tag) => {
        switch (tag) {
            case 'es': return 'Engineering silicon — never sold to the public';
            case 'console': return 'Console APU repurposed for the bench';
            case 'exotic-arch': return `Non-x86 architecture: ${archLabel}`;
            case 'custom-apu': return 'Custom/unknown APU silicon';
            case 'vm': return `Virtualized on ${os || 'a virtual machine'}`;
            case 'sbc': return `${archLabel} board running Linux as a daily driver`;
            case 'server': return 'Datacenter silicon on the desktop';
            case 'embedded': return 'Embedded silicon in a daily driver';
            case 'workstation': return 'Professional/workstation silicon';
            case 'fossil': return `Released ${cpuYear} — ${cpuAge} years of Linux`;
            case 'anachronism': return `${cpuYear} CPU + ${gpuYear} GPU — ${gap} years apart`;
            case 'exotic-gpu': return 'Legacy GPU still alive';
            case 'rare-sku': return 'Rare OEM/regional SKU';
            default: return '';
        }
    };

    return {
        tags,
        tier,
        reasons: tags.map(reasonFor),
        key: cpuNorm || 'Unknown CPU',
        cpuYear,
        gpuYear,
        year: (cpuYear || gpuYear) || null,
    };
}

function specimenChipsHtml(row, max = 3) {
    const { tags } = classifySpecimen(row);
    if (!tags.length) return '';
    const chips = tags.slice(0, max).map(tag => {
        const meta = SPECIMEN_TAG_META[tag];
        return `<span class="specimen-chip">${meta.label}</span>`;
    }).join('');
    return `<div class="specimen-chips specimen-chips-cell">${chips}</div>`;
}

function escapeSpecimenHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let curiosityState = { tag: null, deviceKey: null, sort: 'score' };

function bySpecimenOrder(a, b) {
    const tierDiff = SPECIMEN_TIER_ORDER[a.specimen.tier] - SPECIMEN_TIER_ORDER[b.specimen.tier];
    if (tierDiff) return tierDiff;
    const yearDiff = (b.specimen.year || 0) - (a.specimen.year || 0);
    if (yearDiff) return yearDiff;
    return (b.row.mainScore || 0) - (a.row.mainScore || 0);
}

function collectSpecimenData() {
    const annotated = benchmarkData.map(row => ({ row, specimen: classifySpecimen(row) }));
    const sampleCounts = {};
    const bestByKey = new Map();
    annotated.forEach(({ row, specimen }) => {
        sampleCounts[specimen.key] = (sampleCounts[specimen.key] || 0) + 1;
        if (!specimen.tags.length) return;
        const prev = bestByKey.get(specimen.key);
        if (!prev || (row.mainScore || 0) > (prev.row.mainScore || 0)) {
            bestByKey.set(specimen.key, { row, specimen });
        }
    });
    const specimens = [...bestByKey.values()].sort(bySpecimenOrder);
    const tagCounts = {};
    specimens.forEach(({ specimen }) => {
        specimen.tags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
    });
    return { annotated, sampleCounts, specimens, tagCounts };
}

function specimensForTag(specimens) {
    if (!curiosityState.tag) return specimens;
    return specimens.filter(item => item.specimen.tags.includes(curiosityState.tag));
}

function curiosityRuns(annotated) {
    return annotated.filter(({ specimen }) => {
        if (!specimen.tags.length) return false;
        if (curiosityState.tag && !specimen.tags.includes(curiosityState.tag)) return false;
        if (curiosityState.deviceKey && specimen.key !== curiosityState.deviceKey) return false;
        return true;
    }).map(item => item.row);
}

function renderCuriosityFilters(data) {
    const chips = document.getElementById('curiosity-chips');
    if (!chips) return;
    const items = [{ tag: null, label: 'All', count: data.specimens.length, tier: null }]
        .concat(Object.keys(data.tagCounts)
            .sort((a, b) => data.tagCounts[b] - data.tagCounts[a])
            .map(tag => ({ tag, label: SPECIMEN_TAG_META[tag].label, count: data.tagCounts[tag], tier: SPECIMEN_TAG_META[tag].tier })));

    chips.innerHTML = items.map(item => {
        const active = curiosityState.tag === item.tag;
        const tierCls = item.tier ? ` tier-${item.tier.toLowerCase()}` : '';
        const value = item.tag === null ? '' : item.tag;
        return `<button type="button" class="curiosity-chip${active ? ' active' : ''}${tierCls}" data-tag="${value}">${item.label}<span class="curiosity-chip-count">${item.count}</span></button>`;
    }).join('');

    chips.querySelectorAll('.curiosity-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            const value = btn.getAttribute('data-tag');
            curiosityState.tag = value || null;
            curiosityState.deviceKey = null;
            renderCuriosityCharts();
        });
    });
}

function renderCuriositySummary(data) {
    const el = document.getElementById('curiosity-summary');
    if (!el) return;
    const tagLabel = curiosityState.tag ? SPECIMEN_TAG_META[curiosityState.tag].label : 'All curiosities';
    const specimenCount = specimensForTag(data.specimens).length;
    const runCount = curiosityRuns(data.annotated).length;
    el.textContent = `${tagLabel}: ${specimenCount} ${specimenCount === 1 ? 'specimen' : 'specimens'} · ${runCount} submitted ${runCount === 1 ? 'benchmark' : 'benchmarks'}`;
}

function renderSubmissions(data) {
    const body = document.getElementById('submissions-body');
    const empty = document.getElementById('submissions-empty');
    const sub = document.getElementById('submissions-sub');
    if (!body) return;

    const tagSpecimens = specimensForTag(data.specimens);
    const deviceSel = document.getElementById('submissions-device');
    if (deviceSel) {
        const current = curiosityState.deviceKey || '';
        deviceSel.innerHTML = `<option value="">All devices (${tagSpecimens.length})</option>` +
            tagSpecimens.map(item => {
                const label = `${normalizeCPU(item.row.cpu)} + ${normalizeGPU(item.row.gpu)}`;
                return `<option value="${escapeSpecimenHtml(item.specimen.key)}"${current === item.specimen.key ? ' selected' : ''}>${escapeSpecimenHtml(label)}</option>`;
            }).join('');
        deviceSel.onchange = () => {
            curiosityState.deviceKey = deviceSel.value || null;
            renderSubmissions(data);
        };
    }

    const sortSel = document.getElementById('submissions-sort');
    if (sortSel) {
        sortSel.value = curiosityState.sort;
        sortSel.onchange = () => {
            curiosityState.sort = sortSel.value;
            renderSubmissions(data);
        };
    }

    const runs = curiosityRuns(data.annotated);
    const sorters = {
        score: (a, b) => (b.mainScore || 0) - (a.mainScore || 0),
        cpuSingle: (a, b) => (b.cpuSingle || 0) - (a.cpuSingle || 0),
        cpuMulti: (a, b) => (b.cpuMulti || 0) - (a.cpuMulti || 0),
        gpuScore: (a, b) => (b.gpuScore || 0) - (a.gpuScore || 0),
        newest: (a, b) => {
            const da = parseDate(a.dateTime);
            const db = parseDate(b.dateTime);
            return (db ? db.getTime() : 0) - (da ? da.getTime() : 0);
        },
    };
    runs.sort(sorters[curiosityState.sort] || sorters.score);

    const LIMIT = 30;
    const shown = runs.slice(0, LIMIT);
    const maxScore = Math.max(1, ...shown.map(r => r.mainScore || 0));
    const num = v => (v === null || v === undefined) ? 'N/D' : v.toLocaleString();
    const specimenByRow = new Map(data.annotated.map(a => [a.row, a.specimen]));
    const chipsFor = row => {
        const specimen = specimenByRow.get(row);
        if (!specimen || !specimen.tags.length) return '';
        return specimen.tags.map(tag => {
            const meta = SPECIMEN_TAG_META[tag];
            return `<span class="specimen-chip">${meta.label}</span>`;
        }).join('');
    };

    body.innerHTML = shown.map((row, i) => {
        const pct = Math.max(2, ((row.mainScore || 0) / maxScore) * 100);
        return `<tr class="sub-row">
            <td class="sub-rank">${i + 1}</td>
            <td class="sub-user">${escapeSpecimenHtml(getDisplayName(row))}</td>
            <td class="sub-cpu" title="${escapeSpecimenHtml(row.cpu)}">${escapeSpecimenHtml(normalizeCPU(row.cpu))}</td>
            <td class="sub-gpu" title="${escapeSpecimenHtml(row.gpu)}">${escapeSpecimenHtml(normalizeGPU(row.gpu))}</td>
            <td class="sub-type"><div class="specimen-chips">${chipsFor(row)}</div></td>
            <td class="ta-right sub-main"><span class="sub-bar" style="width:${pct.toFixed(1)}%"></span><span class="sub-main-val">${num(row.mainScore)}</span></td>
            <td class="ta-right">${num(row.cpuSingle)}</td>
            <td class="ta-right">${num(row.cpuMulti)}</td>
            <td class="ta-right">${num(row.gpuScore)}</td>
            <td class="sub-date">${escapeSpecimenHtml(row.dateTime || 'N/D')}</td>
        </tr>`;
    }).join('');

    Array.prototype.forEach.call(body.querySelectorAll('tr'), (tr, i) => {
        const row = shown[i];
        if (!row) return;
        tr.addEventListener('click', () => openSpecimenModal({ row, specimen: specimenByRow.get(row) }));
    });

    if (empty) empty.hidden = runs.length > 0;
    if (sub) {
        sub.textContent = runs.length
            ? `${runs.length} submitted ${runs.length === 1 ? 'benchmark' : 'benchmarks'}${runs.length > LIMIT ? ` · showing top ${LIMIT}` : ''}`
            : 'Benchmark runs contributed for the selected curiosity';
    }
    if (window.lucide) lucide.createIcons();
}

function renderCuriosityCharts() {
    const data = collectSpecimenData();
    renderCuriosityFilters(data);
    renderCuriositySummary(data);
    renderSubmissions(data);
}

function openSpecimenModal(item) {
    const modal = document.getElementById('specimen-modal');
    if (!modal) return;
    const { row, specimen } = item;
    const cpuName = normalizeCPU(row.cpu);
    const gpuName = normalizeGPU(row.gpu);

    const titleEl = document.getElementById('specimen-modal-title');
    if (titleEl) titleEl.textContent = cpuName;
    const subEl = document.getElementById('specimen-modal-sub');
    if (subEl) {
        const osLabel = (row.os && row.os !== 'N/D') ? row.os : 'Linux';
        subEl.textContent = `${gpuName} · ${osLabel}`;
    }

    const chipsEl = document.getElementById('specimen-modal-chips');
    if (chipsEl) {
        chipsEl.innerHTML = specimen.tags.map(tag => {
            const meta = SPECIMEN_TAG_META[tag];
            return `<span class="specimen-chip">${meta.label}</span>`;
        }).join('');
    }

    const reasonEl = document.getElementById('specimen-modal-reason');
    if (reasonEl) reasonEl.textContent = specimen.reasons.filter(Boolean).join(' · ');

    const fmt = (value, unit) => {
        if (value === null || value === undefined || value === '' || value === 'N/D') return 'N/D';
        const num = typeof value === 'number' ? value.toLocaleString() : String(value);
        return unit ? `${num} ${unit}` : num;
    };

    const scoreRows = [
        ['Main Score', row.mainScore, ''],
        ['CPU Single', row.cpuSingle, ''],
        ['CPU Multi', row.cpuMulti, ''],
        ['GPU Score', row.gpuScore, ''],
        ['GPU RT', row.gpuRt, ''],
        ['CPU Max Freq', row.cpuMaxFreq, 'MHz'],
        ['GPU Max Freq', row.gpuMaxFreq, 'MHz'],
        ['CPU Max Power', row.cpuMaxPower, 'W'],
        ['GPU Max Power', row.gpuMaxPower, 'W'],
        ['GPU Max Temp', row.gpuMaxTemp, '°C'],
        ['GPU Temp Delta', row.gpuTempDelta, '°C'],
    ];
    const scoresEl = document.getElementById('specimen-modal-scores');
    if (scoresEl) {
        scoresEl.innerHTML = scoreRows.map(([label, value, unit]) => `
            <div class="specimen-score">
                <span class="specimen-score-label">${label}</span>
                <span class="specimen-score-value">${escapeSpecimenHtml(fmt(value, unit))}</span>
            </div>`).join('');
    }

    const contextRows = [
        ['Architecture', row.architecture],
        ['Product', row.productName],
        ['Kernel', row.kernel],
        ['Driver', row.driver],
        ['Date', row.dateTime],
        ['Contributor', getDisplayName(row)],
    ];
    const contextEl = document.getElementById('specimen-modal-context');
    if (contextEl) {
        contextEl.innerHTML = contextRows.map(([label, value]) => {
            const text = (value === null || value === undefined || value === '' || value === 'N/D') ? 'N/D' : String(value);
            return `<div class="specimen-context-row"><span class="specimen-context-label">${label}</span><span class="specimen-context-value" title="${escapeSpecimenHtml(text)}">${escapeSpecimenHtml(text)}</span></div>`;
        }).join('');
    }

    if (typeof modal.showModal === 'function') modal.showModal();
}

function initSpecimenModal() {
    const modal = document.getElementById('specimen-modal');
    if (!modal) return;
    const closeBtn = document.getElementById('close-specimen-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.close());
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
        modal.addEventListener('click', (event) => {
            if (event.target !== modal) return;
            const rect = modal.getBoundingClientRect();
            const inside = event.clientY >= rect.top && event.clientY <= rect.bottom &&
                event.clientX >= rect.left && event.clientX <= rect.right;
            if (!inside) modal.close();
        });
    }
}

// Get Mobile distribution counts
function getMobileDistribution(data) {
    const dist = { Handheld: 0, Mobile: 0 };
    data.forEach(r => {
        const type = classifyDevice(r);
        if (type === 'Handheld') dist.Handheld++;
        else if (type === 'SBC' || type === 'Notebook') dist.Mobile++;
    });
    return dist;
}

// Get top handheld runs by Main Score
function getTopHandheldRuns(data, limit = 10) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld' && r.mainScore !== null);
    
    return handheldData
        .sort((a, b) => b.mainScore - a.mainScore)
        .slice(0, limit)
        .map(r => ({
            label: normalizeCPU(r.cpu),
            score: r.mainScore,
            cpuMaxFreq: r.cpuMaxFreq,
            cpuMaxPower: r.cpuMaxPower,
            row: r,
            userName: r.user && r.user !== 'Anonymous' ? r.user : null
        }));
}

// Get top Mobile (Notebook + SBC) runs by Main Score
function getTopMobileRuns(data, limit = 10) {
    const mobileData = data.filter(r => ['Notebook', 'SBC'].includes(classifyDevice(r)) && r.mainScore !== null);

    return mobileData
        .sort((a, b) => b.mainScore - a.mainScore)
        .slice(0, limit)
        .map(r => ({
            label: normalizeCPU(r.cpu),
            score: r.mainScore,
            cpuMaxFreq: r.cpuMaxFreq,
            cpuMaxPower: r.cpuMaxPower,
            row: r,
            userName: r.user && r.user !== 'Anonymous' ? r.user : null
        }));
}

// Get Mobile (Notebook + SBC) OS distribution
function getMobileOSDistribution(data) {
    const mobileData = data.filter(r => ['Notebook', 'SBC'].includes(classifyDevice(r)));
    return getOSDistribution(mobileData);
}

// Get Handheld OS distribution
function getHandheldOSDistribution(data) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld');
    return getOSDistribution(handheldData);
}

// Get top Mobile CPUs (Notebook + SBC combined) by average CPU Single score
function getTopMobileCPUs(data, limit = 10) {
    const mobileData = data.filter(r => ['Notebook', 'SBC'].includes(classifyDevice(r)) && r.cpuSingle !== null);
    const best = {};

    mobileData.forEach(r => {
        const name = normalizeCPU(r.cpu);
        if (!name || name === 'Unknown CPU' || name === 'N/D') return;
        if (!best[name] || r.cpuSingle > best[name].cpuSingle) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.cpuSingle - a.cpuSingle)
        .slice(0, limit)
        .map(r => ({ name: normalizeCPU(r.cpu), score: r.cpuSingle, displayName: getDisplayName(r), cpuMaxFreq: r.cpuMaxFreq, cpuMaxPower: r.cpuMaxPower, row: r }));
}

// Get top Mobile GPUs (Notebook + SBC combined) by average GPU score
function getTopMobileGPUs(data, limit = 10) {
    const mobileData = data.filter(r => {
        const type = classifyDevice(r);
        if (type !== 'Notebook' && type !== 'SBC') return false;
        if (r.gpuScore === null) return false;

        // Exclude desktop GPUs for Notebook portion only
        if (type === 'Notebook') {
            const gpuLower = (r.gpu || '').toLowerCase();
            if (gpuLower.includes('9070') || gpuLower.includes('9060') || gpuLower.includes('4090') || gpuLower.includes('5070') || gpuLower.includes('7900') || gpuLower.includes('7800') || gpuLower.includes('6900') || gpuLower.includes('6800') || gpuLower.includes('6700') || gpuLower.includes('6750')) {
                if (!gpuLower.includes('laptop') && !gpuLower.includes('mobile')) {
                    return false;
                }
            }
        }
        return true;
    });

    const best = {};
    mobileData.forEach(r => {
        const name = normalizeGPU(r.gpu);
        if (!name || name === 'Unknown GPU' || name === 'N/D') return;
        if (!best[name] || r.gpuScore > best[name].gpuScore) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.gpuScore - a.gpuScore)
        .slice(0, limit)
        .map(r => ({ name: normalizeGPU(r.gpu), score: r.gpuScore, displayName: getDisplayName(r), gpuMaxFreq: r.gpuMaxFreq, gpuMaxPower: r.gpuMaxPower, row: r }));
}

// Get top Mobile GPUs (Notebook + SBC combined) by best GPU RT score
function getTopMobileGPUsRT(data, limit = 10) {
    const mobileData = data.filter(r => {
        const type = classifyDevice(r);
        if (type !== 'Notebook' && type !== 'SBC') return false;
        if (r.gpuRt === null || r.gpuRt === undefined) return false;

        // Exclude desktop GPUs for Notebook portion only
        if (type === 'Notebook') {
            const gpuLower = (r.gpu || '').toLowerCase();
            if (gpuLower.includes('9070') || gpuLower.includes('9060') || gpuLower.includes('4090') || gpuLower.includes('5070') || gpuLower.includes('7900') || gpuLower.includes('7800') || gpuLower.includes('6900') || gpuLower.includes('6800') || gpuLower.includes('6700') || gpuLower.includes('6750')) {
                if (!gpuLower.includes('laptop') && !gpuLower.includes('mobile')) {
                    return false;
                }
            }
        }
        return true;
    });

    const best = {};
    mobileData.forEach(r => {
        const name = normalizeGPU(r.gpu);
        if (!name || name === 'Unknown GPU' || name === 'N/D') return;
        if (!best[name] || r.gpuRt > best[name].gpuRt) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.gpuRt - a.gpuRt)
        .slice(0, limit)
        .map(r => ({ name: normalizeGPU(r.gpu), score: r.gpuRt, displayName: getDisplayName(r), gpuMaxFreq: r.gpuMaxFreq, gpuMaxPower: r.gpuMaxPower, row: r }));
}

// Get top Handheld CPUs by best CPU Single score
function getTopHandheldCPUs(data, limit = 10) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld' && r.cpuSingle !== null);
    const best = {};

    handheldData.forEach(r => {
        const name = normalizeCPU(r.cpu);
        if (!name || name === 'Unknown CPU' || name === 'N/D') return;
        if (!best[name] || r.cpuSingle > best[name].cpuSingle) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.cpuSingle - a.cpuSingle)
        .slice(0, limit)
        .map(r => ({ name: normalizeCPU(r.cpu), score: r.cpuSingle, displayName: getDisplayName(r), cpuMaxFreq: r.cpuMaxFreq, cpuMaxPower: r.cpuMaxPower, row: r }));
}

// Get top Mobile CPUs (Notebook + SBC combined) by best CPU Multi score
function getTopMobileCPUMulti(data, limit = 10) {
    const mobileData = data.filter(r => ['Notebook', 'SBC'].includes(classifyDevice(r)) && r.cpuMulti !== null);
    const best = {};

    mobileData.forEach(r => {
        const name = normalizeCPU(r.cpu);
        if (!name || name === 'Unknown CPU' || name === 'N/D') return;
        if (!best[name] || r.cpuMulti > best[name].cpuMulti) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.cpuMulti - a.cpuMulti)
        .slice(0, limit)
        .map(r => ({ name: normalizeCPU(r.cpu), score: r.cpuMulti, displayName: getDisplayName(r), cpuMaxFreq: r.cpuMaxFreq, cpuMaxPower: r.cpuMaxPower, row: r }));
}

// Get top Handheld CPUs by best CPU Multi score
function getTopHandheldCPUMulti(data, limit = 10) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld' && r.cpuMulti !== null);
    const best = {};

    handheldData.forEach(r => {
        const name = normalizeCPU(r.cpu);
        if (!name || name === 'Unknown CPU' || name === 'N/D') return;
        if (!best[name] || r.cpuMulti > best[name].cpuMulti) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.cpuMulti - a.cpuMulti)
        .slice(0, limit)
        .map(r => ({ name: normalizeCPU(r.cpu), score: r.cpuMulti, displayName: getDisplayName(r), cpuMaxFreq: r.cpuMaxFreq, cpuMaxPower: r.cpuMaxPower, row: r }));
}

// Get top Handheld GPUs by best GPU score (excludes discrete mobile GPUs via eGPU)
function getTopHandheldGPUs(data, limit = 10) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld' && r.gpuScore !== null);
    const best = {};

    handheldData.forEach(r => {
        const name = normalizeGPU(r.gpu);
        if (!name || name === 'Unknown GPU' || name === 'N/D') return;
        if (/\b(?:rx|rtx|gtx)\s*\d+\s*m\b/i.test(r.gpu || '')) return;
        if (!best[name] || r.gpuScore > best[name].gpuScore) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.gpuScore - a.gpuScore)
        .slice(0, limit)
        .map(r => ({ name: normalizeGPU(r.gpu), score: r.gpuScore, displayName: getDisplayName(r), gpuMaxFreq: r.gpuMaxFreq, gpuMaxPower: r.gpuMaxPower, row: r }));
}

// Get top Handheld GPUs by best GPU RT score (excludes discrete mobile GPUs via eGPU)
function getTopHandheldGPUsRT(data, limit = 10) {
    const handheldData = data.filter(r => classifyDevice(r) === 'Handheld' && r.gpuRt !== null && r.gpuRt !== undefined);
    const best = {};

    handheldData.forEach(r => {
        const name = normalizeGPU(r.gpu);
        if (!name || name === 'Unknown GPU' || name === 'N/D') return;
        if (/\b(?:rx|rtx|gtx)\s*\d+\s*m\b/i.test(r.gpu || '')) return;
        if (!best[name] || r.gpuRt > best[name].gpuRt) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.gpuRt - a.gpuRt)
        .slice(0, limit)
        .map(r => ({ name: normalizeGPU(r.gpu), score: r.gpuRt, displayName: getDisplayName(r), gpuMaxFreq: r.gpuMaxFreq, gpuMaxPower: r.gpuMaxPower, row: r }));
}

// Get top CPUs by category (Notebook/Handheld/SBC) by average CPU Single score
function getTopCategoryCPUs(data, category, limit = 10) {
    const catData = data.filter(r => classifyDevice(r) === category && r.cpuSingle !== null);
    const best = {};

    catData.forEach(r => {
        const name = normalizeCPU(r.cpu);
        if (!name || name === 'Unknown CPU' || name === 'N/D') return;
        if (!best[name] || r.cpuSingle > best[name].cpuSingle) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.cpuSingle - a.cpuSingle)
        .slice(0, limit)
        .map(r => ({ name: normalizeCPU(r.cpu), score: r.cpuSingle, displayName: getDisplayName(r), cpuMaxFreq: r.cpuMaxFreq, cpuMaxPower: r.cpuMaxPower, row: r }));
}

// Get top GPUs by category (Notebook/Handheld/SBC) by average GPU score
function getTopCategoryGPUs(data, category, limit = 10) {
    const catData = data.filter(r => {
        if (classifyDevice(r) !== category) return false;
        if (r.gpuScore === null) return false;

        // Exclude desktop GPUs for Notebook category only
        if (category === 'Notebook') {
            const gpuLower = (r.gpu || '').toLowerCase();
            if (gpuLower.includes('9070') || gpuLower.includes('9060') || gpuLower.includes('4090') || gpuLower.includes('5070') || gpuLower.includes('7900') || gpuLower.includes('7800') || gpuLower.includes('6900') || gpuLower.includes('6800') || gpuLower.includes('6700') || gpuLower.includes('6750')) {
                if (!gpuLower.includes('laptop') && !gpuLower.includes('mobile')) {
                    return false;
                }
            }
        }
        return true;
    });

    const best = {};
    catData.forEach(r => {
        const name = normalizeGPU(r.gpu);
        if (!name || name === 'Unknown GPU' || name === 'N/D') return;
        if (!best[name] || r.gpuScore > best[name].gpuScore) {
            best[name] = r;
        }
    });

    return Object.values(best)
        .sort((a, b) => b.gpuScore - a.gpuScore)
        .slice(0, limit)
        .map(r => ({ name: normalizeGPU(r.gpu), score: r.gpuScore, displayName: getDisplayName(r), gpuMaxFreq: r.gpuMaxFreq, gpuMaxPower: r.gpuMaxPower, row: r }));
}

// Centralized CPU vendor detection. Prefers architecture and explicit vendor/model
// patterns; checks AMD OPNs (e.g., 100-000000891) before generic numeric Intel models.
function detectCPUBrand(cpuName, opts = {}) {
    const cpu = String(cpuName || '').trim().toLowerCase();
    const arch = String(opts.architecture || '').toLowerCase();

    if (arch === 'aarch64' ||
        /\b(arm|rk35\d{2}|mali|oryon|cortex-?a\d+|neoverse|qualcomm|snapdragon|apple|graviton|altra|tegra|exynos)\b/.test(cpu)) {
        return 'ARM';
    }

    if (/\b(amd|ryzen|epyc|threadripper|fx|apu|deck|steam machine|athlon|phenom|radeon|eng sample|bc-?250|jaguar|liverpool|geode|opteron|sempron|turion|zen)\b/.test(cpu) ||
        /^100-0000\d+/.test(cpu) ||
        /^custom(?:\s+cpu)?\s+1772$/.test(cpu) ||
        /^dg\d/.test(cpu) ||
        /\bgx-/.test(cpu) ||
        /^a\d[- ]/.test(cpu) ||
        /^pro\s+a\d/.test(cpu)) {
        return 'AMD';
    }

    if (/\b(intel|xeon|pentium|celeron|atom|ultra)\b/.test(cpu) ||
        /\bcore\s+[3579]\b/.test(cpu) ||
        /\b[iu][3579]\b/.test(cpu) ||
        /^m\d-\d/.test(cpu) ||
        /^\d/.test(cpu)) {
        return 'Intel';
    }

    return 'Other';
}

// Helper to get CPU Brand distribution
function getCPUBrandDistribution(data) {
    const brands = { AMD: 0, Intel: 0, ARM: 0, Other: 0 };
    data.forEach(r => {
        const brand = detectCPUBrand(r.cpu, { architecture: r.architecture });
        brands[brand]++;
    });
    return brands;
}

// Centralized GPU vendor detection. Prefers the GPU name; falls back to the
// kernel driver / Vulkan driver for generic or unrecognized names, so newly
// added GPUs are still attributed to the right brand.
function detectGPUBrand(gpuName, opts = {}) {
    const gpu = String(gpuName || '').toLowerCase();
    const arch = String(opts.architecture || '').toLowerCase();
    const driver = String(opts.driver || '').toLowerCase();
    const vk = String(opts.vulkanDriver || '').toLowerCase();

    // Software / virtualized renderers
    if (/\b(llvmpipe|softpipe|swrast|zink|virgl|virtio|virglrenderer)\b/.test(gpu)) return 'llvmpipe';

    // NVIDIA
    if (/\b(nvidia|geforce|quadro|nvk|nvs|tesla|titan|rtx|gtx|gts)\b/.test(gpu) ||
        /\bgt\s+\d/.test(gpu) ||
        /\bmx\s*\d{3}\b/.test(gpu)) return 'NVIDIA';

    // Broadcom / Raspberry Pi
    if (/\b(broadcom|videocore|vc4|v3d)\b/.test(gpu)) return 'Broadcom';

    // Intel
    if (/\b(intel|iris|uhd|arc|xe)\b/.test(gpu) ||
        /\bhd graphics\b/.test(gpu) ||
        /\b(?:a3[158]0|a580|a7[57]0|b5[78]0)\b/.test(gpu)) return 'Intel';

    // AMD (Radeon, FirePro, Instinct, APUs, legacy ATI)
    if (/\b(amd|ati|radeon|firepro|instinct)\b/.test(gpu) ||
        /\brx\s*\d/.test(gpu) || /\bvega\b/.test(gpu) ||
        /\br[3579]\s*(m|series|\d)/.test(gpu) ||
        /\b(pro\s*(?:w|v|duo)|wx)\d*/.test(gpu) ||
        /\bmi\d{2,3}\b/.test(gpu) ||
        /\bhd\s*\d{3,4}\b/.test(gpu) ||
        /\bw[57]\d{3}\b/.test(gpu) ||
        /\b\d{3,4}[mx]\b/.test(gpu) || /\b\d{4}s\b/.test(gpu) ||
        /\b(bc-?250|custom gpu|steam deck|steam machine|deck|z1 extreme|liverpool|jaguar|dg\d{3})\b/.test(gpu) ||
        /\bseries\b/.test(gpu)) return 'AMD';

    // ARM ecosystem (Mali, Adreno, PowerVR, Apple silicon, SoCs)
    if (/\b(arm|mali|adreno|qualcomm|rk3588|panfrost|panthor|powervr|imagination|apple|asahi)\b/.test(gpu)) return 'ARM';

    // Fallbacks: kernel driver + Vulkan driver (run before generic "Graphics" and aarch64 fallbacks)
    if (/\bnvrm\b|\bnvidia\b/.test(driver) || /\bnvk\b/.test(vk)) return 'NVIDIA';
    if (/\bradv\b|\bamdvlk\b|\bamdgpu\b/.test(vk) || /\bradv\b|\bamdvlk\b/.test(driver)) return 'AMD';
    if (/\banv\b/.test(vk)) return 'Intel';

    // Non-x86 platforms default to ARM
    if (arch === 'aarch64') return 'ARM';

    // Generic "Graphics" (usually AMD Radeon Graphics without prefix)
    if (/\bgraphics\b/.test(gpu)) return 'AMD';

    return 'Other';
}

// Helper to get GPU Brand distribution
function getGPUBrandDistribution(data) {
    const brands = { NVIDIA: 0, AMD: 0, Intel: 0, ARM: 0, llvmpipe: 0, Broadcom: 0, Other: 0 };
    data.forEach(r => {
        const brand = detectGPUBrand(r.gpu, {
            architecture: r.architecture,
            driver: r.driver,
            vulkanDriver: r.vulkanDriver
        });
        brands[brand]++;
    });
    return brands;
}

// Helper to get RAM capacity distribution
function getRAMDistribution(data) {
    const ramMap = {};
    data.forEach(r => {
        let ram = r.ram || 'N/D';
        if (ram === 'N/D' || ram.trim() === '') return;
        
        const match = ram.match(/(\d+(?:\.\d+)?)/);
        if (!match) return;
        
        let num = parseFloat(match[1]);
        let label = '';
        if (num > 0) {
            if (num >= 120 && num <= 130) label = '128 GB';
            else if (num >= 90 && num <= 100) label = '96 GB';
            else if (num >= 60 && num <= 68) label = '64 GB';
            else if (num >= 44 && num <= 52) label = '48 GB';
            else if (num >= 28 && num <= 36) label = '32 GB';
            else if (num >= 20 && num <= 27) label = '24 GB';
            else if (num >= 12 && num <= 19) label = '16 GB';
            else if (num >= 6 && num <= 11) label = '8 GB';
            else if (num < 6) label = '< 8 GB';
            else if (Math.round(num) % 2 === 0) label = Math.round(num) + ' GB';
            else label = 'Others';
        } else {
            label = 'N/D';
        }
        
        ramMap[label] = (ramMap[label] || 0) + 1;
    });
    
    const capacityOrder = ['< 8 GB', '8 GB', '16 GB', '24 GB', '32 GB', '48 GB', '64 GB', '96 GB', '128 GB'];
    const sorted = {};
    capacityOrder.forEach(cap => {
        if (ramMap[cap]) {
            sorted[cap] = ramMap[cap];
            delete ramMap[cap];
        }
    });
    Object.keys(ramMap).sort((a,b) => {
        if (a === 'Others') return 1;
        if (b === 'Others') return -1;
        return parseFloat(a) - parseFloat(b);
    }).forEach(cap => {
        sorted[cap] = ramMap[cap];
    });
    
    return sorted;
}

// Helper to get VRAM capacity distribution
function getVRAMDistribution(data) {
    const vramMap = {};
    data.forEach(r => {
        let vram = r.vram || 'N/D';
        if (vram === 'N/D' || vram.trim() === '') return;

        const match = vram.match(/(\d+(?:\.\d+)?)/);
        if (!match) return;

        let num = parseFloat(match[1]);
        let label = '';
        if (num >= 29) label = '32 GB';
        else if (num >= 20.5) label = '24 GB';
        else if (num >= 14) label = '16 GB';
        else if (num >= 10.5) label = '12 GB';
        else if (num >= 7) label = '8 GB';
        else if (num >= 5) label = '6 GB';
        else if (num >= 3) label = '4 GB';
        else return;

        vramMap[label] = (vramMap[label] || 0) + 1;
    });

    const capacityOrder = ['4 GB', '6 GB', '8 GB', '12 GB', '16 GB', '24 GB', '32 GB'];
    const sorted = {};
    capacityOrder.forEach(cap => {
        if (vramMap[cap]) {
            sorted[cap] = vramMap[cap];
        }
    });

    return sorted;
}

// Helper to calculate average scores by CPU or GPU
function getAverageScores(data, type) {
    const totals = {};
    const counts = {};
    
    data.forEach(r => {
        let key, val;
        if (type === 'cpu') {
            key = normalizeCPU(r.cpu);
            val = r.cpuSingle;
        } else if (type === 'gpu') {
            key = normalizeGPU(r.gpu);
            val = r.gpuScore;
        }
        
        if (key && key !== 'Unknown CPU' && key !== 'Unknown GPU' && key !== 'N/D' && val !== null && val !== undefined) {
            totals[key] = (totals[key] || 0) + val;
            counts[key] = (counts[key] || 0) + 1;
        }
    });
    
    return Object.entries(totals)
        .map(([name, total]) => ({
            name,
            average: Math.round(total / counts[name])
        }))
        .sort((a, b) => b.average - a.average);
}

// Helper to get Mesa, Kernel or NVIDIA major.minor version distributions
function getVersionDistribution(data, type) {
    const counts = {};
    data.forEach(r => {
        let version = null;
        if (type === 'mesa') {
            const d = r.driver || '';
            const match = d.match(/Mesa\s+(\d+\.\d+)(?:\.(\d+))?/i);
            if (match) {
                const majorMinor = match[1];
                const patch = match[2];
                if (patch === '99') {
                    const [maj, min] = majorMinor.split('.').map(Number);
                    version = `${maj}.${min + 1}`;
                } else {
                    version = majorMinor;
                }
            }
        } else if (type === 'kernel') {
            const k = r.kernel || '';
            const match = k.match(/^(\d+\.\d+)/);
            if (match) {
                version = match[1];
            }
        } else if (type === 'nvidia') {
            const d = r.driver || '';
            if (d.includes('NVRM') || d.includes('NVIDIA')) {
                const match = d.match(/NVRM version:.*?(\d+\.\d+)/i);
                if (match) {
                    version = match[1];
                }
            } else {
                return;
            }
        } else if (type === 'goverlay') {
            const gv = r.goverlayVersion || '';
            if (gv && gv !== 'N/D' && gv.trim() !== '') {
                version = gv.trim();
            }
        }
        
        if (version) {
            counts[version] = (counts[version] || 0) + 1;
        } else {
            if (type === 'goverlay') return;
            const rawVal = type === 'mesa' ? r.driver : r.kernel;
            if (type === 'nvidia') {
                const d = r.driver || '';
                if (d.includes('NVRM') || d.includes('NVIDIA')) {
                    counts['Other'] = (counts['Other'] || 0) + 1;
                }
            } else if (rawVal && rawVal !== 'N/D' && rawVal.trim() !== '') {
                counts['Other'] = (counts['Other'] || 0) + 1;
            }
        }
    });
    
    return counts;
}

// Get software winner comparison (OS, Mesa, NVIDIA, Kernel)
function getSoftwareWinner(data, type, maxHardware = 12) {
    // Group by hardware and determine which software version wins most often
    // os: group by CPU+GPU, compare Main Score (maxHardware=15)
    // mesa: group by GPU, compare GPU Score (maxHardware=12)
    // nvidia: group by GPU, compare GPU Score (maxHardware=12)
    // kernel: group by CPU, compare CPU Single (maxHardware=12)
    const groups = {};

    data.forEach(r => {
        let hwKey, score, version;
        if (type === 'os') {
            hwKey = `${normalizeCPU(r.cpu)} + ${normalizeGPU(r.gpu)}`;
            score = r.mainScore;
            version = normalizeOSName(r.os);
        } else if (type === 'mesa') {
            hwKey = normalizeGPU(r.gpu);
            score = r.gpuScore;
            const d = r.driver || '';
            const match = d.match(/Mesa\s+(\d+\.\d+)(?:\.(\d+))?/i);
            if (match) version = match[2] === '99' ? `${match[1]} (mesa-git)` : match[1];
        } else if (type === 'nvidia') {
            hwKey = normalizeGPU(r.gpu);
            score = r.gpuScore;
            const d = r.driver || '';
            if (d.includes('NVRM') || d.includes('NVIDIA')) {
                const match = d.match(/NVRM version:.*?(\d+\.\d+)/i);
                if (match) version = match[1];
            }
        } else if (type === 'kernel') {
            hwKey = normalizeCPU(r.cpu);
            score = r.cpuSingle;
            const k = r.kernel || '';
            const match = k.match(/^(\d+\.\d+)/);
            if (match) version = match[1];
        }

        if (!hwKey || !version || score === null || isNaN(score)) return;

        if (!groups[hwKey]) groups[hwKey] = {};
        if (!groups[hwKey][version]) groups[hwKey][version] = { total: 0, count: 0 };
        groups[hwKey][version].total += score;
        groups[hwKey][version].count++;
    });

    // Sort hardware groups by total runs, limit to maxHardware
    const limitedGroups = Object.entries(groups)
        .sort((a, b) => {
            const aTotal = Object.values(a[1]).reduce((s, v) => s + v.count, 0);
            const bTotal = Object.values(b[1]).reduce((s, v) => s + v.count, 0);
            return bTotal - aTotal;
        })
        .slice(0, maxHardware);

    // For each hardware group with 2+ versions, determine winner
    const wins = {};
    const versionScores = {};
    let totalCompared = 0;
    limitedGroups.forEach(([hw, versions]) => {
        const verList = Object.keys(versions);
        if (verList.length < 2) return;
        totalCompared++;
        let bestVersion = null;
        let bestAvg = 0;
        Object.entries(versions).forEach(([ver, vdata]) => {
            const avg = vdata.total / vdata.count;
            if (!versionScores[ver]) versionScores[ver] = { total: 0, count: 0 };
            versionScores[ver].total += vdata.total;
            versionScores[ver].count += vdata.count;
            if (avg > bestAvg) {
                bestAvg = avg;
                bestVersion = ver;
            }
        });
        if (bestVersion) {
            wins[bestVersion] = (wins[bestVersion] || 0) + 1;
        }
    });

    // Calculate average score per version
    const versionAvgs = {};
    Object.entries(versionScores).forEach(([ver, vdata]) => {
        versionAvgs[ver] = Math.round(vdata.total / vdata.count);
    });

    const entries = Object.entries(wins)
        .map(([name, count]) => ({ name, wins: count, avg: versionAvgs[name] || 0, runCount: versionScores[name] ? versionScores[name].count : 0 }))
        .sort((a, b) => b.wins - a.wins || b.avg - a.avg);

    if (entries.length === 0) return null;

    const winner = entries[0];
    const second = entries.length > 1 ? entries[1] : null;
    const third = entries.length > 2 ? entries[2] : null;

    return {
        winner: winner.name,
        winnerAvg: winner.avg,
        winnerWins: winner.wins,
        winnerRuns: winner.runCount,
        totalCompared: totalCompared,
        secondName: second ? second.name : null,
        vsSecond: second ? Math.round(((winner.wins - second.wins) / Math.max(second.wins, 0.1)) * 100) : 0,
        thirdName: third ? third.name : null,
        vsThird: third ? Math.round(((winner.wins - third.wins) / Math.max(third.wins, 0.1)) * 100) : 0,
    };
}

// Helper to get Package type distribution
function getPackageDistribution(data) {
    const counts = {};
    data.forEach(r => {
        let pkg = (r.packageType || '').trim().toLowerCase();
        if (!pkg || pkg === 'n/d' || pkg === '' || pkg === 'unknown') return;
        counts[pkg] = (counts[pkg] || 0) + 1;
    });
    const order = ['native', 'flatpak', 'appimage'];
    const sorted = {};
    order.forEach(k => { if (counts[k]) sorted[k] = counts[k]; });
    Object.keys(counts).sort().forEach(k => { if (!order.includes(k)) sorted[k] = counts[k]; });
    return sorted;
}

// ─── System Tab Aggregation Helpers ───

function getDisplayServerDistribution(data) {
    const counts = {};
    data.forEach(r => {
        let v = (r.displayServer || '').trim();
        if (!v || v === 'N/D') return;
        counts[v] = (counts[v] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return { labels: sorted.map(e => e[0]), counts: sorted.map(e => e[1]) };
}

function getDesktopDistribution(data) {
    const counts = {};
    data.forEach(r => {
        let v = (r.desktop || '').trim();
        if (!v || v === 'N/D') return;
        v = v.replace(/\s+\d+(\.\d+)*.*$/, '').trim();
        counts[v] = (counts[v] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return { labels: sorted.map(e => e[0]), counts: sorted.map(e => e[1]) };
}

function getStorageDistribution(data) {
    const counts = {};
    data.forEach(r => {
        let v = (r.storageType || '').trim().toLowerCase();
        if (!v || v === 'n/d') return;
        v = v.replace(/^.*\s+/, '').trim();
        if (v === 'nvme') v = 'NVMe';
        else if (v === 'ssd') v = 'SSD';
        else if (v === 'hdd') v = 'HDD';
        counts[v] = (counts[v] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return { labels: sorted.map(e => e[0]), counts: sorted.map(e => e[1]) };
}

function renderSystemCharts() {
    const hasChart = id => document.getElementById(id);

    // ── Stats Grid (podium format) ──
    const bm = benchmarkData || [];

    function setPodiumCard(prefix, dist) {
        const entries = Array.isArray(dist)
            ? dist
            : Object.entries(dist).map(([name, count]) => ({ name, count }));
        const total = entries.reduce((s, e) => s + e.count, 0);
        const get = i => entries[i] || null;
        const pct = (item) => item ? ((item.count / total) * 100).toFixed(1) + '%' : '-';

        const el = id => document.getElementById(prefix + '-' + id);
        if (el('name')) el('name').textContent = get(0) ? get(0).name : '-';
        if (el('stat')) el('stat').textContent = get(0) ? pct(get(0)) + ' of submissions' : '-';
        if (el('second')) el('second').textContent = get(1) ? `#2 ${get(1).name} — ${pct(get(1))}` : '#2 -';
        if (el('third')) el('third').textContent = get(2) ? `#3 ${get(2).name} — ${pct(get(2))}` : '#3 -';
        applyStatValueTitles();
    }

    const osRaw = getOSDistribution(bm);
    setPodiumCard('sys-os', Object.entries(osRaw).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));

    const desktopRaw = getDesktopDistribution(bm);
    const desktopSorted = desktopRaw.labels.map((name, i) => ({ name, count: desktopRaw.counts[i] })).sort((a, b) => b.count - a.count);
    setPodiumCard('sys-desktop', desktopSorted);

    const displayRaw = getDisplayServerDistribution(bm);
    const displaySorted = displayRaw.labels.map((name, i) => ({ name, count: displayRaw.counts[i] })).sort((a, b) => b.count - a.count);
    setPodiumCard('sys-display', displaySorted);

    const pkgRaw = getPackageDistribution(bm);
    setPodiumCard('sys-package', Object.entries(pkgRaw).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));

    // ── System Environment Donuts ──
    const displayDist = getDisplayServerDistribution(bm);
    const desktopDist = getDesktopDistribution(bm);
    const donutColors = [
        { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' },
        { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' },
        { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },
        { bg: 'rgba(239, 68, 68, 0.8)', border: '#ef4444' },
        { bg: 'rgba(107, 114, 128, 0.8)', border: '#9ca3af' }
    ];

    if (hasChart('displayServerChart')) {
        const d = displayDist;
        if (d.labels.length > 0) {
            renderDoughnutChart('displayServerChart', d.labels, d.counts,
                d.labels.map((_, i) => donutColors[i % donutColors.length].bg),
                d.labels.map((_, i) => donutColors[i % donutColors.length].border));
        }
    }
    if (hasChart('desktopChart')) {
        const d = desktopDist;
        if (d.labels.length > 0) {
            makeChartScrollable(
                'desktopChart',
                d.labels,
                d.counts,
                'Submissions',
                'rgba(99, 102, 241, 0.85)',
                '#818cf8',
                10,
                undefined,
                undefined,
                undefined,
                true,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                { rankOneIcon: '🏆', rankOneLocalIdx: 0 }
            );
        }
    }

}

// Helper to get top contributors by number of benchmark submissions
function getTopContributors(data, limit = 10) {
    const counts = {};
    const latestRun = {};
    data.forEach(r => {
        const user = (r.user || '').toLowerCase();
        const isAnonymous = !user || user === 'anonymous';
        const key = isAnonymous ? (r.clientId || 'N/D') : r.user;
        if (key === 'N/D' || key === '') return;
        counts[key] = (counts[key] || 0) + 1;
        const cur = latestRun[key];
        if (!cur) {
            latestRun[key] = r;
        } else {
            const newDate = parseDate(r.dateTime);
            const curDate = parseDate(cur.dateTime);
            if (newDate && (!curDate || newDate > curDate)) {
                latestRun[key] = r;
            }
        }
    });
    const entries = Object.entries(counts)
        .map(([key, submissions]) => ({ key, submissions }))
        .sort((a, b) => b.submissions - a.submissions)
        .slice(0, limit);
    return {
        labels: entries.map(e => {
            const run = latestRun[e.key];
            return getDisplayName(run || {});
        }),
        counts: entries.map(e => e.submissions),
        clientIds: entries.map(e => e.key)
    };
}

// Helper to deduplicate runs by client-id, keeping only the most recent run per client
function getUniqueClientRuns(data) {
    const latestByClient = {};
    data.forEach(r => {
        const id = r.clientId || 'N/D';
        if (id === 'N/D' || id === '') return;
        const date = parseDate(r.dateTime);
        const current = latestByClient[id];
        if (!current) {
            latestByClient[id] = { run: r, date };
        } else if (date !== null && (current.date === null || date > current.date)) {
            latestByClient[id] = { run: r, date };
        }
    });
    return Object.values(latestByClient).map(entry => entry.run);
}

// Helper to resolve contributor display name: username if present and not Anonymous, else client-id
function getDisplayName(run) {
    const user = run.user || '';
    if (user && user.toLowerCase() !== 'anonymous') return user;
    return 'Anonymous';
}

// Helper to calculate score histogram bins
function getScoreHistogramData(data) {
    const bins = {
        '0-499': 0,
        '500-999': 0,
        '1000-1499': 0,
        '1500-1999': 0,
        '2000-2499': 0,
        '2500-2999': 0,
        '3000-3499': 0,
        '3500-3999': 0,
        '4000-4499': 0,
        '4500-4999': 0,
        '5000+': 0
    };
    
    data.forEach(r => {
        const score = r.mainScore;
        if (score !== null && score !== undefined) {
            if (score < 500) bins['0-499']++;
            else if (score < 1000) bins['500-999']++;
            else if (score < 1500) bins['1000-1499']++;
            else if (score < 2000) bins['1500-1999']++;
            else if (score < 2500) bins['2000-2499']++;
            else if (score < 3000) bins['2500-2999']++;
            else if (score < 3500) bins['3000-3499']++;
            else if (score < 4000) bins['3500-3999']++;
            else if (score < 4500) bins['4000-4499']++;
            else if (score < 5000) bins['4500-4999']++;
            else bins['5000+']++;
        }
    });
    
    return bins;
}

// Helper to render vertical bar chart for histogram
function renderVerticalBarChart(canvasId, labels, data, datasetLabel, barColor, borderColor, isPercentage = false) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: datasetLabel,
                data: data,
                backgroundColor: barColor,
                borderColor: borderColor,
                borderWidth: 1.5,
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: 0.75,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y}${isPercentage ? '%' : ''}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: "'Outfit', sans-serif",
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)',
                        tickBorderDash: [3, 3]
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: "'Inter', sans-serif",
                            size: 11
                        },
                        callback: function(value) {
                            return isPercentage ? value + '%' : value;
                        }
                    }
                }
            }
        }
    });
}

// Non-repeating 6-color palette for Top 5 + Others doughnut charts
const TOP5_DONUT_PALETTE = [
    { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' },  // Emerald
    { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' },  // Indigo
    { bg: 'rgba(14, 165, 233, 0.8)', border: '#38bdf8' },  // Sky
    { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },  // Amber
    { bg: 'rgba(244, 63, 94, 0.8)', border: '#fb7185' }    // Rose
];
const OTHERS_DONUT_COLOR = { bg: 'rgba(107, 114, 128, 0.8)', border: '#9ca3af' };

/**
 * Sorts a { label: count } map descending, keeps the top N entries,
 * and folds the remainder (plus any pre-existing 'Other'/'Others') into 'Others'.
 */
function formatTopNWithOthers(countsObj, limit = 5) {
    const entries = Object.entries(countsObj || {})
        .filter(([, count]) => count > 0);

    let existingOtherCount = 0;
    const namedEntries = [];
    entries.forEach(([label, count]) => {
        if (label === 'Other' || label === 'Others') {
            existingOtherCount += count;
        } else {
            namedEntries.push([label, count]);
        }
    });

    namedEntries.sort((a, b) => b[1] - a[1]);

    const top = namedEntries.slice(0, limit);
    const rest = namedEntries.slice(limit);
    const restSum = rest.reduce((sum, [, c]) => sum + c, 0) + existingOtherCount;

    const labels = top.map(([k]) => k);
    const data = top.map(([, c]) => c);
    const colors = top.map((_, i) => TOP5_DONUT_PALETTE[i % TOP5_DONUT_PALETTE.length].bg);
    const borderColors = top.map((_, i) => TOP5_DONUT_PALETTE[i % TOP5_DONUT_PALETTE.length].border);

    if (restSum > 0) {
        labels.push('Others');
        data.push(restSum);
        colors.push(OTHERS_DONUT_COLOR.bg);
        borderColors.push(OTHERS_DONUT_COLOR.border);
    }

    return { labels, data, colors, borderColors, othersBreakdown: rest };
}

// Doughnut Chart Renderer Helper
function renderDoughnutChart(canvasId, labels, data, colors, borderColors, othersBreakdown = null) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    chartInstances[canvasId] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: borderColors,
                borderWidth: 1.5,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#9ca3af',
                        font: {
                            family: "'Inter', sans-serif",
                            size: 11
                        },
                        padding: 12,
                        boxWidth: 10,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return ` ${context.label}: ${context.raw} (${percentage}%)`;
                        },
                        afterLabel: function(context) {
                            if (context.label !== 'Others' || !Array.isArray(othersBreakdown) || othersBreakdown.length === 0) {
                                return null;
                            }
                            const preview = othersBreakdown.slice(0, 4).map(([k, v]) => `${k} (${v})`).join(', ');
                            const remaining = othersBreakdown.length - 4;
                            return remaining > 0 ? ` Includes: ${preview} +${remaining} more` : ` Includes: ${preview}`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// OS vs Hardware Scatter Chart Renderer
// Generate distinct colors for each OS using HSL cycling
function generateDistinctColors(osNames) {
    const map = {};
    osNames.forEach((name, i) => {
        const hue = (i * 47 + 11) % 360;
        const sat = 70 + (i % 3) * 10;
        const light = 50 + (i % 2) * 10;
        const rgba = `rgba(${hslToRgb(hue, sat, light)}, 0.75)`;
        const border = `hsl(${hue}, ${sat}%, ${light}%)`;
        map[name] = { bg: rgba, border };
    });
    return map;
}

function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
        const k = (n + h / 30) % 12;
        return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    };
    return `${Math.round(f(0) * 255)}, ${Math.round(f(8) * 255)}, ${Math.round(f(4) * 255)}`;
}

function renderOSHardwareScatterChart(canvasId, data) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const osGroups = {};
    data.points.forEach(p => {
        const osName = p.os || 'Other';
        if (!osGroups[osName]) osGroups[osName] = [];
        osGroups[osName].push(p);
    });

    const osNames = Object.keys(osGroups).sort();
    const colorMap = generateDistinctColors(osNames);

    const datasets = Object.entries(osGroups).map(([osName, pts]) => {
        const color = colorMap[osName];
        return {
            label: osName,
            data: pts.map(p => ({ x: p.x, y: p.y })),
            backgroundColor: color.bg,
            borderColor: color.border,
            borderWidth: 1.5,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointHitRadius: 10,
            _points: pts
        };
    });

    chartInstances[canvasId] = new Chart(ctx, {
        type: 'scatter',
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 11 },
                        padding: 12,
                        boxWidth: 10,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        title: function(items) {
                            const p = items[0];
                            const pts = p.dataset._points;
                            if (pts && pts[p.dataIndex]) return pts[p.dataIndex].hardwareLabel;
                            return '';
                        },
                        label: function(context) {
                            const pts = context.dataset._points;
                            if (!pts || !pts[context.dataIndex]) return '';
                            const p = pts[context.dataIndex];
                            const lines = [
                                `OS: ${p.os || 'N/D'}`,
                                `Avg Score: ${p.y.toLocaleString()}`,
                                `Samples: ${p.count || 1}`,
                                `User: ${p.user || 'N/D'}`
                            ];
                            if (p.clientId && p.clientId !== 'N/D') {
                                lines.push(`Client: ${getDisplayName(p)}`);
                            }
                            if (p.kernel && p.kernel !== 'N/D') lines.push(`Kernel: ${p.kernel}`);
                            if (p.driver && p.driver !== 'N/D') lines.push(`Driver: ${p.driver}`);
                            return lines;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    offset: true,
                    min: -0.5,
                    max: data.hwLabels.length - 0.5,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                    ticks: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 10 },
                        stepSize: 1,
                        callback: function(value) {
                            const idx = Math.round(value);
                            if (idx >= 0 && idx < data.hwLabels.length) {
                                const label = data.hwLabels[idx];
                                return label.length > 25 ? label.substring(0, 25) + '...' : label;
                            }
                            return '';
                        }
                    },
                    title: {
                        display: true,
                        text: 'Hardware (CPU + GPU)',
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 12 }
                    }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                    ticks: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 10 },
                        callback: function(value) { return value.toLocaleString(); }
                    },
                    title: {
                        display: true,
                        text: 'Main Score',
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 12 }
                    }
                }
            }
        }
    });
}

// Dedupe by client-id, keeping the highest score per contributor
function dedupeBestPerClient(entries, scoreField) {
    const best = {};
    entries.forEach(r => {
        const id = r.clientId || 'unknown';
        if (!best[id] || r[scoreField] > best[id][scoreField]) {
            best[id] = r;
        }
    });
    return Object.values(best).sort((a, b) => b[scoreField] - a[scoreField]);
}

// Render Interactive Charts using Chart.js
function renderCharts() {
    const hwData = getHardwareScopedData(benchmarkData);
    const hwGpuData = getHardwareScopedData(benchmarkData, { excludeDesktopGpuForMobile: true });

    // 0. Overall Top 10 Main Scores Chart
    const mainRuns = dedupByBestScore(hwData)
        .filter(r => r.mainScore !== null)
        .sort((a, b) => b.mainScore - a.mainScore)
        .slice(0, 10);
    
    const mainScores = mainRuns.map(r => r.mainScore);
    
    renderHorizontalBarChart(
        'mainOverallChart',
        mainRuns.map(r => `${normalizeCPU(r.cpu)} + ${normalizeGPU(r.gpu)}`),
        mainScores,
        'Main Score',
        SCORE_COLORS.portableRuns.bg,
        SCORE_COLORS.portableRuns.border,
        undefined,
        undefined,
        mainRuns.map(r => getDisplayName(r)),
        mainRuns.map(r => r.cpu),
        mainRuns.map(r => r.gpu),
        mainRuns.map(r => r.cpuMaxFreq),
        'CPU Max Freq',
        mainRuns.map(r => r.gpuMaxFreq),
        mainRuns.map(r => r.cpuMaxPower),
        mainRuns.map(r => r.gpuMaxPower),
        undefined,
        chartNorm['mainOverallChart'],
        true,
        undefined,
        undefined,
        undefined,
        mainRuns
    );
    const cpuSingleBest = {};
    hwData.filter(r => r.cpuSingle !== null).forEach(r => {
        const key = normalizeCPU(r.cpu);
        if (!key || key === 'Unknown CPU') return;
        if (!cpuSingleBest[key] || r.cpuSingle > cpuSingleBest[key].cpuSingle) {
            cpuSingleBest[key] = r;
        }
    });
    const cpuSingleRuns = Object.values(cpuSingleBest)
        .sort((a, b) => b.cpuSingle - a.cpuSingle)
        .slice(0, 10);
    
    const cpuSingleScores = cpuSingleRuns.map(r => r.cpuSingle);
    
    renderHorizontalBarChart(
        'cpuSingleChart',
        cpuSingleRuns.map(r => r.cpu),
        cpuSingleScores,
        'Top 10 CPU Model - Single Thread',
        SCORE_COLORS.cpuSingle.bg,
        SCORE_COLORS.cpuSingle.border,
        undefined,
        undefined,
        cpuSingleRuns.map(r => getDisplayName(r)),
        null,
        null,
        cpuSingleRuns.map(r => r.cpuMaxFreq),
        'CPU Max Freq',
        undefined,
        cpuSingleRuns.map(r => r.cpuMaxPower),
        null,
        undefined,
        chartNorm['cpuSingleChart'],
        true,
        undefined,
        undefined,
        undefined,
        cpuSingleRuns
    );

    // 2. CPU Multi Thread Top 10 Chart
    const cpuMultiBest = {};
    hwData.filter(r => r.cpuMulti !== null).forEach(r => {
        const key = normalizeCPU(r.cpu);
        if (!key || key === 'Unknown CPU') return;
        if (!cpuMultiBest[key] || r.cpuMulti > cpuMultiBest[key].cpuMulti) {
            cpuMultiBest[key] = r;
        }
    });
    const cpuMultiRuns = Object.values(cpuMultiBest)
        .sort((a, b) => b.cpuMulti - a.cpuMulti)
        .slice(0, 10);
        
    const cpuMultiScores = cpuMultiRuns.map(r => r.cpuMulti);
    
    renderHorizontalBarChart(
        'cpuMultiChart',
        cpuMultiRuns.map(r => r.cpu),
        cpuMultiScores,
        'Top 10 CPU Model - Multi Thread',
        SCORE_COLORS.cpuMulti.bg,
        SCORE_COLORS.cpuMulti.border,
        undefined,
        undefined,
        cpuMultiRuns.map(r => getDisplayName(r)),
        null,
        null,
        cpuMultiRuns.map(r => r.cpuMaxFreq),
        'CPU Max Freq',
        undefined,
        cpuMultiRuns.map(r => r.cpuMaxPower),
        null,
        undefined,
        chartNorm['cpuMultiChart'],
        true,
        undefined,
        undefined,
        undefined,
        cpuMultiRuns
    );

    // 3. GPU Performance Top 10 Chart
    const gpuBest = {};
    hwGpuData.filter(r => r.gpuScore !== null).forEach(r => {
        const key = normalizeGPU(r.gpu);
        if (!key || key === 'Unknown GPU') return;
        if (!gpuBest[key] || r.gpuScore > gpuBest[key].gpuScore) {
            gpuBest[key] = r;
        }
    });
    const gpuRuns = Object.values(gpuBest)
        .sort((a, b) => b.gpuScore - a.gpuScore)
        .slice(0, 10);
    const gpuScores = gpuRuns.map(r => r.gpuScore);
        
    renderHorizontalBarChart(
        'gpuChart',
        gpuRuns.map(r => r.gpu),
        gpuScores,
        'GPU Score',
        SCORE_COLORS.gpu.bg,
        SCORE_COLORS.gpu.border,
        undefined,
        undefined,
        gpuRuns.map(r => getDisplayName(r)),
        null,
        null,
        null,
        null,
        gpuRuns.map(r => r.gpuMaxFreq),
        null,
        gpuRuns.map(r => r.gpuMaxPower),
        undefined,
        chartNorm['gpuChart'],
        true,
        undefined,
        undefined,
        undefined,
        gpuRuns
    );

    // 3b. GPU Raytracing Performance Top 10 Chart
    const gpuRtBest = {};
    hwGpuData.filter(r => r.gpuRt !== null && r.gpuRt !== undefined).forEach(r => {
        const key = normalizeGPU(r.gpu);
        if (!key || key === 'Unknown GPU') return;
        if (!gpuRtBest[key] || r.gpuRt > gpuRtBest[key].gpuRt) {
            gpuRtBest[key] = r;
        }
    });
    const gpuRtRuns = Object.values(gpuRtBest)
        .sort((a, b) => b.gpuRt - a.gpuRt)
        .slice(0, 10);
    const gpuRtScores = gpuRtRuns.map(r => r.gpuRt);
        
    renderHorizontalBarChart(
        'gpuRtChart',
        gpuRtRuns.map(r => r.gpu),
        gpuRtScores,
        'GPU RT Score',
        SCORE_COLORS.gpu.bg,
        SCORE_COLORS.gpu.border,
        undefined,
        undefined,
        gpuRtRuns.map(r => getDisplayName(r)),
        null,
        null,
        null,
        null,
        gpuRtRuns.map(r => r.gpuMaxFreq),
        null,
        gpuRtRuns.map(r => r.gpuMaxPower),
        undefined,
        chartNorm['gpuRtChart'],
        true,
        undefined,
        undefined,
        undefined,
        gpuRtRuns
    );

    // 4. Top 10 CPU - Most Used Chart
    const popularCPUs = getTopHardware(benchmarkData, 'cpu', 10);
    const cpuPopTotal = popularCPUs.reduce((s, c) => s + c.count, 0);
    const cpuPopPct = popularCPUs.map(c => (c.count / cpuPopTotal) * 100);
    renderHorizontalBarChart(
        'cpuPopularChart',
        popularCPUs.map(c => c.name),
        popularCPUs.map(c => c.count),
        'Count',
        'rgba(245, 158, 11, 0.85)',
        '#f59e0b',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        null,
        null,
        cpuPopPct,
        null,
        true
    );

    // 5. Top 10 GPU - Most Used Chart
    const popularGPUs = getTopHardware(benchmarkData, 'gpu', 10);
    const gpuPopTotal = popularGPUs.reduce((s, g) => s + g.count, 0);
    const gpuPopPct = popularGPUs.map(g => (g.count / gpuPopTotal) * 100);
    renderHorizontalBarChart(
        'gpuPopularChart',
        popularGPUs.map(g => g.name),
        popularGPUs.map(g => g.count),
        'Count',
        SCORE_COLORS.popularGpu.bg,
        SCORE_COLORS.popularGpu.border,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        null,
        null,
        gpuPopPct,
        null,
        true
    );

    // 5b. Specimens gallery lives in the Curiosity pill and renders on pill activation.

    // 6. Pie/Doughnut OS Distribution Chart (Top 5 + Others)
    const osDist = formatTopNWithOthers(getOSDistribution(getUniqueClientRuns(benchmarkData)), 5);
    renderDoughnutChart(
        'osDistChart',
        osDist.labels,
        osDist.data,
        osDist.colors,
        osDist.borderColors,
        osDist.othersBreakdown
    );

    // 7. Pie/Doughnut CPU Brand Distribution Chart
    const cpuBrandDist = getCPUBrandDistribution(getUniqueClientRuns(benchmarkData));
    if (cpuBrandDist.Other === 0) {
        delete cpuBrandDist.Other;
    }
    const cpuBrandColors = {
        'AMD': { bg: 'rgba(244, 63, 94, 0.8)', border: '#fb7185' },
        'Intel': { bg: 'rgba(14, 165, 233, 0.8)', border: '#38bdf8' },
        'ARM': { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },
        'Other': { bg: 'rgba(156, 163, 175, 0.8)', border: '#9ca3af' }
    };
    const cpuLabels = Object.keys(cpuBrandDist);
    renderDoughnutChart(
        'cpuBrandDistChart',
        cpuLabels,
        Object.values(cpuBrandDist),
        cpuLabels.map(label => cpuBrandColors[label].bg),
        cpuLabels.map(label => cpuBrandColors[label].border)
    );

    // 8. Pie/Doughnut GPU Brand Distribution Chart
    const gpuBrandDist = getGPUBrandDistribution(benchmarkData);
    delete gpuBrandDist.llvmpipe;
    Object.keys(gpuBrandDist).forEach(k => { if (gpuBrandDist[k] === 0) delete gpuBrandDist[k]; });
    if (gpuBrandDist.llvmpipe === 0) {
        delete gpuBrandDist.llvmpipe;
    }
    const gpuBrandColors = {
        'NVIDIA': { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' },
        'AMD': { bg: 'rgba(244, 63, 94, 0.8)', border: '#fb7185' },
        'Intel': { bg: 'rgba(14, 165, 233, 0.8)', border: '#38bdf8' },
        'ARM': { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },
        'llvmpipe': { bg: 'rgba(236, 72, 153, 0.8)', border: '#f472b6' },
        'Broadcom': { bg: 'rgba(244, 114, 182, 0.8)', border: '#f9a8d4' },
        'Other': { bg: 'rgba(156, 163, 175, 0.8)', border: '#9ca3af' }
    };
    const gpuLabels = Object.keys(gpuBrandDist);
    const gpuFallbackColor = { bg: 'rgba(156, 163, 175, 0.8)', border: '#9ca3af' };
    renderDoughnutChart(
        'gpuBrandDistChart',
        gpuLabels,
        Object.values(gpuBrandDist),
        gpuLabels.map(label => (gpuBrandColors[label] || gpuFallbackColor).bg),
        gpuLabels.map(label => (gpuBrandColors[label] || gpuFallbackColor).border)
    );

    // 8b. Pie/Doughnut RAM Capacity Distribution Chart
    const ramDist = getRAMDistribution(benchmarkData);
    const ramLabels = Object.keys(ramDist);
    const ramColors = {
        '< 8 GB': { bg: 'rgba(6, 182, 212, 0.8)', border: '#22d3ee' },    // Cyan
        '8 GB': { bg: 'rgba(14, 165, 233, 0.8)', border: '#38bdf8' },     // Sky
        '16 GB': { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' },    // Indigo
        '24 GB': { bg: 'rgba(139, 92, 246, 0.8)', border: '#a78bfa' },   // Violet
        '32 GB': { bg: 'rgba(16, 185, 129, 0.8)', border: '#c084fc' },   // Purple
        '48 GB': { bg: 'rgba(236, 72, 153, 0.8)', border: '#f472b6' },   // Pink
        '64 GB': { bg: 'rgba(244, 63, 94, 0.8)', border: '#fb7185' },    // Rose
        '96 GB': { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },   // Amber
        '128 GB': { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' },  // Emerald
        'Others': { bg: 'rgba(107, 114, 128, 0.8)', border: '#9ca3af' }
    };
    const ramBgColors = [];
    const ramBorderColors = [];
    ramLabels.forEach(label => {
        const color = ramColors[label] || { bg: 'rgba(156, 163, 175, 0.8)', border: '#9ca3af' };
        ramBgColors.push(color.bg);
        ramBorderColors.push(color.border);
    });
    
    renderDoughnutChart(
        'ramDistChart',
        ramLabels,
        Object.values(ramDist),
        ramBgColors,
        ramBorderColors
    );

    // 8c. Pie/Doughnut VRAM Capacity Distribution Chart
    const vramDist = getVRAMDistribution(benchmarkData);
    const vramLabels = Object.keys(vramDist);
    const vramColors = {
        '4 GB': { bg: 'rgba(14, 165, 233, 0.8)', border: '#38bdf8' },      // Sky
        '6 GB': { bg: 'rgba(6, 182, 212, 0.8)', border: '#22d3ee' },        // Cyan
        '8 GB': { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' },       // Indigo
        '12 GB': { bg: 'rgba(139, 92, 246, 0.8)', border: '#a78bfa' },      // Violet
        '16 GB': { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' },      // Emerald
        '24 GB': { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' },      // Amber
        '32 GB': { bg: 'rgba(244, 63, 94, 0.8)', border: '#fb7185' }        // Rose
    };
    const vramBgColors = [];
    const vramBorderColors = [];
    vramLabels.forEach(label => {
        const color = vramColors[label] || { bg: 'rgba(107, 114, 128, 0.8)', border: '#9ca3af' };
        vramBgColors.push(color.bg);
        vramBorderColors.push(color.border);
    });

    renderDoughnutChart(
        'vramDistChart',
        vramLabels,
        Object.values(vramDist),
        vramBgColors,
        vramBorderColors
    );

    // 10. Average CPU score by model
    const cpuAverages = getAverageScores(hwData, 'cpu');
    lastSoftwareData.cpuAverage = cpuAverages;
    {
        const cfg = AVERAGE_CHART_CONFIG.cpuAverage;
        makeChartScrollable(cfg.chartId, cpuAverages.map(c => c.name), cpuAverages.map(c => c.average), cfg.label, cfg.color, cfg.border, cfg.maxItems, chartNorm[cfg.chartId], undefined, undefined, true);
    }

    // 11. Average GPU score by model
    const gpuAverages = getAverageScores(hwGpuData, 'gpu');
    lastSoftwareData.gpuAverage = gpuAverages;
    {
        const cfg = AVERAGE_CHART_CONFIG.gpuAverage;
        makeChartScrollable(cfg.chartId, gpuAverages.map(g => g.name), gpuAverages.map(g => g.average), cfg.label, cfg.color, cfg.border, cfg.maxItems, chartNorm[cfg.chartId], undefined, undefined, true);
    }

    /*
    // 13. Score Distribution Histogram
    const histogramData = getScoreHistogramData(benchmarkData);
    const totalRuns = Object.values(histogramData).reduce((a, b) => a + b, 0);
    const histogramPercentages = {};
    for (const [bin, count] of Object.entries(histogramData)) {
        histogramPercentages[bin] = totalRuns > 0 ? parseFloat(((count / totalRuns) * 100).toFixed(1)) : 0;
    }
    
    renderVerticalBarChart(
        'scoreHistogramChart',
        Object.keys(histogramPercentages),
        Object.values(histogramPercentages),
        'Percentage',
        'rgba(168, 85, 247, 0.85)',
        '#c084fc',
        true
    );
    */

    // 14. Mesa version distribution (Top 5 + Others)
    const mesaTop = formatTopNWithOthers(getVersionDistribution(getUniqueClientRuns(benchmarkData), 'mesa'), 5);
    renderDoughnutChart(
        'mesaVersionChart',
        mesaTop.labels,
        mesaTop.data,
        mesaTop.colors,
        mesaTop.borderColors,
        mesaTop.othersBreakdown
    );

    // 15. Kernel version distribution (Top 5 + Others)
    const kernelTop = formatTopNWithOthers(getVersionDistribution(getUniqueClientRuns(benchmarkData), 'kernel'), 5);
    renderDoughnutChart(
        'kernelVersionChart',
        kernelTop.labels,
        kernelTop.data,
        kernelTop.colors,
        kernelTop.borderColors,
        kernelTop.othersBreakdown
    );

    // 15b. NVIDIA Driver version distribution (Top 5 + Others)
    const nvidiaTop = formatTopNWithOthers(getVersionDistribution(getUniqueClientRuns(benchmarkData), 'nvidia'), 5);
    renderDoughnutChart(
        'nvidiaVersionChart',
        nvidiaTop.labels,
        nvidiaTop.data,
        nvidiaTop.colors,
        nvidiaTop.borderColors,
        nvidiaTop.othersBreakdown
    );

    // 15c. GOverlay version distribution (Top 5 + Others)
    const goverlayRaw = getVersionDistribution(getUniqueClientRuns(benchmarkData), 'goverlay');
    if (Object.keys(goverlayRaw).length > 0) {
        const goverlayTop = formatTopNWithOthers(goverlayRaw, 5);
        renderDoughnutChart(
            'goverlayVersionChart',
            goverlayTop.labels,
            goverlayTop.data,
            goverlayTop.colors,
            goverlayTop.borderColors,
            goverlayTop.othersBreakdown
        );
    }

    // Portable Devices Charts Rendering
    if (!document.getElementById('mobileDistChart')) return;

    const portableDist = getMobileDistribution(benchmarkData);
    const portableDistColors = {
        'Handheld': { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' },
        'Mobile': { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' }
    };
    const portableDistLabels = Object.keys(portableDist);
    renderDoughnutChart(
        'mobileDistChart',
        portableDistLabels,
        Object.values(portableDist),
        portableDistLabels.map(l => portableDistColors[l] ? portableDistColors[l].bg : 'rgba(107, 114, 128, 0.8)'),
        portableDistLabels.map(l => portableDistColors[l] ? portableDistColors[l].border : '#9ca3af')
    );

    // Handheld OS distribution (Top 5 + Others)
    if (document.getElementById('handheldOsDistChart')) {
        const hOsTop = formatTopNWithOthers(getHandheldOSDistribution(benchmarkData), 5);
        renderDoughnutChart(
            'handheldOsDistChart',
            hOsTop.labels,
            hOsTop.data,
            hOsTop.colors,
            hOsTop.borderColors,
            hOsTop.othersBreakdown
        );
    }

    // 21. PascubeDB Community Insights Section Calculations & Rendering
    if (document.getElementById('stat-unique-clients')) {
        // 1. Unique Contributors
        const uniqueClients = new Set();
        benchmarkData.forEach(r => {
            if (r.clientId && r.clientId !== 'N/D') {
                uniqueClients.add(r.clientId);
            }
        });
        document.getElementById('stat-unique-clients').textContent = animateCounter('stat-unique-clients', uniqueClients.size, true);

        document.getElementById('stat-total-benchmarks').textContent = animateCounter('stat-total-benchmarks', benchmarkData.length, true);

        // 2. Hardware Models
        const uniqueCPUs = new Set();
        const uniqueGPUs = new Set();
        benchmarkData.forEach(r => {
            const cpuNorm = normalizeCPU(r.cpu);
            const gpuNorm = normalizeGPU(r.gpu);
            if (cpuNorm && cpuNorm !== 'Unknown CPU' && cpuNorm !== 'N/D') {
                uniqueCPUs.add(cpuNorm);
            }
            if (gpuNorm && gpuNorm !== 'Unknown GPU' && gpuNorm !== 'N/D') {
                uniqueGPUs.add(gpuNorm);
            }
        });
        document.getElementById('stat-unique-hardware').textContent = animateCounter('stat-unique-hardware', (uniqueCPUs.size + uniqueGPUs.size), true);

        // 3. Submissions in last 7 days
        const parsedDates = benchmarkData
            .map(r => parseDate(r.dateTime))
            .filter(d => d !== null);
        const maxDate = parsedDates.length > 0 ? new Date(Math.max(...parsedDates)) : new Date();
        const sevenDaysAgo = new Date(maxDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const last7DaysCount = benchmarkData.filter(r => {
            const d = parseDate(r.dateTime);
            return d !== null && d >= sevenDaysAgo;
        }).length;
        document.getElementById('stat-recent-submissions').textContent = animateCounter('stat-recent-submissions', last7DaysCount, true);

        // 4. Daily Submissions Activity (Last 30 Days)
        const activityData = {};
        const activityLabels = [];
        for (let i = 29; i >= 0; i--) {
            const d = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate() - i);
            const dateString = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
            activityData[dateString] = 0;
            activityLabels.push(dateString);
        }
        
        benchmarkData.forEach(r => {
            const d = parseDate(r.dateTime);
            if (d) {
                const diffDays = Math.floor((maxDate.getTime() - d.getTime()) / (24 * 60 * 60 * 1000));
                if (diffDays >= 0 && diffDays < 30) {
                    const dateString = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
                    if (activityData[dateString] !== undefined) {
                        activityData[dateString]++;
                    }
                }
            }
        });
        
        const activityCounts = activityLabels.map(label => activityData[label]);
        
        // Render Submission Activity Line Chart
        const activityChartEl = document.getElementById('submissionActivityChart');
        if (activityChartEl) {
            if (chartInstances['submissionActivityChart']) {
                chartInstances['submissionActivityChart'].destroy();
            }
            const actCtx = activityChartEl.getContext('2d');
            const gradient = actCtx.createLinearGradient(0, 0, 0, 300);
            gradient.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
            gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
            
            chartInstances['submissionActivityChart'] = new Chart(actCtx, {
                type: 'line',
                data: {
                    labels: activityLabels,
                    datasets: [{
                        label: 'Submissions',
                        data: activityCounts,
                        borderColor: '#818cf8',
                        borderWidth: 3,
                        backgroundColor: gradient,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#818cf8',
                        pointBorderColor: 'rgba(255, 255, 255, 0.8)',
                        pointBorderWidth: 1.5,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
            plugins: {
                        legend: { display: false },
                        tooltip: {
                            ...CHART_TOOLTIP_STYLE,
                            callbacks: {
                        title: function(context) {
                            return context[0]?.dataset?.label || '';
                        },
                        label: function(context) {
                                    return `Submissions: ${context.parsed.y}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                            ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 } }
                        },
                        y: {
                            grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                            ticks: {
                                color: '#9ca3af',
                                font: { family: "'Inter', sans-serif", size: 10 },
                                stepSize: 1,
                                precision: 0
                            }
                        }
                    }
                }
            });
        }

        // Package Distribution
        const pkgDist = getPackageDistribution(getUniqueClientRuns(benchmarkData));
        const pkgLabels = Object.keys(pkgDist);
        const pkgColors = pkgLabels.map(label => {
            if (label === 'native') return { bg: 'rgba(99, 102, 241, 0.8)', border: '#818cf8' };
            if (label === 'flatpak') return { bg: 'rgba(16, 185, 129, 0.8)', border: '#34d399' };
            if (label === 'appimage') return { bg: 'rgba(245, 158, 11, 0.8)', border: '#fbbf24' };
            return { bg: 'rgba(107, 114, 128, 0.8)', border: '#9ca3af' };
        });
        if (document.getElementById('packageDistChart')) {
            renderDoughnutChart(
                'packageDistChart',
                pkgLabels,
                Object.values(pkgDist),
                pkgColors.map(c => c.bg),
                pkgColors.map(c => c.border)
            );
        }

        // Top Contributors Chart
        const contributors = getTopContributors(benchmarkData, 10);
        if (document.getElementById('topContributorsChart') && contributors.labels.length > 0) {
            renderHorizontalBarChart(
                'topContributorsChart',
                contributors.labels,
                contributors.counts,
                'Submissions',
                'rgba(99, 102, 241, 0.8)',
                '#818cf8',
                null,
                0,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                true,
                undefined,
                undefined,
                { tooltipClientIds: contributors.clientIds },
                undefined,
                contributors.labels.map(l => l === 'Anonymous' ? null : l)
            );
        }

    }

    // Software Comparison Charts + Winners
    try {
    function cleanOSName(os) {
        return normalizeOSName(os);
    }

    function getAbsoluteWinners(data, type) {
        const groups = {};
        data.forEach(r => {
            let hwKey, score, version;
            if (type === 'os') {
                hwKey = `${normalizeCPU(r.cpu)} + ${normalizeGPU(r.gpu)}`;
                score = r.mainScore;
                version = cleanOSName(r.os);
            } else if (type === 'mesa') {
                const normalized = normalizeGPU(r.gpu);
                hwKey = classifyGPUFamily(normalized);
                if (!hwKey) return;
                score = r.gpuScore;
                const d = r.driver || '';
                const match = d.match(/Mesa\s+(\d+\.\d+)(?:\.(\d+))?/i);
                if (!match) return;
                if (match[2] === '99') {
                    const [maj, min] = match[1].split('.').map(Number);
                    version = `${maj}.${min + 1}`;
                } else {
                    version = match[1];
                }
            } else if (type === 'nvidia') {
                const normalized = normalizeGPU(r.gpu);
                hwKey = classifyGPUFamily(normalized);
                if (!hwKey) return;
                score = r.gpuScore;
                const d = r.driver || '';
                if (!(d.includes('NVRM') || d.includes('NVIDIA'))) return;
                const match = d.match(/(?:NVRM|NVIDIA).*?(\d+\.\d+)/i);
                if (!match) return;
                version = match[1];
            } else if (type === 'kernel') {
                const normalized = normalizeCPU(r.cpu);
                hwKey = classifyCPUFamily(normalized);
                if (!hwKey) return;
                score = r.cpuSingle;
                const k = r.kernel || '';
                const match = k.match(/^(\d+\.\d+)/);
                if (!match) return;
                version = `Kernel ${match[1]}`;
            }
            if (!hwKey || hwKey.includes('Unknown') || score === null || isNaN(score)) return;
            if (!groups[hwKey]) groups[hwKey] = {};
            if (!groups[hwKey][version]) groups[hwKey][version] = { total: 0, count: 0 };
            groups[hwKey][version].total += score;
            groups[hwKey][version].count += 1;
        });

        const versionStats = {};
        let totalCompared = 0;
        const K = 5;
        Object.entries(groups).forEach(([hw, versions]) => {
            const verList = Object.keys(versions);
            if (verList.length < 2) return;
            totalCompared++;
            // per-hardware pooled mean for shrinkage estimator
            const verEntries = Object.entries(versions);
            const hwTotalRuns = verEntries.reduce((s, [, d]) => s + d.count, 0);
            const hwPooledMean = hwTotalRuns > 0
                ? verEntries.reduce((s, [ver, d]) => s + (ver !== 'N/D' ? d.total : 0), 0) / hwTotalRuns
                : 0;
            let bestVersion = null;
            let bestAdjusted = -Infinity;
            verEntries.forEach(([ver, vdata]) => {
                if (!versionStats[ver]) versionStats[ver] = { wins: 0, total: 0, count: 0 };
                versionStats[ver].total += vdata.total;
                versionStats[ver].count += vdata.count;
                const rawMean = vdata.total / vdata.count;
                const n = vdata.count;
                const shrinkage = K / (K + n);
                const adjusted = rawMean * (1 - shrinkage) + hwPooledMean * shrinkage;
                if (adjusted > bestAdjusted) {
                    bestAdjusted = adjusted;
                    bestVersion = ver;
                }
            });
            if (bestVersion) versionStats[bestVersion].wins += 1;
        });

        const entries = Object.entries(versionStats)
            .map(([name, s]) => ({ name, wins: s.wins, avg: Math.round(s.total / s.count), runs: s.count }))
            .sort((a, b) => b.wins - a.wins || b.avg - a.avg);

        if (entries.length === 0) return null;
        return {
            winner: entries[0],
            second: entries[1] || null,
            third: entries[2] || null,
            totalCompared
        };
    }

    function renderWinnerCard(result, type) {
        const nameEl = document.getElementById(type + '-winner-name');
        const statEl = document.getElementById(type + '-winner-stat');
        const secondEl = document.getElementById(type + '-second');
        const thirdEl = document.getElementById(type + '-third');
        if (!nameEl || !statEl) return;
        if (result && result.winner) {
            nameEl.textContent = result.winner.name;
            let text = `${result.winner.wins}/${result.totalCompared} hw wins at ${result.winner.avg.toLocaleString()} avg`;
            statEl.textContent = text;
            if (secondEl) secondEl.textContent = result.second ? `#2 ${result.second.name}` : '#2 -';
            if (thirdEl) thirdEl.textContent = result.third ? `#3 ${result.third.name}` : '#3 -';
        } else {
            nameEl.textContent = 'Insufficient data';
            statEl.textContent = '';
            if (secondEl) secondEl.textContent = '#2 -';
            if (thirdEl) thirdEl.textContent = '#3 -';
        }
        applyStatValueTitles();
    }

    const osScatterData = getOSvsHardwareScatterData(benchmarkData);
    lastSoftwareData.os = osScatterData;
    if (document.getElementById('osHardwareScatterChart')) {
        const vso = chartVizState.os;
        if (vso.mode === 'delta') {
            if (modelSelection.os && modelSelection.os.length >= 2) {
                renderSoftwareDeltaChart('os');
            }
        } else if (vso.normalize) {
            renderHardwareComparisonBars('osHardwareScatterChart', computeNormalizedData(osScatterData));
        } else {
            renderHardwareComparisonBars('osHardwareScatterChart', osScatterData);
        }
    }
    renderWinnerCard(getAbsoluteWinners(benchmarkData, 'os'), 'os');

    const mesaData = getDriverScatterData(benchmarkData, 'mesa');
    const mesaDataIndiv = getDriverScatterData(benchmarkData, 'mesa', 40, 2, false);
    lastSoftwareData.mesa = mesaData;
    lastSoftwareData.mesaIndividual = mesaDataIndiv;
    if (document.getElementById('mesaDriverScatterChart')) {
        const vsm = chartVizState.mesa;
        const mdata = vsm.familyMode ? mesaData : mesaDataIndiv;
        if (vsm.mode === 'delta') {
            if (modelSelection.mesa) {
                renderSoftwareDeltaChart('mesa');
            }
        } else if (vsm.normalize) {
            renderHardwareComparisonBars('mesaDriverScatterChart', computeNormalizedData(mdata));
        } else {
            renderHardwareComparisonBars('mesaDriverScatterChart', mdata);
        }
    }
    renderWinnerCard(getAbsoluteWinners(benchmarkData, 'mesa'), 'mesa');

    const nvidiaData = getDriverScatterData(benchmarkData, 'nvidia');
    const nvidiaDataIndiv = getDriverScatterData(benchmarkData, 'nvidia', 40, 2, false);
    lastSoftwareData.nvidia = nvidiaData;
    lastSoftwareData.nvidiaIndividual = nvidiaDataIndiv;
    if (document.getElementById('nvidiaDriverScatterChart')) {
        const vsn = chartVizState.nvidia;
        const ndata = vsn.familyMode ? nvidiaData : nvidiaDataIndiv;
        if (vsn.mode === 'delta') {
            if (modelSelection.nvidia) {
                renderSoftwareDeltaChart('nvidia');
            }
        } else if (vsn.normalize) {
            renderHardwareComparisonBars('nvidiaDriverScatterChart', computeNormalizedData(ndata));
        } else {
            renderHardwareComparisonBars('nvidiaDriverScatterChart', ndata);
        }
    }
    renderWinnerCard(getAbsoluteWinners(benchmarkData, 'nvidia'), 'nvidia');

    const kernelData = getKernelScatterData(benchmarkData);
    const kernelDataIndiv = getKernelScatterData(benchmarkData, 40, 2, false);
    lastSoftwareData.kernel = kernelData;
    lastSoftwareData.kernelIndividual = kernelDataIndiv;
    if (document.getElementById('kernelScatterChart')) {
        const vsk = chartVizState.kernel;
        const kdata = vsk.familyMode ? kernelData : kernelDataIndiv;
        if (vsk.mode === 'delta') {
            if (modelSelection.kernel) {
                renderSoftwareDeltaChart('kernel');
            }
        } else if (vsk.normalize) {
            renderHardwareComparisonBars('kernelScatterChart', computeNormalizedData(kdata));
        } else {
            renderHardwareComparisonBars('kernelScatterChart', kdata);
        }
    }
    renderWinnerCard(getAbsoluteWinners(benchmarkData, 'kernel'), 'kernel');
    populateBaselineSelects();

    } catch(e) {
        console.error('Software comparison charts error:', e);
    }

    // System Tab charts
    renderSystemCharts();

    // Remove skeleton loaders after charts are rendered
    removeSkeletonLoading();

    // Initial tab state: show hardware once, after the first charts render.
    // Re-running switchTab on later re-renders (e.g. toggling "Normalize")
    // hides/shows the whole content and resets the page scroll.
    if (!tabsInitialized && window.switchTab) {
        window.switchTab('leaderboard');
        tabsInitialized = true;
    }

    PILL_STATE.rendered.performance = true;
    renderStats(PILL_STATE.active || 'performance');
}

// ── Efficiency Chart Computations ──

function computeCpuEfficiency(data) {
    const map = {};
    data.forEach(r => {
        if (r.cpuSingle === null || r.cpuMaxFreq === null || r.cpuMaxFreq <= 0) return;
        const hwKey = normalizeCPU(r.cpu);
        if (!hwKey || hwKey === 'Unknown CPU') return;
        const userKey = r.user || 'Anonymous';
        const key = hwKey + '|' + userKey;
        const ratio = r.cpuSingle / r.cpuMaxFreq;
        if (!map[key] || ratio > map[key].ratio) map[key] = { name: hwKey, ratio, score: r.cpuSingle, freq: r.cpuMaxFreq, user: userKey, cid: r.clientId || '—' };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

function computeGpuEfficiency(data) {
    const map = {};
    data.forEach(r => {
        if (r.gpuScore === null || r.gpuMaxFreq === null || r.gpuMaxFreq <= 0) return;
        const hwKey = normalizeGPU(r.gpu);
        if (!hwKey || hwKey === 'Unknown GPU') return;
        const userKey = r.user || 'Anonymous';
        const key = hwKey + '|' + userKey;
        const ratio = r.gpuScore / r.gpuMaxFreq;
        if (!map[key] || ratio > map[key].ratio) map[key] = { name: hwKey, ratio, score: r.gpuScore, freq: r.gpuMaxFreq, user: userKey, cid: r.clientId || '—' };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

// Max power readings are noisy across submissions (some tools report a fraction
// of the real draw). Use the highest plausible reading per hardware model so a
// single bad low value cannot inflate a model's performance-per-watt. Readings
// below 20 W on high-scoring parts are assumed to be scaled by 10.
function buildModelMaxPower(data, getHwKey, powerKey, scoreKey, bounds) {
    const map = {};
    data.forEach(r => {
        const power = r[powerKey];
        const score = r[scoreKey];
        if (power === null || power === undefined || !Number.isFinite(power)) return;
        if (power < bounds.min || power > bounds.max) return;
        const hwKey = getHwKey(r);
        if (!hwKey || hwKey === 'Unknown CPU' || hwKey === 'Unknown GPU') return;
        if (!map[hwKey]) map[hwKey] = { power: 0, bestScore: 0, samples: 0 };
        map[hwKey].samples++;
        if (power > map[hwKey].power) map[hwKey].power = power;
        if (score !== null && score > map[hwKey].bestScore) map[hwKey].bestScore = score;
    });
    Object.keys(map).forEach(hwKey => {
        const entry = map[hwKey];
        if (entry.samples < bounds.minSamples) { delete map[hwKey]; return; }
        if (entry.power < 20 && entry.bestScore > bounds.scaleThreshold) entry.power *= 10;
    });
    return map;
}

function computeCpuPowerEfficiency(data) {
    const powerByModel = buildModelMaxPower(data, r => normalizeCPU(r.cpu), 'cpuMaxPower', 'cpuMulti', { min: 3, max: 500, scaleThreshold: 5000, minSamples: 2 });
    const map = {};
    data.forEach(r => {
        if (r.cpuMulti === null) return;
        const hwKey = normalizeCPU(r.cpu);
        if (!hwKey || hwKey === 'Unknown CPU') return;
        const model = powerByModel[hwKey];
        if (!model || model.power <= 0) return;
        const ratio = r.cpuMulti / model.power;
        if (!map[hwKey] || ratio > map[hwKey].ratio) map[hwKey] = { name: hwKey, ratio, score: r.cpuMulti, power: model.power, user: r.user || 'Anonymous', cid: r.clientId || '—' };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

function computeGpuPowerEfficiency(data) {
    const powerByModel = buildModelMaxPower(data, r => normalizeGPU(r.gpu), 'gpuMaxPower', 'gpuScore', { min: 5, max: 600, scaleThreshold: 3000, minSamples: 2 });
    const map = {};
    data.forEach(r => {
        if (r.gpuScore === null) return;
        const hwKey = normalizeGPU(r.gpu);
        if (!hwKey || hwKey === 'Unknown GPU') return;
        const model = powerByModel[hwKey];
        if (!model || model.power <= 0) return;
        const ratio = r.gpuScore / model.power;
        if (!map[hwKey] || ratio > map[hwKey].ratio) map[hwKey] = { name: hwKey, ratio, score: r.gpuScore, power: model.power, user: r.user || 'Anonymous', cid: r.clientId || '—' };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

// Temperature deltas at or below this value are sensor noise / idle readings,
// not a real load delta, and would otherwise produce absurd Pts / ºC scores.
const MIN_THERMAL_DELTA = 10;

function computeCpuThermalEfficiency(data) {
    const map = {};
    data.forEach(r => {
        if (r.cpuMulti === null || r.cpuTempDelta === null || r.cpuTempDelta <= MIN_THERMAL_DELTA) return;
        const hwKey = normalizeCPU(r.cpu);
        if (!hwKey || hwKey === 'Unknown CPU') return;
        const userKey = r.user || 'Anonymous';
        const key = hwKey + '|' + userKey;
        const ratio = r.cpuMulti / r.cpuTempDelta;
        if (!map[key] || ratio > map[key].ratio) map[key] = { name: hwKey, ratio, score: r.cpuMulti, temp: r.cpuTempDelta, user: userKey };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

function computeThermalEfficiency(data) {
    const map = {};
    data.forEach(r => {
        if (r.gpuScore === null || r.gpuTempDelta === null || r.gpuTempDelta <= MIN_THERMAL_DELTA) return;
        const hwKey = normalizeGPU(r.gpu) || 'Unknown GPU';
        const userKey = r.user || 'Anonymous';
        const key = hwKey + '|' + userKey;
        const ratio = r.gpuScore / r.gpuTempDelta;
        if (!map[key] || ratio > map[key].ratio) map[key] = { name: hwKey, ratio, score: r.gpuScore, temp: r.gpuTempDelta, user: userKey };
    });
    return Object.values(map).sort((a, b) => b.ratio - a.ratio);
}

function renderEfficiencyCharts() {
    const deduped = dedupByBestScore(benchmarkData);
    const bm = getHardwareScopedData(deduped);
    const bmGpu = getHardwareScopedData(deduped, { excludeDesktopGpuForMobile: true });
    // Power efficiency uses the raw scoped runs so the per-model max power can
    // draw on every submission, not only the best-scoring run per user.
    const bmPower = getHardwareScopedData(benchmarkData);
    const bmPowerGpu = getHardwareScopedData(benchmarkData, { excludeDesktopGpuForMobile: true });

    // CPU Power Efficiency
    const cpuPowerEff = computeCpuPowerEfficiency(bmPower);
    if (document.getElementById('cpuPowerEfficiencyChart')) {
        const labels = cpuPowerEff.map(d => d.name);
        const values = cpuPowerEff.map(d => Math.trunc(d.ratio * 100) / 100);
        makeChartScrollable('cpuPowerEfficiencyChart', labels, values, 'Score / W',
            'rgba(245, 158, 11, 0.85)', '#f59e0b', 10, undefined,
            cpuPowerEff.map(d => d.user), null, true, null, null,
            cpuPowerEff.map(d => d.score), cpuPowerEff.map(d => d.user),
            cpuPowerEff.map(d => d.power), null,
            { centerLabels: cpuPowerEff.map(d => `${d.score.toLocaleString()} / ${d.power.toLocaleString()} W`) });
        const topEl = document.getElementById('cpuPowerEffTop');
        if (topEl) topEl.textContent = cpuPowerEff.length > 0
            ? `1º ${cpuPowerEff[0].name} — ${cpuPowerEff[0].user} — ${Math.trunc(cpuPowerEff[0].ratio * 100) / 100} (${cpuPowerEff[0].score.toLocaleString()} / ${cpuPowerEff[0].power.toLocaleString()} W)`
            : '—';
    }

    // GPU Power Efficiency
    const gpuPowerEff = computeGpuPowerEfficiency(bmPowerGpu);
    if (document.getElementById('gpuPowerEfficiencyChart')) {
        const labels = gpuPowerEff.map(d => d.name);
        const values = gpuPowerEff.map(d => Math.trunc(d.ratio * 100) / 100);
        makeChartScrollable('gpuPowerEfficiencyChart', labels, values, 'Score / W',
            'rgba(244, 63, 94, 0.85)', '#f43f5e', 10, undefined,
            gpuPowerEff.map(d => d.user), null, true, null, null,
            gpuPowerEff.map(d => d.score), gpuPowerEff.map(d => d.user),
            null, gpuPowerEff.map(d => d.power),
            { centerLabels: gpuPowerEff.map(d => `${d.score.toLocaleString()} / ${d.power.toLocaleString()} W`) });
        const topEl = document.getElementById('gpuPowerEffTop');
        if (topEl) topEl.textContent = gpuPowerEff.length > 0
            ? `1º ${gpuPowerEff[0].name} — ${gpuPowerEff[0].user} — ${Math.trunc(gpuPowerEff[0].ratio * 100) / 100} (${gpuPowerEff[0].score.toLocaleString()} / ${gpuPowerEff[0].power.toLocaleString()} W)`
            : '—';
    }

    // CPU Efficiency (clock)
    const cpuEff = computeCpuEfficiency(bm);
    if (document.getElementById('cpuEfficiencyChart')) {
        const labels = cpuEff.map(d => d.name);
        const values = cpuEff.map(d => Math.trunc(d.ratio * 100) / 100);
        makeChartScrollable('cpuEfficiencyChart', labels, values, 'Score / MHz',
            'rgba(99, 102, 241, 0.85)', '#818cf8', 10, undefined,
            cpuEff.map(d => d.user), null, true,
            cpuEff.map(d => d.freq), 'Freq', cpuEff.map(d => d.score), cpuEff.map(d => d.user));
        const topEl = document.getElementById('cpuEffTop');
        if (topEl) topEl.textContent = cpuEff.length > 0 ? '1º ' + cpuEff[0].name : '—';
    }

    // GPU Efficiency (clock)
    const gpuEff = computeGpuEfficiency(bmGpu);
    if (document.getElementById('gpuEfficiencyChart')) {
        const labels = gpuEff.map(d => d.name);
        const values = gpuEff.map(d => Math.trunc(d.ratio * 100) / 100);
        makeChartScrollable('gpuEfficiencyChart', labels, values, 'Score / MHz',
            'rgba(16, 185, 129, 0.85)', '#10b981', 10, undefined,
            gpuEff.map(d => d.user), gpuEff.map(d => d.freq), true,
            null, null, gpuEff.map(d => d.score), gpuEff.map(d => d.user));
        const topEl = document.getElementById('gpuEffTop');
        if (topEl) topEl.textContent = gpuEff.length > 0 ? '1º ' + gpuEff[0].name : '—';
    }

    // CPU Thermal Efficiency
    const cpuThermalEff = computeCpuThermalEfficiency(bm);
    if (document.getElementById('cpuThermalEfficiencyChart')) {
        const labels = cpuThermalEff.map(d => d.name);
        const values = cpuThermalEff.map(d => Math.trunc(d.ratio * 10) / 10);
        makeChartScrollable('cpuThermalEfficiencyChart', labels, values, 'Score / °C',
            'rgba(249, 115, 22, 0.8)', '#f97316', 10, undefined,
            cpuThermalEff.map(d => d.user), null, true, undefined, undefined, undefined, undefined, undefined, undefined,
            { barScore: cpuThermalEff.map(d => d.score), barTemp: cpuThermalEff.map(d => d.temp) });
        const topEl = document.getElementById('cpuThermalEffTop');
        if (topEl) topEl.textContent = cpuThermalEff.length > 0
            ? `1º ${cpuThermalEff[0].user || '—'} — ${cpuThermalEff[0].name} — ${Math.trunc(cpuThermalEff[0].ratio * 10) / 10} (${cpuThermalEff[0].score.toLocaleString()} / ${cpuThermalEff[0].temp}ºC)`
            : '—';
    }

    // GPU Thermal Efficiency
    const thermalEff = computeThermalEfficiency(bmGpu);
    if (document.getElementById('thermalEfficiencyChart')) {
        const labels = thermalEff.map(d => d.name);
        const values = thermalEff.map(d => Math.trunc(d.ratio * 10) / 10);
        makeChartScrollable('thermalEfficiencyChart', labels, values, 'Score / °C',
            'rgba(139, 92, 246, 0.8)', '#8b5cf6', 10, undefined,
            thermalEff.map(d => d.user), null, true, undefined, undefined, undefined, undefined, undefined, undefined,
            { barScore: thermalEff.map(d => d.score), barTemp: thermalEff.map(d => d.temp) });
        const topEl = document.getElementById('thermalEffTop');
        if (topEl) topEl.textContent = thermalEff.length > 0
            ? `1º ${thermalEff[0].user || '—'} — ${thermalEff[0].name} — ${Math.trunc(thermalEff[0].ratio * 10) / 10} (${thermalEff[0].score.toLocaleString()} / ${thermalEff[0].temp}ºC)`
            : '—';
    }
}

function dedupByBestScore(entries) {
    const map = {};
    entries.forEach(r => {
        const key = (r.user || 'Anonymous') + '|' + normalizeCPU(r.cpu) + '|' + normalizeGPU(r.gpu);
        const score = r.mainScore || 0;
        if (!map[key] || score > map[key].score) map[key] = { run: r, score };
    });
    return Object.values(map).map(v => v.run);
}

const CHART_PAGE_MAP = { osHardwareScatterChart: 'os', mesaDriverScatterChart: 'mesa', nvidiaDriverScatterChart: 'nvidia', kernelScatterChart: 'kernel' };
let chartPageState = { os: 0, mesa: 0, nvidia: 0, kernel: 0 };

// Grouped Horizontal Bars for Hardware Comparison
function renderHardwareComparisonBars(canvasId, scatterData) {
    if (!scatterData || !scatterData.points || scatterData.points.length === 0) return;
    if (chartInstances[canvasId]) chartInstances[canvasId].destroy();

    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const isNormalized = scatterData.__normalized === true;
    const PER_PAGE = canvasId === 'osHardwareScatterChart' || canvasId === 'nvidiaDriverScatterChart' || canvasId === 'mesaDriverScatterChart' || canvasId === 'kernelScatterChart' ? 4 : 5;
    const key = CHART_PAGE_MAP[canvasId];
    const totalHw = scatterData.hwLabels.length;
    const page = Math.min(chartPageState[key] || 0, Math.max(0, Math.ceil(totalHw / PER_PAGE) - 1));
    chartPageState[key] = page;
    const labels = scatterData.hwLabels.slice(page * PER_PAGE, (page + 1) * PER_PAGE);

    const verSet = new Set(scatterData.points.map(p => p.label || p.os || ''));
    const palettes = [
        'rgba(99, 102, 241, 0.85)', 'rgba(16, 185, 129, 0.85)',
        'rgba(245, 158, 11, 0.85)', 'rgba(14, 165, 233, 0.85)',
        'rgba(244, 63, 94, 0.85)', 'rgba(139, 92, 246, 0.85)',
        'rgba(6, 182, 212, 0.85)', 'rgba(236, 72, 153, 0.85)'
    ];
    const borders = [
        '#818cf8', '#34d399', '#fbbf24', '#38bdf8',
        '#fb7185', '#a78bfa', '#22d3ee', '#f472b6'
    ];

    const maxVersions = canvasId === 'nvidiaDriverScatterChart' ? 4 : 8;
    let versions = [...verSet];
    if (canvasId === 'nvidiaDriverScatterChart' || canvasId === 'osHardwareScatterChart' || canvasId === 'kernelScatterChart' || canvasId === 'mesaDriverScatterChart') {
        const isVerSort = canvasId === 'nvidiaDriverScatterChart' || canvasId === 'kernelScatterChart' || canvasId === 'mesaDriverScatterChart';
        versions = versions.map(v => {
            const coverage = labels.filter(hw =>
                scatterData.points.some(p => p.hardwareLabel === hw && (p.label || p.os || '') === v)
            ).length;
            return { v, coverage };
        })
            .filter(x => x.coverage > 0)
            .sort(isVerSort
                ? (a, b) => b.v.localeCompare(a.v, undefined, { numeric: true }) || (b.coverage - a.coverage)
                : (a, b) => b.coverage - a.coverage || (b.v.localeCompare(a.v, undefined, { numeric: true }))
            )
            .slice(0, maxVersions)
            .map(x => x.v);
    }
    const datasets = versions.map((ver, idx) => {
        const data = labels.map(hw => {
            const pts = scatterData.points.filter(p => p.hardwareLabel === hw && (p.label || p.os || '') === ver);
            if (pts.length === 0) return 0;
            return Math.round(pts.reduce((s, p) => s + p.y * (p.count || 1), 0) / pts.reduce((s, p) => s + (p.count || 1), 0));
        });
        const sampleCounts = labels.map(hw => {
            const pts = scatterData.points.filter(p => p.hardwareLabel === hw && (p.label || p.os || '') === ver);
            return pts.reduce((s, p) => s + (p.count || 1), 0);
        });
        return {
            label: ver,
            data: data,
            sampleCounts: sampleCounts,
            backgroundColor: palettes[idx % palettes.length],
            borderColor: borders[idx % borders.length],
            borderWidth: 1.5,
            borderRadius: 4,
            barPercentage: 0.7,
            categoryPercentage: 0.8
        };
    });

    const barLabelsPlugin = {
        id: 'barLabels',
        afterDatasetsDraw(chart) {
            const ctx = chart.ctx;
            ctx.save();
            ctx.font = 'bold 10px Inter, sans-serif';
            ctx.textBaseline = 'middle';
            ctx.textAlign = 'left';
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                const meta = chart.getDatasetMeta(datasetIndex);
                if (meta.hidden) return;
                meta.data.forEach((element, index) => {
                    const val = dataset.data[index];
                    if (!val || val === 0) return;
                    const width = Math.abs(element.x - element.base);
                    const count = dataset.sampleCounts ? dataset.sampleCounts[index] : 0;
                    const hasCount = count > 0;
                    const isHigh = hasCount && count >= 10;
                    const arrow = isHigh ? '\u2191' : (hasCount ? '\u2193' : '');
                    const prefix = arrow ? `${dataset.label} ` : `${dataset.label}`;
                    const full = arrow ? `${prefix}${arrow}` : prefix;
                    const leftX = width >= 70
                        ? element.base + width / 2 - ctx.measureText(full).width / 2
                        : element.x + 6;
                    ctx.fillStyle = 'rgba(255,255,255,0.85)';
                    ctx.fillText(prefix, leftX, element.y);
                    if (arrow) {
                        ctx.fillStyle = isHigh ? '#22c55e' : '#ef4444';
                        ctx.fillText(arrow, leftX + ctx.measureText(prefix).width, element.y);
                    }
                    if (isNormalized) {
                        const pct = `${val}%`;
                        ctx.font = '9px Inter, sans-serif';
                        const pctW = ctx.measureText(pct).width;
                        const pctX = width >= 60 ? element.x - pctW - 4 : element.x + 6;
                        const maxAtIdx = Math.max(...chart.data.datasets.map(ds => ds.data[index] || 0));
                        ctx.fillStyle = val === maxAtIdx ? '#fbbf24' : 'rgba(255,255,255,0.85)';
                        ctx.fillText(pct, pctX, element.y);
                        ctx.font = 'bold 10px Inter, sans-serif';
                    }
                });
            });
            ctx.restore();
        }
    };

    chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { display: !isNormalized, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 } } },
                y: { grid: { display: false }, ticks: { color: '#f3f4f6', font: { family: "'Outfit', sans-serif", size: 10, weight: 500 },
                    callback: function(v) { const lbl = this.getLabelForValue(v); return lbl.length > 25 ? lbl.substring(0, 25) + '...' : lbl; }
                }}
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            const samples = context.dataset.sampleCounts ? context.dataset.sampleCounts[context.dataIndex] : 0;
                            const lines = [`${context.dataset.label}: ${context.parsed.x.toLocaleString()}`, `Samples: ${samples || 0}`];
                            if (samples > 0 && samples < 10) lines.push('⚠ low confidence');
                            const family = context.chart.data.labels[context.dataIndex];
                            const version = context.dataset.label;
                            const map = context.chart.__familyModelMap;
                            const models = map && map[family] && map[family][version];
                            if (models && models.length > 0) {
                                const totalModels = models.length;
                                if (totalModels === 1) {
                                    lines.push(`${models[0].model}: ${models[0].samples} samples`);
                                } else {
                                    lines.push(`Models (${totalModels}):`);
                                    models.forEach(m => {
                                        lines.push(`  ${m.model} (${m.samples})`);
                                    });
                                }
                            }
                            return lines;
                        }
                    }
                }
            }
        },
        plugins: [barLabelsPlugin]
    });

            chartInstances[canvasId].__scatterData = scatterData;
    chartInstances[canvasId].__familyModelMap = scatterData.familyModelMap || {};

    // Pagination controls
    const chartArea = canvas.parentElement;
    const headerEl = chartArea.closest('.chart-container-wrapper')?.querySelector('.chart-header');
    let pagEl = document.getElementById(`pag-${canvasId}`);
    if (!pagEl && headerEl) {
        pagEl = document.createElement('div');
        pagEl.id = `pag-${canvasId}`;
        pagEl.className = 'chart-pagination';
        pagEl.addEventListener('click', function(e) {
            const btn = e.target.closest('.pag-btn');
            if (!btn || btn.classList.contains('pag-disabled')) return;
            const k = CHART_PAGE_MAP[canvasId];
            chartPageState[k] += (btn.dataset.dir === 'prev' ? -1 : 1);
            const sd = chartInstances[canvasId] && chartInstances[canvasId].__scatterData;
            if (sd) renderHardwareComparisonBars(canvasId, sd);
        });
        chartArea.appendChild(pagEl);
    }
    const totalPages = Math.ceil(totalHw / PER_PAGE);
    if (totalPages <= 1) { pagEl.style.display = 'none'; return; }
    pagEl.style.display = 'flex';
    pagEl.innerHTML = `
        <button class="pag-btn ${page <= 0 ? 'pag-disabled' : ''}" data-dir="prev">‹</button>
        <span class="pag-info">${page + 1}/${totalPages}</span>
        <button class="pag-btn ${page >= totalPages - 1 ? 'pag-disabled' : ''}" data-dir="next">›</button>
    `;
}

// OS vs Hardware Scatter Data Aggregation
function getOSvsHardwareScatterData(data, maxHardware = 40, minSamples = 3) {
    const groups = {};
    data.forEach(r => {
        const cpuKey = normalizeCPU(r.cpu);
        const gpuKey = normalizeGPU(r.gpu);
        if (!cpuKey || cpuKey.trim() === '' || cpuKey === 'Unknown CPU' || cpuKey === 'N/D') return;
        if (!gpuKey || gpuKey.trim() === '' || gpuKey === 'Unknown GPU' || gpuKey === 'N/D') return;
        const key = `${cpuKey} + ${gpuKey}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(r);
    });

    const sorted = Object.entries(groups)
        .filter(([, runs]) => {
            if (runs.length < minSamples) return false;
            const osSet = new Set(runs.map(r => normalizeOSName(r.os)));
            return osSet.size >= 2;
        })
        .sort((a, b) => {
            const avgA = a[1].reduce((s, r) => s + (cleanNumber(r.mainScore) || 0), 0) / (a[1].length || 1);
            const avgB = b[1].reduce((s, r) => s + (cleanNumber(r.mainScore) || 0), 0) / (b[1].length || 1);
            return avgB - avgA;
        })
        .slice(0, maxHardware);

    const points = [];
    sorted.forEach(([hwLabel, runs], hwIndex) => {
        const osGroups = {};
        runs.forEach(r => {
            const score = cleanNumber(r.mainScore);
            if (score === null) return;
            const osKey = normalizeOSName(r.os);
            if (!osGroups[osKey]) osGroups[osKey] = [];
            osGroups[osKey].push({ score, run: r });
        });
        Object.entries(osGroups).forEach(([osName, entries]) => {
            const avgScore = Math.round(entries.reduce((s, e) => s + e.score, 0) / entries.length);
            const bestRun = entries.reduce((best, e) => e.score > best.score ? e : best, entries[0]).run;
            points.push({
                x: hwIndex,
                y: avgScore,
                label: osName,
                os: osName,
                user: bestRun.user,
                clientId: bestRun.clientId,
                kernel: bestRun.kernel,
                driver: bestRun.driver,
                hardwareLabel: hwLabel,
                count: entries.length
            });
        });
    });

    const hwLabels = sorted.map(([label]) => label);
    return { points, hwLabels };
}

// Kernel vs CPU Score Scatter Data — CPU family × CPU Single Score per kernel version
function getKernelScatterData(data, maxHardware = 40, minSamples = 2, useFamily = true) {
    // Step 1: group by (family, cpuModel) to track per-model data
    const familyModelGroups = {};
    data.forEach(r => {
        const k = r.kernel || '';
        const match = k.match(/^(\d+\.\d+)/);
        if (!match) return;
        const version = match[1];
        const normalized = normalizeCPU(r.cpu);
        if (!normalized || normalized.trim() === '' || normalized === 'Unknown CPU' || normalized === 'N/D') return;
        const family = useFamily ? classifyCPUFamily(normalized) : normalized;
        if (!family) return;
        if (!familyModelGroups[family]) familyModelGroups[family] = {};
        if (!familyModelGroups[family][normalized]) familyModelGroups[family][normalized] = [];
        familyModelGroups[family][normalized].push({ ...r, _kernelVer: version });
    });

    // Step 2: filter families with enough data, sort by avg score desc
    const familyRuns = Object.entries(familyModelGroups)
        .map(([family, models]) => {
            const allRuns = Object.values(models).flat();
            return { family, models, allRuns };
        })
        .filter(({ allRuns }) => {
            if (allRuns.length < minSamples) return false;
            const verSet = new Set(allRuns.map(r => r._kernelVer));
            return verSet.size >= 2;
        })
        .sort((a, b) => {
            const avgA = a.allRuns.reduce((s, r) => s + (cleanNumber(r.cpuSingle) || 0), 0) / (a.allRuns.length || 1);
            const avgB = b.allRuns.reduce((s, r) => s + (cleanNumber(r.cpuSingle) || 0), 0) / (b.allRuns.length || 1);
            return avgB - avgA;
        })
        .slice(0, maxHardware);

    // Step 3: compute mean-of-means per family+version and build familyModelMap
    const points = [];
    const familyModelMap = {};
    familyRuns.forEach(({ family, models }, hwIndex) => {
        const verModelGroups = {};
        Object.entries(models).forEach(([model, runs]) => {
            runs.forEach(r => {
                const score = cleanNumber(r.cpuSingle);
                if (score === null) return;
                if (!verModelGroups[r._kernelVer]) verModelGroups[r._kernelVer] = {};
                if (!verModelGroups[r._kernelVer][model]) verModelGroups[r._kernelVer][model] = [];
                verModelGroups[r._kernelVer][model].push(score);
            });
        });

        const modelBreakdown = {};
        Object.entries(verModelGroups).forEach(([ver, modelScores]) => {
            modelBreakdown[ver] = Object.entries(modelScores)
                .map(([model, scores]) => ({ model, samples: scores.length }))
                .sort((a, b) => b.samples - a.samples);
        });

        Object.entries(verModelGroups).forEach(([ver, modelScores]) => {
            const modelAvgs = Object.values(modelScores).map(scores =>
                median(scores)
            );
            const familyAvg = Math.round(modelAvgs.reduce((s, v) => s + v, 0) / modelAvgs.length);
            const bestEntry = Object.values(modelScores).flat();
            points.push({
                x: hwIndex,
                y: familyAvg,
                label: `Kernel ${ver}`,
                hardwareLabel: family,
                count: bestEntry.length,
                modelCount: modelAvgs.length
            });
        });

        familyModelMap[family] = modelBreakdown;
    });

    const hwLabels = familyRuns.map(({ family }) => family);
    return { points, hwLabels, familyModelMap };
}

// Driver vs Hardware Scatter Data — GPU family × GPU Score per driver version
function getDriverScatterData(data, driverType, maxHardware = 40, minSamples = 2, useFamily = true) {
    // Step 1: group by (family, gpuModel) to track per-model data
    const familyModelGroups = {};
    data.forEach(r => {
        let version = null;
        if (driverType === 'mesa') {
            const d = r.driver || '';
            const match = d.match(/Mesa\s+(\d+\.\d+)(?:\.(\d+))?/i);
            if (match) {
                if (match[2] === '99') {
                    const [maj, min] = match[1].split('.').map(Number);
                    version = `${maj}.${min + 1}`;
                } else {
                    version = match[1];
                }
            }
        } else if (driverType === 'nvidia') {
            const d = r.driver || '';
            if (d.includes('NVRM') || d.includes('NVIDIA')) {
                const match = d.match(/(?:NVRM|NVIDIA).*?(\d+\.\d+)/i);
                if (match) version = match[1];
            }
        }
        if (!version) return;
        const normalized = normalizeGPU(r.gpu);
        if (!normalized || normalized.trim() === '' || normalized === 'Unknown GPU' || normalized === 'N/D') return;
        const family = useFamily ? classifyGPUFamily(normalized) : normalized;
        if (!family) return;
        if (!familyModelGroups[family]) familyModelGroups[family] = {};
        if (!familyModelGroups[family][normalized]) familyModelGroups[family][normalized] = [];
        familyModelGroups[family][normalized].push({ ...r, _driverVer: version });
    });

    // Step 2: filter families with enough data, sort by avg score desc
    const familyRuns = Object.entries(familyModelGroups)
        .map(([family, models]) => {
            const allRuns = Object.values(models).flat();
            return { family, models, allRuns };
        })
        .filter(({ allRuns }) => {
            if (allRuns.length < minSamples) return false;
            const verSet = new Set(allRuns.map(r => r._driverVer));
            return verSet.size >= 2;
        })
        .sort((a, b) => {
            const avgA = a.allRuns.reduce((s, r) => s + (cleanNumber(r.gpuScore) || 0), 0) / (a.allRuns.length || 1);
            const avgB = b.allRuns.reduce((s, r) => s + (cleanNumber(r.gpuScore) || 0), 0) / (b.allRuns.length || 1);
            return avgB - avgA;
        })
        .slice(0, maxHardware);

    // Step 3: compute mean-of-means per family+version and build familyModelMap
    const points = [];
    const familyModelMap = {};
    familyRuns.forEach(({ family, models }, hwIndex) => {
        const verModelGroups = {};
        Object.entries(models).forEach(([model, runs]) => {
            runs.forEach(r => {
                const score = cleanNumber(r.gpuScore);
                if (score === null) return;
                if (!verModelGroups[r._driverVer]) verModelGroups[r._driverVer] = {};
                if (!verModelGroups[r._driverVer][model]) verModelGroups[r._driverVer][model] = [];
                verModelGroups[r._driverVer][model].push(score);
            });
        });

        // Build model samples breakdown for tooltip
        const modelBreakdown = {};
        Object.entries(verModelGroups).forEach(([ver, modelScores]) => {
            modelBreakdown[ver] = Object.entries(modelScores)
                .map(([model, scores]) => ({ model, samples: scores.length }))
                .sort((a, b) => b.samples - a.samples);
        });

        Object.entries(verModelGroups).forEach(([ver, modelScores]) => {
            const modelAvgs = Object.values(modelScores).map(scores =>
                median(scores)
            );
            const familyAvg = Math.round(modelAvgs.reduce((s, v) => s + v, 0) / modelAvgs.length);
            const bestEntry = Object.values(modelScores).flat();
            const bestScore = Math.max(...bestEntry);
            points.push({
                x: hwIndex,
                y: familyAvg,
                label: ver,
                hardwareLabel: family,
                count: bestEntry.length,
                modelCount: modelAvgs.length
            });
        });

        // Store model breakdown for tooltip
        familyModelMap[family] = modelBreakdown;
    });

    const hwLabels = familyRuns.map(({ family }) => family);
    return { points, hwLabels, familyModelMap };
}

// Generic scatter renderer for driver comparisons
function renderDriverScatterChart(canvasId, data, title, yLabel = 'GPU Score') {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const groups = {};
    data.points.forEach(p => {
        if (!groups[p.label]) groups[p.label] = [];
        groups[p.label].push(p);
    });

    const labels = Object.keys(groups).sort();
    const colorMap = generateDistinctColors(labels);

    const datasets = Object.entries(groups).map(([label, pts]) => {
        const color = colorMap[label];
        return {
            label: label,
            data: pts.map(p => ({ x: p.x, y: p.y })),
            backgroundColor: color.bg,
            borderColor: color.border,
            borderWidth: 1.5,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointHitRadius: 10,
            _points: pts
        };
    });

    chartInstances[canvasId] = new Chart(ctx, {
        type: 'scatter',
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 10 },
                        padding: 10,
                        boxWidth: 10,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        title: function(items) {
                            const p = items[0];
                            const pts = p.dataset._points;
                            if (pts && pts[p.dataIndex]) return pts[p.dataIndex].hardwareLabel;
                            return '';
                        },
                        label: function(context) {
                            const pts = context.dataset._points;
                            if (!pts || !pts[context.dataIndex]) return '';
                            const p = pts[context.dataIndex];
                            const lines = [
                                `${title}: ${p.label}`,
                                `Avg Score: ${p.y.toLocaleString()}`,
                                `Samples: ${p.count || 1}`
                            ];
                            if (p.clientId && p.clientId !== 'N/D') {
                                lines.push(`Client: ${getDisplayName(p)}`);
                            }
                            return lines;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    offset: true,
                    min: -0.5,
                    max: data.hwLabels.length - 0.5,
                    grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                    ticks: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 10 },
                        stepSize: 1,
                        callback: function(value) {
                            const idx = Math.round(value);
                            if (idx >= 0 && idx < data.hwLabels.length) {
                                const label = data.hwLabels[idx];
                                return label.length > 22 ? label.substring(0, 22) + '...' : label;
                            }
                            return '';
                        }
                    },
                    title: {
                        display: true,
                        text: 'Hardware',
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 12 }
                    }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)', tickBorderDash: [3, 3] },
                    ticks: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 10 },
                        callback: function(value) { return value.toLocaleString(); }
                    },
                    title: {
                        display: true,
                        text: yLabel,
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", size: 12 }
                    }
                }
            }
        }
    });
}

// Horizontal Bar Chart Renderer
function renderHorizontalBarChart(canvasId, labels, data, datasetLabel, barColor, borderColor, xMax, xMin, clientIds, cpus, gpus, freqs, freqLabel, gpuFreqs, power, gpuPower, percentages, normalize, showDataLabels, centerScore, barClientIds, datasetProps, clickRows, clickUsers) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    if (normalize && data && data.length > 0) {
        const maxVal = Math.max(...data);
        if (maxVal > 0) {
            data = data.map(v => (v / maxVal) * 100);
            percentages = data;
        }
        xMin = undefined;
        xMax = undefined;
    }
    
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    // Chart configurations
    chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [Object.assign({
                label: datasetLabel,
                data: data,
                backgroundColor: barColor,
                borderColor: borderColor,
                borderWidth: 1.5,
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: 0.85,
                clientIds: clientIds,
                barClientIds: barClientIds,
                cpus: cpus,
                gpus: gpus,
                freqs: freqs,
                freqLabel: freqLabel,
                gpuFreqs: gpuFreqs,
                power: power,
                gpuPower: gpuPower,
                percentages: percentages,
                normalize: normalize,
                showDataLabels: showDataLabels,
                centerScore: centerScore,
                rankOneLocalIdx: showDataLabels ? 0 : -1,
                rankOneIcon: showDataLabels ? '🏆' : '',
                startIndex: 0
            }, datasetProps)]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { 
                padding: showDataLabels 
                    ? { 
                        right: (barClientIds || clientIds) && (barClientIds || clientIds).some(cid => cid) 
                            ? 80
                            : 10
                      } 
                    : { right: 4 } 
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        label: function(context) {
                            const val = context.parsed.x;
                            const lines = context.dataset.normalize
                                ? [`${val.toFixed(1)}%`]
                                : [`${context.dataset.label}: ${val.toLocaleString()}`];
                            const label = context.chart.data.labels[context.dataIndex];
                            if (context.dataset.showDataLabels && label) {
                                lines.unshift(label);
                            }
                            const freq = context.dataset.freqs && context.dataset.freqs[context.dataIndex];
                            if (freq) {
                                const fl = context.dataset.freqLabel || 'CPU Max Freq';
                                lines.push(`${fl}: ${freq.toLocaleString()} MHz`);
                            }
                            const gpuFreq = context.dataset.gpuFreqs && context.dataset.gpuFreqs[context.dataIndex];
                            if (gpuFreq) {
                                lines.push(`GPU Max Freq: ${gpuFreq.toLocaleString()} MHz`);
                            }
                            const cpuPower = context.dataset.power && context.dataset.power[context.dataIndex];
                            if (cpuPower) {
                                lines.push(`CPU Max Power: ${cpuPower.toLocaleString()} W`);
                            }
                            const gpuPowerVal = context.dataset.gpuPower && context.dataset.gpuPower[context.dataIndex];
                            if (gpuPowerVal) {
                                lines.push(`GPU Max Power: ${gpuPowerVal.toLocaleString()} W`);
                            }
                            if (context.dataset.cpus && context.dataset.cpus[context.dataIndex]) {
                                lines.push(`CPU: ${context.dataset.cpus[context.dataIndex]}`);
                            }
                            if (context.dataset.gpus && context.dataset.gpus[context.dataIndex]) {
                                lines.push(`GPU: ${context.dataset.gpus[context.dataIndex]}`);
                            }
                            const cid = context.dataset.barClientIds && context.dataset.barClientIds[context.dataIndex]
                                ? context.dataset.barClientIds[context.dataIndex]
                                : context.dataset.clientIds && context.dataset.clientIds[context.dataIndex];
                            if (cid) {
                                lines.push(`Client: ${cid}`);
                            } else {
                                const tcid = context.dataset.tooltipClientIds && context.dataset.tooltipClientIds[context.dataIndex];
                                if (tcid) {
                                    const label = context.chart.data.labels[context.dataIndex];
                                    const isAnon = label === 'Anonymous';
                                    lines.push(`Client: ${isAnon ? (tcid + '').substring(0, 8) : tcid}`);
                                }
                            }
                            return lines;
                        }
                    }
                }
            },
            // Chart-bar drilldown: clickUsers (username bars) takes precedence over clickRows
            // (hardware bars). Only charts built with one of them are interactive.
            onClick: (event, elements, chart) => {
                if (!elements || !elements.length) return;
                const startIndex = chart.data.datasets[0].startIndex || 0;
                const idx = startIndex + elements[0].index;
                if (clickUsers && clickUsers[idx]) { openLeaderboardForUser(clickUsers[idx]); return; }
                if (clickRows && clickRows[idx]) openLeaderboardForHardware(clickRows[idx]);
            },
            onHover: (event, elements, chart) => {
                const target = event && event.native ? event.native.target : null;
                if (!target) return;
                let clickable = false;
                if (elements && elements.length) {
                    const startIndex = (chart && chart.data && chart.data.datasets[0].startIndex) || 0;
                    const idx = startIndex + elements[0].index;
                    clickable = !!((clickUsers && clickUsers[idx]) || (clickRows && clickRows[idx]));
                }
                target.style.cursor = clickable ? 'pointer' : 'default';
            },
            scales: {
                x: {
                    max: xMax,
                    min: xMin !== undefined ? xMin : 0,
                    display: true,
                    grid: {
                        display: !percentages && !showDataLabels,
                        drawBorder: !percentages && !showDataLabels,
                        color: 'rgba(255, 255, 255, 0.05)',
                        tickBorderDash: [3, 3]
                    },
                    ticks: {
                        display: !percentages && !showDataLabels,
                        color: '#9ca3af',
                        font: {
                            family: "'Inter', sans-serif",
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        display: false // Hide Y axis grid lines
                    },
                    ticks: {
                        color: '#f3f4f6',
                        font: {
                            family: "'Outfit', sans-serif",
                            size: 11,
                            weight: 500
                        },
                        // Truncate long hardware names; support multi-line via \n
                        callback: function(value) {
                            const label = this.getLabelForValue(value);
                            if (label.includes('\n')) {
                                const lines = label.split('\n');
                                return lines.map(l => l.length > 30 ? l.substring(0, 30) + '...' : l);
                            }
                            return label.length > 30 ? label.substring(0, 30) + '...' : label;
                        }
                    }
                }
            }
        },
        plugins: [{
            id: 'barLabels',
            afterDatasetsDraw(chart) {
                const meta = chart.getDatasetMeta(0);
                if (!meta || !meta.data) return;
                const c = chart.ctx;
                c.save();
                const vals = chart.data.datasets[0].data;
                const percentages = chart.data.datasets[0].percentages || chart._pctLabels;

                if (percentages) {
                    c.textAlign = 'right';
                    c.textBaseline = 'middle';
                    const maxPct = Math.max(...percentages);
                    const icon = chart.data.datasets[0].rankOneIcon || '';
                    const startIndex = chart.data.datasets[0].startIndex || 0;
                    const xScale = chart.scales.x;
                    const baseX = xScale.getPixelForValue(xScale.min || 0);
                    
                    meta.data.forEach((bar, i) => {
                        if (bar.x < 1 || bar.height < 1) return;
                        const pct = percentages[i];
                        const isMax = pct === maxPct;
                        c.font = isMax ? 'bold 14px Inter, sans-serif' : '600 12px Inter, sans-serif';
                        c.fillStyle = '#ffffff';
                        
                        const absoluteRank = startIndex + i + 1;
                        let displayIcon = '';
                        if (icon === '🏆') {
                            if (absoluteRank === 1) displayIcon = '🏆';
                            else if (absoluteRank === 2) displayIcon = '🥈';
                            else if (absoluteRank === 3) displayIcon = '🥉';
                        } else if (absoluteRank === 1) {
                            displayIcon = icon;
                        }
                        
                        const label = `${pct.toFixed(1)}%`;
                        const scoreText = displayIcon ? displayIcon + '  ' + label : label;
                        const scoreWidth = c.measureText(scoreText).width;
                        const barW = bar.x - baseX;
                        const drawScoreInside = barW >= (scoreWidth + 12);
                        
                        if (drawScoreInside) {
                            c.textAlign = 'right';
                            c.fillText(scoreText, bar.x - 6, bar.y);
                        } else {
                            c.textAlign = 'left';
                            c.fillText(scoreText, bar.x + 6, bar.y);
                        }
                    });
                } else if (chart.data.datasets[0].showDataLabels) {
                    c.textBaseline = 'middle';
                    c.fillStyle = '#ffffff';
                    const labelUnit = chart.data.datasets[0].dataLabelUnit || '';
                    const gpuFreqs = chart.data.datasets[0].gpuFreqs;
                    const xScale = chart.scales.x;
                    const baseX = xScale.getPixelForValue(xScale.min || 0);
                    const barScores = chart.data.datasets[0].barScore;
                    const barTemps = chart.data.datasets[0].barTemp;
                    const hasScoreTemp = barScores && barTemps;
                    meta.data.forEach((bar, i) => {
                        if (bar.x < 1 || bar.height < 1) return;
                        
                        const label = `${vals[i].toLocaleString()}${labelUnit}`;
                        const icon = chart.data.datasets[0].rankOneIcon || '';
                        const startIndex = chart.data.datasets[0].startIndex || 0;
                        const absoluteRank = startIndex + i + 1;
                        
                        let displayIcon = '';
                        if (icon === '🏆') {
                            if (absoluteRank === 1) displayIcon = '🏆';
                            else if (absoluteRank === 2) displayIcon = '🥈';
                            else if (absoluteRank === 3) displayIcon = '🥉';
                        } else if (absoluteRank === 1) {
                            displayIcon = icon;
                        }
                        
                        const scoreText = displayIcon ? displayIcon + '  ' + label : label;
                        c.font = '12px Inter, sans-serif';
                        const scoreWidth = c.measureText(scoreText).width;
                        const barW = bar.x - baseX;
                        
                        const drawScoreInside = barW >= (scoreWidth + 16);
                        let nextX = bar.x + 6;
                        const customCenter = chart.data.datasets[0].centerLabels && chart.data.datasets[0].centerLabels[i];
                        
                        if (hasScoreTemp || customCenter != null) {
                            // Draw ratio/scoreText
                            c.font = 'bold 12px Inter, sans-serif';
                            if (drawScoreInside) {
                                c.textAlign = 'right';
                                c.fillStyle = '#ffffff';
                                c.fillText(scoreText, bar.x - 8, bar.y);
                            } else {
                                c.textAlign = 'left';
                                c.fillStyle = '#ffffff';
                                c.fillText(scoreText, nextX, bar.y);
                                nextX += scoreWidth + 8;
                            }
                            
                            // Draw centered score / power (or score / temp)
                            const centerX = (baseX + bar.x) / 2;
                            const stText = customCenter != null
                                ? customCenter
                                : `${barScores[i].toLocaleString()} / ${barTemps[i].toLocaleString()}ºC`;
                            c.font = '10px Inter, sans-serif';
                            const stWidth = c.measureText(stText).width;
                            
                            // Determine if stText can be drawn inside the bar without overlapping scoreText (which sits at bar.x - 8)
                            const rightEdgeOfSt = centerX + stWidth / 2;
                            const leftEdgeOfScore = bar.x - 8 - scoreWidth;
                            const canDrawStInside = drawScoreInside && (rightEdgeOfSt + 8 < leftEdgeOfScore);
                            
                            if (canDrawStInside) {
                                c.textAlign = 'center';
                                c.fillStyle = '#ffffff';
                                c.fillText(stText, centerX, bar.y);
                            } else {
                                c.textAlign = 'left';
                                c.fillStyle = '#ffffff';
                                c.fillText(stText, nextX, bar.y);
                                nextX += stWidth + 8;
                            }
                        } else {
                            if (drawScoreInside) {
                                c.font = '12px Inter, sans-serif';
                                c.textAlign = 'right';
                                c.fillStyle = '#ffffff';
                                c.fillText(scoreText, bar.x - 8, bar.y);
                            } else {
                                c.font = '12px Inter, sans-serif';
                                c.textAlign = 'left';
                                c.fillStyle = '#ffffff';
                                c.fillText(scoreText, nextX, bar.y);
                                nextX += scoreWidth + 8;
                            }
                            
                            const gpuFreq = gpuFreqs && gpuFreqs[i];
                            const cpuFreq = chart.data.datasets[0].freqs && chart.data.datasets[0].freqs[i];
                            const centerScore = chart.data.datasets[0].centerScore && chart.data.datasets[0].centerScore[i];
                            const cpuPower = chart.data.datasets[0].power && chart.data.datasets[0].power[i];
                            const gpuPowerVal = chart.data.datasets[0].gpuPower && chart.data.datasets[0].gpuPower[i];
                            
                            let centerText = '';
                            if (centerScore && (gpuFreq || cpuFreq)) {
                                const centerFreq = gpuFreq || cpuFreq;
                                const centerPower = gpuFreq ? gpuPowerVal : cpuPower;
                                if (centerPower != null) {
                                    centerText = `${centerScore.toLocaleString()} / ${centerFreq.toLocaleString()} MHz ${centerPower.toLocaleString()} W`;
                                } else {
                                    centerText = `${centerScore.toLocaleString()} / ${centerFreq.toLocaleString()} MHz`;
                                }
                            } else {
                                const showBoth = cpuFreq && gpuFreq;
                                const parts = [];
                                if (cpuFreq) {
                                    parts.push(`${showBoth ? 'CPU ' : ''}${cpuFreq.toLocaleString()} MHz${cpuPower != null ? ` / ${cpuPower.toLocaleString()} W` : ''}`);
                                }
                                if (gpuFreq) {
                                    parts.push(`${showBoth ? 'GPU ' : ''}${gpuFreq.toLocaleString()} MHz${gpuPowerVal != null ? ` / ${gpuPowerVal.toLocaleString()} W` : ''}`);
                                }
                                if (parts.length > 0) {
                                    centerText = parts.join('  |  ');
                                }
                            }
                                    
                            if (centerText) {
                                c.font = '10px Inter, sans-serif';
                                const ctWidth = c.measureText(centerText).width;
                                const centerX = (baseX + bar.x) / 2;
                                
                                // Check if drawing inside would overlap with the scoreText inside the bar
                                const rightEdgeOfCenter = centerX + ctWidth / 2;
                                const leftEdgeOfScore = bar.x - 8 - scoreWidth;
                                const canDrawCenterInside = drawScoreInside && (rightEdgeOfCenter + 8 < leftEdgeOfScore) && (barW > 60);
                                
                                if (canDrawCenterInside) {
                                    c.textAlign = 'center';
                                    c.fillStyle = '#ffffff';
                                    c.fillText(centerText, centerX, bar.y);
                                } else {
                                    c.textAlign = 'left';
                                    c.fillStyle = '#ffffff';
                                    c.fillText(centerText, nextX, bar.y);
                                    nextX += ctWidth + 8;
                                }
                            }
                        }
                        
                        if (chart.data.datasets[0].barClientIds || chart.data.datasets[0].clientIds) {
                            const barIds = chart.data.datasets[0].barClientIds || chart.data.datasets[0].clientIds;
                            c.font = '10px Inter, sans-serif';
                            c.textAlign = 'left';
                            c.fillStyle = 'rgba(255,255,255,0.7)';
                            const contributorText = (barIds[i] || '').substring(0, 16);
                            c.fillText(contributorText, nextX, bar.y);
                        }
                    });
                } else {
                    const freqs = chart.data.datasets[0].freqs;
                    const cpuPowerAll = chart.data.datasets[0].power;
                    const gpuPowerAll = chart.data.datasets[0].gpuPower;
                    if (!freqs) { c.restore(); return; }
                    c.font = 'bold 10px Inter, sans-serif';
                    c.textAlign = 'center';
                    c.textBaseline = 'middle';
                    const xScale = chart.scales.x;
                    const baseVal = xScale.min || 0;
                    const gpuFreqs = chart.data.datasets[0].gpuFreqs;
                    meta.data.forEach((bar, i) => {
                        const freq = freqs[i];
                        const cpuP = cpuPowerAll && cpuPowerAll[i];
                        const gpuP = gpuPowerAll && gpuPowerAll[i];
                        if (bar.x < 1 || bar.height < 1) return;
                        const midVal = (vals[i] + baseVal) / 2;
                        const midX = xScale.getPixelForValue(midVal);
                        const gpuFreq = gpuFreqs ? gpuFreqs[i] : null;
                        if (gpuFreq) {
                            c.fillStyle = 'rgba(100,200,255,0.9)';
                            const cpuPart = freq ? `${freq} MHz${cpuP ? ` ${cpuP} W` : ''}` : '';
                            const gpuPart = `GPU: ${gpuFreq} MHz${gpuP ? ` ${gpuP} W` : ''}`;
                            const full = cpuPart ? `${cpuPart} / ${gpuPart}` : gpuPart;
                            c.fillText(full, midX, bar.y);
                        } else if (freq) {
                            c.fillStyle = 'rgba(255,255,255,0.85)';
                            const text = `${freq} MHz${cpuP ? ` ${cpuP} W` : ''}`;
                            c.fillText(text, midX, bar.y);
                        }
                    });
                }
                c.restore();
            }
        }]
    });
    if (percentages) {
        chartInstances[canvasId]._pctLabels = percentages;
    }
}

// Make a Horizontal Bar Chart scrollable by dynamically swapping visible data on scroll
function makeChartScrollable(canvasId, allLabels, allData, datasetLabel, barColor, borderColor, visibleCount = 10, normalize, clientIds, gpuFreqs, showDataLabels, freqs, freqLabel, centerScore, barClientIds, power, gpuPower, extraDataProps, clickRows, clickUsers) {
    // Pre-normalize data upfront so scroll updates use same scaled values
    if (normalize && allData.length > 0) {
        const maxVal = Math.max(...allData);
        if (maxVal > 0) {
            allData = allData.map(v => (v / maxVal) * 100);
        }
    }
    
    // Initial slice to render the first few bars
    const initialLabels = allLabels.slice(0, visibleCount);
    const initialData = allData.slice(0, visibleCount);
    
    // Find the maximum value in the entire dataset to lock the X-axis scale
    const xMax = allData.length > 0 ? Math.max(...allData) : undefined;
    
    renderHorizontalBarChart(canvasId, initialLabels, initialData, datasetLabel, barColor, borderColor, xMax, undefined, clientIds, undefined, undefined, freqs, freqLabel, gpuFreqs, power, gpuPower, normalize ? initialData : undefined, undefined, showDataLabels, centerScore, barClientIds, extraDataProps, clickRows, clickUsers);
    
    const chart = chartInstances[canvasId];
    if (!chart) return;
    
    const canvas = document.getElementById(canvasId);
    const parent = canvas.parentElement;
    if (!parent) return;
    
    // Ensure parent has relative positioning to contain the absolute overlay
    parent.style.position = 'relative';
    
    // Remove existing scrollbar overlay if any (to prevent duplicates on re-renders)
    const existingOverlay = parent.querySelector('.chart-scroll-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }
    
    // If the total items are less than or equal to visibleCount, we don't need scrollbar
    if (allLabels.length <= visibleCount) return;
    
    // Create scrollbar overlay
    const overlay = document.createElement('div');
    overlay.className = 'chart-scroll-overlay';
    
    // Create spacer inside the overlay to represent total scrollable size
    const spacer = document.createElement('div');
    const totalHeight = 320 + (allLabels.length - visibleCount) * 18; // 18px per hidden item
    spacer.style.height = `${totalHeight}px`;
    spacer.style.width = '1px';
    overlay.appendChild(spacer);
    parent.appendChild(overlay);
    
    let lastIndex = 0;
    const updateVisibleData = () => {
        const scrollTop = overlay.scrollTop;
        const maxScroll = overlay.scrollHeight - overlay.clientHeight;
        if (maxScroll <= 0) return;
        
        const scrollPercent = scrollTop / maxScroll;
        const maxStartIndex = allLabels.length - visibleCount;
        const startIndex = Math.min(maxStartIndex, Math.max(0, Math.round(scrollPercent * maxStartIndex)));
        
        if (startIndex !== lastIndex) {
            lastIndex = startIndex;
            
            const newLabels = allLabels.slice(startIndex, startIndex + visibleCount);
            const newData = allData.slice(startIndex, startIndex + visibleCount);

            if (xMax !== undefined && !normalize) {
                chart.options.scales.x.max = xMax;
            }

            chart.data.labels = newLabels;
            chart.data.datasets[0].data = newData;
            if (clientIds) chart.data.datasets[0].clientIds = clientIds.slice(startIndex, startIndex + visibleCount);
            if (freqs) chart.data.datasets[0].freqs = freqs.slice(startIndex, startIndex + visibleCount);
            if (power) chart.data.datasets[0].power = power.slice(startIndex, startIndex + visibleCount);
            if (centerScore) chart.data.datasets[0].centerScore = centerScore.slice(startIndex, startIndex + visibleCount);
            if (barClientIds) chart.data.datasets[0].barClientIds = barClientIds.slice(startIndex, startIndex + visibleCount);
            if (gpuFreqs) chart.data.datasets[0].gpuFreqs = gpuFreqs.slice(startIndex, startIndex + visibleCount);
            if (gpuPower) chart.data.datasets[0].gpuPower = gpuPower.slice(startIndex, startIndex + visibleCount);
            if (extraDataProps) {
                Object.keys(extraDataProps).forEach(k => {
                    if (Array.isArray(extraDataProps[k])) {
                        chart.data.datasets[0][k] = extraDataProps[k].slice(startIndex, startIndex + visibleCount);
                    } else {
                        chart.data.datasets[0][k] = extraDataProps[k];
                    }
                });
            }
            if (showDataLabels) {
                chart.data.datasets[0].rankOneLocalIdx = (chart.data.datasets[0].rankOneIcon && startIndex === 0) ? 0 : -1;
            }
            chart.data.datasets[0].startIndex = startIndex;
            if (normalize) {
                chart.data.datasets[0].percentages = newData;
                chart._pctLabels = newData;
            }
            chart.update('none'); // Update without animation for buttery smooth scrolling
        }
    };
    
    overlay.onscroll = updateVisibleData;
    
    // Allow wheel scrolling on the canvas to scroll the overlay
    canvas.onwheel = (e) => {
        e.preventDefault();
        overlay.scrollTop += e.deltaY;
    };

    // Force re-render: ensures Chart.js scale layout is finalized so
    // afterDraw plugin gets valid bar.x positions for percentage labels
    chart.update('none');
}

// Render Grouped Vertical Bar Chart
function renderGroupedBarChart(canvasId, labels, datasets) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: "'Inter', sans-serif"
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#9ca3af',
                        font: {
                            family: "'Inter', sans-serif"
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#f3f4f6',
                        font: {
                            family: "'Inter', sans-serif",
                            size: 11
                        },
                        boxWidth: 12,
                        padding: 10
                    }
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE
                }
            }
        }
    });
}

// Show Error state in table
function showError(message) {
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = `
        <tr>
            <td colspan="12" style="text-align: center; padding: 3rem; color: var(--warning);">
                <i data-lucide="alert-triangle" style="width: 24px; height: 24px; margin: 0 auto 0.5rem; display: block;"></i>
                <p>${message}</p>
            </td>
        </tr>
    `;
    lucide.createIcons();
}

// Animated Counter — animates a stat value from 0 to target
const counterFrames = {};

// Cancel an in-flight counter animation so it cannot overwrite a value written later.
function cancelCounter(elementId) {
    if (counterFrames[elementId]) {
        cancelAnimationFrame(counterFrames[elementId]);
        delete counterFrames[elementId];
    }
}

function animateCounter(elementId, targetValue, useLocaleFormat = false) {
    const el = document.getElementById(elementId);
    if (!el) return '';
    cancelCounter(elementId);
    if (targetValue === 0 || targetValue === null || targetValue === undefined) {
        el.textContent = '-';
        return '-';
    }
    const existing = el.dataset.counterTarget;
    if (existing && Number(existing) === targetValue) return el.textContent;
    el.dataset.counterTarget = targetValue;

    const current = parseFloat(el.textContent?.replace(/[^0-9.]/g, '')) || 0;
    if (current === targetValue) return el.textContent;

    const duration = 1000;
    const start = performance.now();

    function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.floor(current + (targetValue - current) * eased);
        el.textContent = useLocaleFormat ? val.toLocaleString() : val;
        if (progress < 1) {
            counterFrames[elementId] = requestAnimationFrame(step);
        } else {
            el.textContent = useLocaleFormat ? targetValue.toLocaleString() : targetValue;
            delete counterFrames[elementId];
        }
    }

    counterFrames[elementId] = requestAnimationFrame(step);
    return useLocaleFormat ? targetValue.toLocaleString() : targetValue;
}

// Scroll Observers: nav active state + scroll reveal
function initScrollObservers() {
    const sectionIds = ['section-highest', 'section-demographics', 'section-advanced', 'section-software', 'section-portable', 'section-community'];

    // Nav active state
    const navPills = document.querySelectorAll('.nav-pill');
    if (navPills.length > 0) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionName = entry.target.id.replace('section-', '');
                    navPills.forEach(pill => {
                        pill.classList.toggle('active', pill.dataset.section === sectionName);
                    });
                }
            });
        }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

        sectionIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) navObserver.observe(el);
        });
    }

    // Scroll reveal
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.stat-card, .section-header, .chart-container-wrapper, .section-insight').forEach(el => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    });
}

// Back to Top button
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Skeleton Loading
function initSkeletonLoading() {
    document.querySelectorAll('.chart-canvas-area').forEach(area => {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton';
        skeleton.style.position = 'absolute';
        skeleton.style.inset = '0';
        skeleton.style.zIndex = '1';
        area.style.position = area.style.position || 'relative';
        area.appendChild(skeleton);
    });
}

function removeSkeletonLoading() {
    document.querySelectorAll('.chart-canvas-area .skeleton').forEach(s => s.remove());
}


// Render all Software Comparison charts respecting vizState
function renderSoftwareCharts() {
    if (!benchmarkData || benchmarkData.length === 0) return;

    chartPageState = { os: 0, mesa: 0, nvidia: 0, kernel: 0 };

    ['osHardwareScatterChart', 'mesaDriverScatterChart', 'nvidiaDriverScatterChart', 'kernelScatterChart'].forEach(id => {
        if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; }
    });

    const osScatterData = getOSvsHardwareScatterData(benchmarkData);
    lastSoftwareData.os = osScatterData;
    if (document.getElementById('osHardwareScatterChart')) {
        const vso = chartVizState.os;
        if (vso.mode === 'delta') {
            if (modelSelection.os && modelSelection.os.length >= 2) {
                renderSoftwareDeltaChart('os');
            }
        } else if (vso.normalize) {
            renderHardwareComparisonBars('osHardwareScatterChart', computeNormalizedData(osScatterData));
        } else {
            renderHardwareComparisonBars('osHardwareScatterChart', osScatterData);
        }
    }

    const mesaData = getDriverScatterData(benchmarkData, 'mesa');
    lastSoftwareData.mesa = mesaData;
    if (document.getElementById('mesaDriverScatterChart')) {
        const vsm = chartVizState.mesa;
        if (vsm.mode === 'delta') {
            if (modelSelection.mesa) {
                renderSoftwareDeltaChart('mesa');
            }
        } else if (vsm.normalize) {
            renderHardwareComparisonBars('mesaDriverScatterChart', computeNormalizedData(mesaData));
        } else {
            renderHardwareComparisonBars('mesaDriverScatterChart', mesaData);
        }
    }

    const nvidiaData = getDriverScatterData(benchmarkData, 'nvidia');
    lastSoftwareData.nvidia = nvidiaData;
    if (document.getElementById('nvidiaDriverScatterChart')) {
        const vsn = chartVizState.nvidia;
        if (vsn.mode === 'delta') {
            if (modelSelection.nvidia) {
                renderSoftwareDeltaChart('nvidia');
            }
        } else if (vsn.normalize) {
            renderHardwareComparisonBars('nvidiaDriverScatterChart', computeNormalizedData(nvidiaData));
        } else {
            renderHardwareComparisonBars('nvidiaDriverScatterChart', nvidiaData);
        }
    }

    const kernelData = getKernelScatterData(benchmarkData);
    lastSoftwareData.kernel = kernelData;
    if (document.getElementById('kernelScatterChart')) {
        const vsk = chartVizState.kernel;
        if (vsk.mode === 'delta') {
            if (modelSelection.kernel) {
                renderSoftwareDeltaChart('kernel');
            }
        } else if (vsk.normalize) {
            renderHardwareComparisonBars('kernelScatterChart', computeNormalizedData(kernelData));
        } else {
            renderHardwareComparisonBars('kernelScatterChart', kernelData);
        }
    }

    populateBaselineSelects();
}

// Normalize scores: per hardware group, best = 100%
function computeNormalizedData(data) {
    const groups = {};
    data.points.forEach(p => {
        if (!groups[p.hardwareLabel]) groups[p.hardwareLabel] = [];
        groups[p.hardwareLabel].push(p);
    });
    const normPoints = [];
    let hwIdx = 0;
    const hwLabels = [];
    Object.entries(groups).forEach(([hwLabel, pts]) => {
        const maxY = Math.max(...pts.map(p => p.y));
        pts.forEach(p => {
            normPoints.push({ ...p, y: maxY > 0 ? Math.round((p.y / maxY) * 100) : 0, origY: p.y });
        });
        hwLabels.push(hwLabel);
        hwIdx++;
    });
    return { points: normPoints, hwLabels, __normalized: true };
}

// Delta from baseline: per hardware, user-selected or oldest version = 0%, others = % change
function computeDeltaData(data, baseline, normalize) {
    const groups = {};
    data.points.forEach(p => {
        if (!groups[p.hardwareLabel]) groups[p.hardwareLabel] = [];
        groups[p.hardwareLabel].push(p);
    });
    const deltaPoints = [];
    const hwLabels = [];
    Object.entries(groups).forEach(([hwLabel, pts]) => {
        const extractNum = (label) => {
            const m = (label || '').match(/(\d+\.?\d*)/g);
            if (!m) return 0;
            return parseFloat(m.join('').replace(/\./g, ''));
        };
        let baselinePoint;
        if (baseline) {
            baselinePoint = pts.find(p => p.label === baseline);
            if (!baselinePoint) {
                const sorted = [...pts].sort((a, b) => extractNum(a.label) - extractNum(b.label));
                baselinePoint = sorted[0];
            }
        } else {
            const sorted = [...pts].sort((a, b) => extractNum(a.label) - extractNum(b.label));
            baselinePoint = sorted[0];
        }
        const baseY = normalize ? (baselinePoint.origY || baselinePoint.y) : baselinePoint.y;
        pts.forEach(p => {
            const val = normalize ? (p.origY || p.y) : p.y;
            const delta = baseY > 0 ? Math.round(((val - baseY) / baseY) * 100) : 0;
            deltaPoints.push({
                ...p, y: delta, baseLabel: baselinePoint.label, origY: val, baseY: baseY
            });
        });
        hwLabels.push(hwLabel);
    });
    return { points: deltaPoints, hwLabels, baselineLabel: deltaPoints.length > 0 ? deltaPoints[0].baseLabel : '' };
}

// Diverging bar chart for delta and normalized modes
function renderDivergingBarChart(canvasId, data, isNormalized) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
    }
    const canvas = document.getElementById(canvasId);
    if (!canvas || data.points.length === 0) return;
    const ctx = canvas.getContext('2d');

    const groups = {};
    data.points.forEach(p => {
        const key = p.hardwareLabel;
        if (!groups[key]) groups[key] = [];
        groups[key].push(p);
    });

    const hwEntries = Object.entries(groups);
    const labels = hwEntries.map(([hw]) => hw.length > 25 ? hw.substring(0, 25) + '...' : hw);

    // Collect all version labels for per-column grouping
    const allLabels = [...new Set(data.points.map(p => p.label))].sort((a, b) => {
        const na = parseFloat((a.match(/(\d+\.?\d*)/g) || ['0']).join(''));
        const nb = parseFloat((b.match(/(\d+\.?\d*)/g) || ['0']).join(''));
        return na - nb;
    });

    // Distinct color per version/OS so bars and legend stay unambiguous
    // (Chart.js's built-in palette repeats after ~7 series otherwise).
    const colorMap = generateDistinctColors(allLabels);

    const datasets = allLabels.map(lbl => {
        const pts = hwEntries.map(([hw, hwPts]) => {
            const match = hwPts.find(p => p.label === lbl);
            return match ? match.y : NaN;
        });
        const isBaseline = lbl === (data.baselineLabel || '');
        const color = colorMap[lbl] || { bg: 'rgba(148, 163, 184, 0.75)', border: '#94a3b8' };
        return { 
            label: lbl, 
            data: pts, 
            backgroundColor: color.bg,
            borderColor: color.border,
            borderWidth: 1,
            _origData: hwEntries.map(([hw, hwPts]) => hwPts.find(p => p.label === lbl) || null),
            minBarLength: isBaseline ? 0 : 6
        };
    });

    const allVals = [].concat(...datasets.map(d => d.data.filter(v => !isNaN(v))));
    const absMax = allVals.length > 0 ? Math.max(Math.abs(Math.min(...allVals)), Math.abs(Math.max(...allVals))) : 10;
    const xMax = Math.ceil(absMax * 1.15);

    chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets, _baselineLabel: data.baselineLabel || '' },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 }, padding: 10, boxWidth: 10, usePointStyle: true }
                },
                tooltip: {
                    ...CHART_TOOLTIP_STYLE,
                    callbacks: {
                        label: function(context) {
                            const orig = context.dataset._origData[context.dataIndex];
                            const versionName = context.dataset.label || '';
                            const deltaStr = context.raw > 0 ? '+' + context.raw + '%' : context.raw + '%';
                            let lines = [deltaStr];
                            if (versionName) lines[0] = versionName + ': ' + lines[0];
                            if (orig && orig.origY) lines.push('Abs: ' + orig.origY.toLocaleString());
                            if (orig && orig.count) lines.push('Samples: ' + orig.count + (orig.count < 10 ? ' (low confidence)' : ''));
                            if (orig && orig.baseLabel) lines.push('Baseline: ' + orig.baseLabel);
                            return lines;
                        }
                    }
                }
            },
            scales: {
                x: {
                    min: -xMax,
                    max: xMax,
                    grid: { color: 'rgba(255,255,255,0.05)', tickBorderDash: [3, 3] },
                    ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 }, callback: v => v + '%' },
                    title: { display: true, text: isNormalized ? 'Delta % (normalized)' : data.baselineLabel ? `Delta %  —  Baseline: ${data.baselineLabel}` : 'Delta %', color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 12 } }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#9ca3af', font: { family: "'Inter', sans-serif", size: 10 } }
                }
            }
        },
        plugins: [{
            id: 'baselineLine',
            afterDraw: function(chart) {
                try {
                    if (!chart.data.datasets.length) return;
                    const xScale = chart.scales.x;
                    const yScale = chart.scales.y;
                    if (!xScale || !yScale) return;
                    const zeroPx = xScale.getPixelForValue(0);
                    const ctx = chart.ctx;
                    ctx.save();
                    const bl = chart.data._baselineLabel || '';
                    let lineColor = 'rgba(99, 102, 241, 0.5)';
                    if (bl) {
                        const ds = chart.data.datasets.find(d => d.label === bl);
                        if (ds && ds.backgroundColor && ds.backgroundColor.length > 0) {
                            lineColor = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : ds.backgroundColor;
                        }
                    }
                    ctx.strokeStyle = lineColor;
                    ctx.lineWidth = 1.5;
                    ctx.setLineDash([4, 4]);
                    ctx.beginPath();
                    ctx.moveTo(zeroPx, yScale.top);
                    ctx.lineTo(zeroPx, yScale.bottom);
                    ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.fillStyle = lineColor;
                    ctx.font = 'bold 10px Inter, sans-serif';
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'top';
                    if (bl) {
                        ctx.fillText(bl, zeroPx + 6, yScale.top + 8);
                    }
                    ctx.restore();
                } catch (e) {
                    console.error("Error in baselineLine plugin:", e);
                }
            }
        }, {
            id: 'deltaLabels',
            afterDatasetsDraw: function(chart) {
                try {
                    if (!chart.data.datasets.length) return;
                    const xScale = chart.scales.x;
                    const yScale = chart.scales.y;
                    if (!xScale || !yScale) return;
                    const ctx = chart.ctx;
                    ctx.save();
                    ctx.font = '10px Inter, sans-serif';
                    ctx.textBaseline = 'middle';
                    const basePx = xScale.getPixelForValue(0);
                    chart.data.datasets.forEach((ds, di) => {
                        const dsMeta = chart.getDatasetMeta(di);
                        if (!dsMeta || !dsMeta.data) return;
                        dsMeta.data.forEach((bar, idx) => {
                            const v = ds.data[idx];
                            if (v === undefined || v === null || isNaN(v)) return;
                            const label = ds.label || '';
                            if (label === chart.data._baselineLabel) return;
                            const orig = ds._origData ? ds._origData[idx] : null;
                            const count = orig && orig.count ? orig.count : 0;
                            const y = bar.y;
                            const x = basePx + (v >= 0 ? 4 : -4);
                            ctx.textAlign = v >= 0 ? 'left' : 'right';
                            ctx.fillStyle = 'rgba(243, 244, 246, 0.9)';
                            ctx.fillText(label, x, y - 12);
                            if (count > 0) {
                                ctx.fillStyle = 'rgba(156, 163, 175, 0.85)';
                        ctx.font = 'bold 9px Inter, sans-serif';
                                const sampleText = 'Samples=' + count;
                                const tw = ctx.measureText(sampleText).width;
                                ctx.fillText(sampleText, x, y + 1);
                                ctx.fillStyle = count >= 10 ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)';
                                ctx.font = '10px Inter, sans-serif';
                                ctx.fillText(count >= 10 ? '\u25B2' : '\u25BC', x + (v >= 0 ? tw + 3 : -tw - 3), y + 1);
                        }
                    });
                    });
                    ctx.restore();
                } catch (e) {
                    console.error("Error in deltaLabels plugin:", e);
                }
            }
        }]
    });
}

// ══════════════════════════════════════════════════════
//  BLOG MODULE (Supabase-powered blog with GitHub auth)
// ══════════════════════════════════════════════════════

(function() {
    if (!supa) { console.warn('Supabase not loaded — blog disabled.'); return; }

    const blogBtn = document.getElementById('blog-btn');
    const blogModal = document.getElementById('blog-modal');
    const blogCloseBtn = document.getElementById('close-blog-modal');
    const backBtn = document.getElementById('blog-back-btn');
    const postsContainer = document.getElementById('blog-posts-container');
    const listView = document.getElementById('blog-list-view');
    const detailView = document.getElementById('blog-detail-view');
    const postBody = document.getElementById('blog-post-body');
    const commentsList = document.getElementById('blog-comments-list');
    const commentFormArea = document.getElementById('blog-comment-form-area');
    const commentsTitle = document.getElementById('blog-comments-title');
    const statsBtn = document.getElementById('blog-stats-btn');
    const statsBackBtn = document.getElementById('blog-stats-back-btn');
    const statsView = document.getElementById('blog-stats-view');
    const statsContent = document.getElementById('blog-stats-content');

    let currentPostId = null;

    // ── Auth (tasks 4.2-4.5) ──

    async function getSession() {
        const { data } = await supa.auth.getSession();
        blogSession = data.session;
        return blogSession;
    }

    async function loginWithGitHub() {
        const { error } = await supa.auth.signInWithOAuth({
            provider: 'github',
            options: { redirectTo: window.location.origin + window.location.pathname }
        });
        if (error) console.error('Login error:', error.message);
    }

    async function logout() {
        await supa.auth.signOut();
        renderCommentForm();
    }

    function formatBlogDate(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function formatCommentDate(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const now = new Date();
        const diffMs = now - d;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    supa.auth.onAuthStateChange((event, session) => {
        blogSession = session;
        if (blogModal.open && detailView.style.display !== 'none') {
            renderCommentForm();
        }
    });

    // ── Blog Modal (tasks 5.1-5.7) ──

    function openBlogModal() {
        dismissBadge();
        listView.style.display = 'block';
        detailView.style.display = 'none';
        currentPostId = null;
        blogModal.showModal();
        document.body.classList.add('modal-open');
        loadPosts();
        lucide.createIcons();
    }

    function closeBlogModal() {
        blogModal.close();
        document.body.classList.remove('modal-open');
        listView.style.display = 'block';
        detailView.style.display = 'none';
        statsView.style.display = 'none';
        currentPostId = null;
    }

    function renderSkeletonCards(n) {
        let html = '';
        for (let i = 0; i < n; i++) {
            html += `<div class="blog-skeleton blog-skeleton-card">
                <div style="padding: 1.15rem 1.35rem;">
                    <div class="blog-skeleton blog-skeleton-title"></div>
                    <div class="blog-skeleton blog-skeleton-meta"></div>
                </div>
            </div>`;
        }
        return html;
    }

    function renderSkeletonPost() {
        return `<div class="blog-skeleton blog-skeleton-body"></div>
            <div class="blog-skeleton blog-skeleton-line" style="width:85%"></div>
            <div class="blog-skeleton blog-skeleton-line" style="width:70%"></div>
            <div class="blog-skeleton blog-skeleton-line" style="width:60%"></div>`;
    }

    function renderSkeletonComments(n) {
        let html = '';
        for (let i = 0; i < n; i++) {
            html += `<div class="blog-skeleton blog-skeleton-comment"></div>`;
        }
        return html;
    }

    async function loadPosts() {
        postsContainer.innerHTML = renderSkeletonCards(3);
        try {
            const { data, error } = await supa
                .from('posts')
                .select('id, title, slug, created_at, comments(count)')
                .eq('published', true)
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!data || data.length === 0) {
                postsContainer.innerHTML = `<div class="blog-empty-state">
                    <i data-lucide="inbox" style="width:36px;height:36px;margin-bottom:0.5rem;"></i>
                    <p>No posts yet. Stay tuned!</p>
                </div>`;
                lucide.createIcons();
                return;
            }

            let html = '';
            data.forEach(post => {
                const commentCount = post.comments && post.comments[0] ? post.comments[0].count : 0;
                html += `<div class="blog-post-card" data-post-id="${post.id}">
                    <div class="blog-post-card-title">${escapeHtml(post.title)}</div>
                    <div class="blog-post-card-meta">
                        <span><i data-lucide="calendar"></i> ${formatBlogDate(post.created_at)}</span>
                        <span><i data-lucide="message-circle"></i> ${commentCount} comment${commentCount !== 1 ? 's' : ''}</span>
                    </div>
                </div>`;
            });
            postsContainer.innerHTML = html;
            lucide.createIcons();

            postsContainer.querySelectorAll('.blog-post-card').forEach(card => {
                card.addEventListener('click', () => {
                    const postId = parseInt(card.dataset.postId);
                    openPost(postId);
                });
            });
        } catch (err) {
            console.error('Error loading posts:', err);
            postsContainer.innerHTML = `<div class="blog-error-state">
                <i data-lucide="alert-triangle" style="width:36px;height:36px;margin-bottom:0.5rem;"></i>
                <p>Failed to load posts.</p>
            </div>`;
            lucide.createIcons();
        }
    }

    async function openPost(postId) {
        currentPostId = postId;
        trackPostView(postId);
        listView.style.display = 'none';
        detailView.style.display = 'block';
        postBody.innerHTML = renderSkeletonPost();
        commentsList.innerHTML = renderSkeletonComments(3);
        commentFormArea.innerHTML = '';
        commentsTitle.textContent = 'Comments';

        try {
            const { data: post, error } = await supa
                .from('posts')
                .select('id, title, content, created_at')
                .eq('id', postId)
                .single();

            if (error || !post) throw error || new Error('Post not found');

            const rendered = renderMarkdown(post.content);
            postBody.innerHTML = `<h1 style="margin-top:0;">${escapeHtml(post.title)}</h1>
                <div class="blog-post-card-meta" style="margin-bottom:1.25rem;">
                    <span><i data-lucide="calendar"></i> ${formatBlogDate(post.created_at)}</span>
                </div>
                <div>${rendered}</div>`;
            lucide.createIcons();
        } catch (err) {
            console.error('Error loading post:', err);
            postBody.innerHTML = `<div class="blog-error-state">
                <p>Could not load this post.</p>
            </div>`;
        }

        await loadComments(postId);
        renderCommentForm();
    }

    function backToList() {
        currentPostId = null;
        listView.style.display = 'block';
        detailView.style.display = 'none';
    }

    function renderMarkdown(text) {
        if (!text) return '';
        try {
            if (typeof marked !== 'undefined') return marked.parse(text);
            return escapeHtml(text).replace(/\n/g, '<br>');
        } catch (e) {
            return escapeHtml(text).replace(/\n/g, '<br>');
        }
    }

    async function loadComments(postId) {
        commentsList.innerHTML = renderSkeletonComments(3);
        try {
            const { data, error } = await supa
                .from('comments')
                .select('id, user_name, content, created_at')
                .eq('post_id', postId)
                .order('created_at', { ascending: true });

            if (error) throw error;

            if (!data || data.length === 0) {
                commentsList.innerHTML = `<div class="blog-empty-state">
                    <p>Be the first to comment!</p>
                </div>`;
                return;
            }

            commentsTitle.textContent = `Comments (${data.length})`;
            let html = '';
            data.forEach(c => {
                const initial = (c.user_name || '?')[0].toUpperCase();
                html += `<div class="comment-item">
                    <div class="comment-avatar">${escapeHtml(initial)}</div>
                    <div class="comment-body">
                        <div class="comment-header">
                            <span class="comment-name">${escapeHtml(c.user_name)}</span>
                            <span class="comment-date">${formatCommentDate(c.created_at)}</span>
                        </div>
                        <div class="comment-text">${escapeHtml(c.content).replace(/\n/g, '<br>')}</div>
                    </div>
                </div>`;
            });
            commentsList.innerHTML = html;
        } catch (err) {
            console.error('Error loading comments:', err);
            commentsList.innerHTML = `<div class="blog-error-state">
                <p>Could not load comments.</p>
            </div>`;
        }
    }

    function renderCommentForm() {
        if (!currentPostId) return;

        if (!blogSession || !blogSession.user) {
            commentFormArea.innerHTML = `<div class="blog-login-prompt">
                <p>Sign in to leave a comment</p>
                <button class="blog-login-btn" id="blog-login-btn">
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
                    <span>Login with GitHub</span>
                </button>
            </div>`;
            document.getElementById('blog-login-btn')?.addEventListener('click', loginWithGitHub);
            return;
        }

        const userName = blogSession.user.user_metadata?.user_name
            || blogSession.user.user_metadata?.full_name
            || blogSession.user.user_metadata?.name
            || blogSession.user.email
            || 'Anonymous';

        commentFormArea.innerHTML = `<div class="blog-comment-form" id="blog-comment-form">
            <textarea id="blog-comment-input" placeholder="Share your thoughts..." maxlength="2000"></textarea>
            <div class="blog-comment-form-actions">
                <span class="blog-logged-in-as">Signed in as <strong>${escapeHtml(userName)}</strong></span>
                <div style="display:flex;gap:0.5rem;">
                    <button class="blog-logout-btn" id="blog-logout-btn">Logout</button>
                    <button class="btn btn-primary btn-sm" id="blog-submit-comment">Post Comment</button>
                </div>
            </div>
        </div>
        <div id="blog-comment-error" class="blog-error-state" style="display:none;"></div>`;

        document.getElementById('blog-logout-btn')?.addEventListener('click', logout);

        async function handleSubmit() {
            const input = document.getElementById('blog-comment-input');
            const submitBtn = document.getElementById('blog-submit-comment');
            const errorEl = document.getElementById('blog-comment-error');
            const content = input.value.trim();

            if (!content) {
                input.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                input.focus();
                setTimeout(() => input.style.borderColor = '', 2000);
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Posting...';
            errorEl.style.display = 'none';

            try {
                const { error } = await supa
                    .from('comments')
                    .insert({
                        post_id: currentPostId,
                        user_id: blogSession.user.id,
                        user_name: userName,
                        content: content
                    });

                if (error) throw error;

                input.value = '';
                input.style.borderColor = '';
                submitBtn.textContent = 'Post Comment';
                submitBtn.disabled = false;
                await loadComments(currentPostId);
                renderCommentForm();
            } catch (err) {
                console.error('Error posting comment:', err);
                errorEl.style.display = 'block';
                errorEl.innerHTML = `<p>Failed to post comment.</p>`;
                submitBtn.disabled = false;
                submitBtn.textContent = 'Post Comment';
            }
        }

        document.getElementById('blog-submit-comment')?.addEventListener('click', handleSubmit);
        document.getElementById('blog-comment-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit();
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ── New post badge ──

    function dismissBadge() {
        const badge = document.getElementById('blog-badge');
        if (!badge) return;
        badge.style.display = 'none';
        localStorage.setItem('blogNewSeen', Date.now());
    }

    async function checkNewPosts() {
        const badge = document.getElementById('blog-badge');
        const banner = document.getElementById('blog-highlight-banner');
        const bannerTitle = document.getElementById('blog-highlight-title');
        const bannerClose = document.getElementById('blog-highlight-close-btn');
        const bannerRead = document.getElementById('blog-highlight-read-btn');
        
        if (!supa) return;
        const lastSeen = parseInt(localStorage.getItem('blogNewSeen') || '0', 10);
        
        try {
            const { data, error } = await supa
                .from('posts')
                .select('id, title, created_at')
                .eq('published', true)
                .order('created_at', { ascending: false })
                .limit(1);
            if (error || !data || data.length === 0) return;
            
            const latestPost = data[0];
            const latest = new Date(latestPost.created_at).getTime();
            
            if (badge && (!lastSeen || latest > lastSeen)) {
                badge.textContent = '+1';
                badge.style.display = 'flex';
            }
            
            if (banner && bannerTitle) {
                const isDismissed = localStorage.getItem('blogBannerDismissed_' + latestPost.id);
                if (!isDismissed) {
                    bannerTitle.textContent = latestPost.title;
                    banner.style.display = 'flex';
                    if (window.lucide) {
                        lucide.createIcons();
                    }
                    
                    if (bannerRead) {
                        bannerRead.onclick = () => {
                            dismissBadge();
                            listView.style.display = 'none';
                            detailView.style.display = 'block';
                            currentPostId = latestPost.id;
                            blogModal.showModal();
                            document.body.classList.add('modal-open');
                            openPost(latestPost.id);
                            
                            localStorage.setItem('blogBannerDismissed_' + latestPost.id, 'true');
                            banner.style.display = 'none';
                        };
                    }
                    
                    if (bannerClose) {
                        bannerClose.onclick = () => {
                            localStorage.setItem('blogBannerDismissed_' + latestPost.id, 'true');
                            banner.style.display = 'none';
                        };
                    }
                }
            }
        } catch (e) {
            // silently fail — badge is cosmetic
        }
    }

    // ── Event Listeners ──

    function openBlogStats() {
        listView.style.display = 'none';
        detailView.style.display = 'none';
        statsView.style.display = 'block';
        renderBlogStats();
    }

    function backToBlog() {
        statsView.style.display = 'none';
        listView.style.display = 'block';
    }

    async function renderBlogStats() {
        statsContent.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-secondary);">Loading...</p>';
        if (!supa) { statsContent.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-secondary);">Supabase not connected.</p>'; return; }
        try {
            const [tabRes, postRes] = await Promise.all([
                supa.from('pageviews').select('page, created_at'),
                supa.from('posts').select('title, views').eq('published', true).order('views', { ascending: false }).limit(10)
            ]);
            let html = '<div style="display:flex;flex-direction:column;gap:1.5rem;">';

            // Tab views
            const tabCounts = {};
            (tabRes.data || []).forEach(p => {
                const tab = p.page || 'unknown';
                tabCounts[tab] = (tabCounts[tab] || 0) + 1;
            });
            const tabSorted = Object.entries(tabCounts).sort((a, b) => b[1] - a[1]);
            const maxTab = tabSorted.length > 0 ? tabSorted[0][1] : 1;

            html += '<div class="blog-post-body"><h3>Views per Tab</h3>';
            tabSorted.forEach(([tab, count]) => {
                const pct = (count / maxTab) * 100;
                const tabName = tab.replace('tab:', '');
                html += `<div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.5rem;">
                    <span style="width:100px;font-size:0.85rem;color:var(--text-secondary);">${escapeHtml(tabName)}</span>
                    <div style="flex:1;height:22px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;">
                        <div style="height:100%;width:${pct}%;background:var(--primary-gradient);border-radius:6px;display:flex;align-items:center;padding-left:8px;">
                            <span style="font-size:0.75rem;color:white;font-weight:600;">${count}</span>
                        </div>
                    </div>
                </div>`;
            });
            html += '</div>';

            // Post views
            html += '<div class="blog-post-body"><h3>Most Viewed Posts</h3>';
            const postData = postRes.data || [];
            const maxPost = postData.length > 0 ? Math.max(...postData.map(p => p.views || 0)) : 1;
            if (postData.length === 0) {
                html += '<p style="color:var(--text-secondary);">No posts yet.</p>';
            } else {
                postData.forEach(p => {
                    const pct = ((p.views || 0) / maxPost) * 100;
                    html += `<div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.5rem;">
                        <span style="width:200px;font-size:0.85rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.title)}</span>
                        <div style="flex:1;height:22px;background:rgba(255,255,255,0.05);border-radius:6px;overflow:hidden;">
                            <div style="height:100%;width:${pct}%;background:rgba(16,185,129,0.8);border-radius:6px;display:flex;align-items:center;padding-left:8px;">
                                <span style="font-size:0.75rem;color:white;font-weight:600;">${p.views || 0}</span>
                            </div>
                        </div>
                    </div>`;
                });
            }
            html += '</div>';

            html += '</div>';
            statsContent.innerHTML = html;
        } catch (e) {
            statsContent.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-secondary);">Failed to load stats.</p>';
            console.error('Stats error:', e);
        }
    }

    if (blogBtn && blogModal) {
        blogBtn.addEventListener('click', openBlogModal);

        if (blogCloseBtn) blogCloseBtn.addEventListener('click', closeBlogModal);
        if (backBtn) backBtn.addEventListener('click', backToList);
        if (statsBtn) statsBtn.addEventListener('click', openBlogStats);
        if (statsBackBtn) statsBackBtn.addEventListener('click', backToBlog);

        blogModal.addEventListener('close', () => {
            document.body.classList.remove('modal-open');
            listView.style.display = 'block';
            detailView.style.display = 'none';
            statsView.style.display = 'none';
            currentPostId = null;
        });

        if (!('closedBy' in HTMLDialogElement.prototype)) {
            blogModal.addEventListener('click', (event) => {
                if (event.target !== blogModal) return;
                const rect = blogModal.getBoundingClientRect();
                const isInside = (
                    rect.top <= event.clientY &&
                    event.clientY <= rect.top + rect.height &&
                    rect.left <= event.clientX &&
                    event.clientX <= rect.left + rect.width
                );
                if (!isInside) closeBlogModal();
            });
        }
    }

    getSession();
    checkNewPosts();
})();

// Baseline zero line plugin — draws colored line at x=0 with baseline name
