# ŞAHİN FPV V1
ZIP'i açıp içindekileri GitHub deponun köküne yükle. index.html en üstte kalmalı. Pages için main ve / (root) seç. Tüm oyun dosyaları yerel. WebGL 2 gerekir. Yerelde python -m http.server ile çalıştır.
Yatay ekran önerilir. Sol çubuk veya W/S yükselme ve alçalma, A/D dönüş. Sağ çubuk veya yön tuşları ileri, geri ve yanal hareket. Esc duraklatır.
Görevde üç uçan robota sırayla çarp. İşaret duvarların arkasında da görünür. Yapılara çarparsan 5 saniye kaybedersin. Serbest uçuş süresizdir.
Kaynak source.js. Düzenleme sonrası npm install three@0.169.0 esbuild ve ardından npx esbuild source.js --bundle --minify --outfile=main.js komutlarını kullan. Yayınlamak için derleme gerekmez.
