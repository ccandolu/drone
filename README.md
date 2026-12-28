# ŞAHİN FPV • Lost Signal V4

## V4 görsel güncellemesi

İlk kurulumda Serbest ve Yıkık şehir seçilidir. V3 ile aynı siteye kurduğunda eski tercihlerin ve kariyerin korunur. Önceki sürümün bütün dosyalarını değiştir. Güncelleme hemen görünmezse açık sekmeleri kapatıp siteyi yeniden aç.

Ayarlar altında dört grafik düzeyi var. Mobilde Orta ve otomatik çözünürlükle başla. Yüksek düzey hareketli gölgeleri ve odak efektini, Ultra düzeyi ise düşük kamera hareketinde önceki karelerden yararlanan kenar yumuşatmayı açar. Kare hızları hedef üst sınırlardır. Menüdeki performans testi yaklaşık sonuç verir.

Asker, paletli araç ve kamyon modelleri bu oyun için üretildi. GLB dosyasını yeniden üretmek istersen Three.js 0.169.0 ile Node.js 22 veya 24 ortamında, bu dizinde node build-models.mjs çalıştır. Normal haritaları kaplama verisinden oyun açılırken hesaplanır. PBR yüzeylerde HDR ortam aydınlatması programla üretilir. Fotoğraf taraması, gerçek kamera kaydı veya hareket yakalama verisi kullanılmadı.

Bina cepheleri, bitki kartları ve yüzey dokuları yapay zekâyla üretildi. Geometri ve ışıklar gerçek zamanlıdır. Sis, yansıma, lens efektleri, hareket bulanıklığı ve palet hareketi mobil tarayıcılar için basitleştirilmiştir. Şehir ve sanayi bölgesinde daha fazla çevre detayı bulunur. Diğer dört bölge aynı model ve görüntü sistemini kullanır. Sahne geometri verisi seçilen bölge için oluşturulur. Ortak paket ilk yüklemede çevrimdışı önbelleğe alınır.

## Hızlı başlangıç

ZIP içeriğini GitHub Pages için seçtiğin dizine çıkar. index.html kökte kalsın. main.js, models.glb, tüm WebP ve JPG dosyaları, ikonlar, manifest.webmanifest ve sw.js aynı dizinde bulunmalı. Derleme gerekmez. Bilgisayarda denemek için dizinde python -m http.server 8000 çalıştır ve http://localhost:8000 aç. Doğrudan dosya olarak açmak GLB yüklemesini engelleyebilir. WebGL 2 ve modern tarayıcı gerekir.

İlk açılışta tüm dosyalar indirilince çevrimdışı oyun kullanılabilir. iPhone'da Safari paylaşım menüsünden ana ekrana ekle. Yatay ekran önerilir. Bir sonraki sürümde sw.js içindeki önbellek sürümünü de değiştir. Ağ bağlantısı gerektiren özellikler çevrimdışıyken çalışmaz.

## Kontrol

- Başlangıç, Standart, Sport, Jiroskop ve Sinematik profilleri hız, tepki ve yatış açısından farklıdır. İlk denemede Başlangıç kullan.
- Sol çubuk yükselme, alçalma ve dönüş içindir. Sağ çubuk ileri, geri ve yanlara hareket ettirir. Dinamik düzende ekranın ilgili yarısına dokunup sürükle. Solak düzeni işlevleri değiştirir. Tek elde sağ çubuk ileri, geri ve dönüş, ▲ ▼ tuşları irtifa içindir.
- Kontrol menüsünde çubukları taşıyıp test edebilirsin. Taşıma dinamik modu kapatır. Boyut, opaklık, ölü bölge, eksen, yatay, dikey, dönüş, görüş açısı, sarsıntı, bulanıklık ve titreşim kaydedilir. Jiroskop izin ister. İlk ölçüm nötr kabul edilir.
- Klavyede W/S irtifa, A/D yön, oklar hareket. Bir tuşu değiştirmek için Kontrol menüsünde işlevi seçip yeni tuşa bas. Fareyi basılı sürükle. Standart Gamepad API düzeninde iki analog çubuk desteklenir. Esc veya II duraklatır.
- Ayarlar menüsünde grafik, 30/60 FPS üst sınırı, FPS göstergesi, otomatik çözünürlük, pil tasarrufu, siyah beyaz ve dinamik hava ayarları bulunur. Kariyer içindeki cihaz testi menü performansına dayalı yaklaşık bir öneri uygular.

