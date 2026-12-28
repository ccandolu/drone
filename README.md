# ŞAHİN FPV • Lost Signal V2

## Yayınlama

Arşivin içeriğini GitHub Pages için kullandığın dizine çıkar. index.html, main.js ve WebP dosyaları yan yana kalmalı. Tüm çalışma dosyaları pakette. Derleme gerekmez. Yerel test için bu dizinde python -m http.server 8000 komutunu çalıştır ve tarayıcıda http://localhost:8000 aç. WebGL 2 gerekiyor.

## Oyun

Serbest modda Arven veya Karsia olarak oyna. Arven turuncu, Karsia mavi işaret taşır. Kendi tarafınla çarpışmalar kapalıdır. Diğer tarafın askerlerine, tanklarına, kamyonlarına veya yol kenarındaki varil, kasa ve bariyerlere çarpıldığında uçuş sona erer. Asker isabetleri puan vermez. Araç 100 XP, nesne 15 XP kazandırır. Her 500 XP bir seviyedir. Serbest modda kaybolan nesneler 24 saniye sonra geri gelir. Görevde üç aracı gösterilen sırayla 180 uçuş saniyesinde devre dışı bırak. Giriş süresi sayılmaz. Çarpışmadan sonra dış kameraya geçilir ve kalkış yeniden başlar. Atla düğmesiyle geçişleri hızlandırabilirsin.

## Kumanda

- Sol çubuk veya W/S ile yüksel ve alçal, A/D ile dön.
- Sağ çubuk veya yön tuşlarıyla ileri, geri ve yana uç. Standart oyun kumandasında iki analog çubuğu kullan.
- Duraklatmak için II veya Esc kullan. Son uçuşun en fazla 10 saniyesini yarı hızda izlemek için duraklatma ekranındaki Ağır çekim düğmesini kullan. Çarpışmadan sonra yeniden kalkış başlamadan duraklat. Tekrar, kamera hareketini ve devriyeleri yeniden oynatır. Tüm parçacıkların kaydı tutulmaz.
- Serbest modda ◉ ile çarpışmasız kameraya geç. REC ile sessiz 3B sahne kaydını başlat. Kare düğmesiyle durdur ve açılan menüden indir. WebM veya MP4 desteği tarayıcıya bağlıdır. Ekran kontrolleri ve pervane katmanı kayda girmez.
- Yatay ekran önerilir. Yavaş cihazlarda düşük grafik, otomatik çözünürlük ve 30 FPS seç. FPS değerleri üst sınırdır. Tam ekran, video kaydı ve telsiz sesi tarayıcı desteğine bağlıdır. Ayarlar ve XP tarayıcıda saklanır.
- Altı bölge, dört saat seçimi ve beş hava koşulu birbirinden bağımsız seçilebilir.

## Kaynak

source.js düzenlenebilir kaynaktır. Değişiklikten sonra npm install three@0.169.0 esbuild ve npx esbuild source.js --bundle --minify --outfile=main.js komutlarını kullan. Three.js lisansı THREE-LICENSE.txt içindedir. Oyun basitleştirilmiş fizik, geometrik karakter modelleri, katmanlı sis ve duman, gökyüzü yansımaları ve betikli devriyeler kullanır.