## Modlar

- Görevde üç işaretli aracın 360 uçuş saniyesi içinde sırayla devre dışı kalması gerekir. Bazı araçlar hasar alıp durur. Yeni kalkışta hasar korunur.
- Serbest modda turuncu Arven ve mavi Karsia arasından seç. Dostlarla çarpışma kapalıdır. Asker isabeti XP vermez. Hasarlı araçlar, parçalanan nesneler ve krater izleri bulunur. Kariyer menüsünde Bölgeyi onar seçeneği seçili haritadaki kayıtlı hasarı siler.
- Keşif, Kurtarma ve Gece uçuşunda işaretli halkalara ulaş. Yarışta altı kapıdan geç. Stüdyo'da kendi parkurunu çiz. Hayalet en son rekor kırdığın parkurda görünür. Bu modlarda ve hikâye rotasında engel çarpışmaları kapalıdır.
- Sinematik mod serbest kamera ile başlar. Muhabir modunda işaretin yakınında ▣ ile fotoğraf çek. Hikâye üç kısa aşamadan oluşur. Stüdyo'dan doğu ya da batı rotasını seç.
- ◉ serbest kamerayı açar. REC ile sessiz video kaydı başlar. Kareye basarak durdur ve indir. Stüdyo'da yatay 1280×720 veya dikey 720×1280 seç. Dikey kayıt sahnenin merkezini kırpar. Ekran düğmeleri ve pervane katmanı videoda görünmez. WebM veya MP4 biçimi tarayıcıya bağlıdır.
- ▣ fotoğraf çekip oyunu duraklatır. Son altı fotoğraf Stüdyo'dadır. Kara kutu en fazla dört uçuşun son on saniyesinden kamera örnekleri saklar. Ağır çekim için duraklat. Stüdyo'da FPV, takip ve yörünge açılarını seçebilirsin. Kayıtlar tüm dünya durumunu tekrar oluşturmaz.
- 500 XP bir seviye kazandırır. Sınır 100. Günlük 500 m ve haftalık 5 km hedefleri ayrı ayrı 100 XP verir. İkinci seviyede bir karakter çeşidi ve bakır kaplama açılır. İlerleme ve kayıtlar bu tarayıcıda yerel olarak tutulur. Tarayıcı verilerini silersen kaybolur.

## İsteğe bağlı ağ özellikleri

Çevrimiçi menüsünde hava düğmesi seçilen şehrin koordinatlarıyla [Open-Meteo](https://open-meteo.com/) servisine istek gönderir. Uygun oyun havası ve gündüz/gece seçilir. Konum izni gerekmez.

room.cjs isteğe bağlı Node.js oda sunucusudur. GitHub Pages bunu çalıştırmaz. Sunucu dizininde npm install ws@8 ve node room.cjs çalıştır. Varsayılan port 8090, PORT ile değişir. Yerel denemede ws://127.0.0.1:8090 kullan. GitHub Pages'ten bağlanmak için TLS destekli bir sunucunun wss:// adresini gir. Adresi boş bırakırsan ağ bağlantısı kurulmaz. Aynı oda kodunu, haritayı ve modu seçenler birbirlerinin İHA'larını görebilir. Seyirci ilk bağlı İHA'yı takip eder. Yarış süreleri varsayılan parkurda sunucu başına ilk 10 listesine girer. Bağlan düğmesi güncel listeyi getirir.

Sunucu prototiptir. Oda kodu erişim için paylaşılır. Kimlik doğrulama ve hile önleme yoktur. Yalnızca takma ad kullan. Konum, dönüş ve yarış sonucu oyun sunucusuna gönderilir. Dünya hasarı ve NPC'ler istemcide çalışır. Ortak geri sayım veya merkezi küresel sıralama hizmeti kurulmadı.

## Kaynak ve kapsam

source.js düzenlenebilir kaynaktır. Değişiklikten sonra npm install three@0.169.0 esbuild ve npx esbuild source.js --bundle --minify --outfile=main.js kullan. Three.js lisansı pakettedir. GLB karakterler eklem gruplarıyla hareket eder. Model, hasar, duman, fizik, sinematik ve oyuncu ilişkileri oyun için sadeleştirilmiştir. Seslendirme cihazın konuşma sentezine, titreşim, kayıt, ekran ve sensörler tarayıcı desteğine bağlıdır.
