// ===== Pengaturan =====
const HIJRI_OFFSET_DAYS = 0; // geser tanggal Hijriyah -1/0/+1 ikut pemerintah
let lat = -6.186, lon = 106.834, times = {};
const $ = id => document.getElementById(id);

// Fungsi jam + tanggal Masehi + Hijriyah, jalan tiap 1 detik
function tick(){
  const d = new Date();
  $('jam').textContent = d.toLocaleTimeString('id-ID',{hour12:false});
  $('tgl').textContent = d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const hd = new Date(d.getTime() + HIJRI_OFFSET_DAYS*86400000);
  try{ $('hijri').textContent = new Intl.DateTimeFormat('id-ID-u-ca-islamic',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(hd); }catch(e){}
  amalanHari(d, hd); countdown();
}
setInterval(tick,1000);

// Fungsi amalan syar'i sesuai hari & tanggal Hijriyah
function amalanHari(d, hd){
  const p = new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'numeric'}).formatToParts(hd);
  const tgl = +p.find(x=>x.type=='day').value, bln = +p.find(x=>x.type=='month').value;
  const a = ['Sholat 5 waktu berjamaah','Dzikir pagi & petang','Baca Al-Qur’an walau 1 halaman','Sedekah & jaga lisan'];
  if(d.getDay()==1||d.getDay()==4) a.unshift('🌙 Puasa Senin-Kamis hari ini');
  if([13,14,15].includes(tgl)) a.unshift('🌕 Puasa Ayyamul Bidh '+tgl+' Hijriyah hari ini (HR. Muslim)');
  if(d.getDay()==5) a.unshift('📖 Jumat: baca Al-Kahfi, perbanyak sholawat, datang awal Jumatan');
  if(bln==1&&tgl==9) a.unshift('Puasa Tasu’a hari ini');
  if(bln==1&&tgl==10) a.unshift('Puasa Asyura hari ini');
  if(bln==9){ a.unshift('Ramadhan: puasa, tarawih, tadarus'); if(tgl>=21) a.unshift('10 malam terakhir: i’tikaf & Lailatul Qadar'); }
  if(bln==10&&tgl>=2&&tgl<=7) a.unshift('Puasa 6 hari Syawal');
  if(bln==12&&tgl<=9) a.unshift('Awal Dzulhijjah: perbanyak takbir, puasa, sedekah');
  if(bln==12&&tgl==9) a.unshift('Puasa Arafah hari ini');
  $('amalan').innerHTML = a.map(x=>'<li>'+x+'</li>').join('');
}

// Fungsi jadwal sholat metode Kemenag (Subuh 20°, Isya 18°) via API, ada cadangan offline
async function load(){
  const d=new Date(), s=d.getDate()+'-'+(d.getMonth()+1)+'-'+d.getFullYear();
  try{
    const r=await fetch(`https://api.aladhan.com/v1/timings/${s}?latitude=${lat}&longitude=${lon}&method=20`);
    times=(await r.json()).data.timings;
  }catch(e){ times={Fajr:'04:13',Sunrise:'05:38',Dhuhr:'11:53',Asr:'15:20',Maghrib:'18:07',Isha:'19:23'}; }
  const nama={Fajr:'Subuh',Sunrise:'Terbit',Dhuhr:'Dzuhur',Asr:'Ashar',Maghrib:'Maghrib',Isha:'Isya'};
  $('jadwal').innerHTML=Object.keys(nama).map(k=>`<div class="row" id="r${k}"><span>${nama[k]}</span><b>${times[k].slice(0,5)}</b></div>`).join('');
  countdown();
}

// Fungsi countdown menuju sholat berikutnya
function countdown(){
  if(!times.Fajr) return;
  const now=new Date(); let best=null;
  for(const k of ['Fajr','Dhuhr','Asr','Maghrib','Isha']){
    const [a,b]=times[k].split(':'); const t=new Date(); t.setHours(a,b,0);
    document.getElementById('r'+k)?.classList.remove('next');
    if(t>now&&!best) best=[k,t];
  }
  if(!best){ $('count').textContent='Berikutnya Subuh besok'; return; }
  document.getElementById('r'+best[0])?.classList.add('next');
  const s=Math.floor((best[1]-now)/1000);
  $('count').textContent='Menuju '+best[0]+': '+String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}

// Tombol lokasi Jakarta
document.querySelectorAll('[data-lat]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.loc').forEach(x=>x.classList.remove('on')); b.classList.add('on');
  lat=b.dataset.lat; lon=b.dataset.lon; $('lokasi').textContent=b.dataset.n; load();
});
// Tombol GPS
$('gps').onclick=()=>navigator.geolocation?.getCurrentPosition(
  p=>{lat=p.coords.latitude;lon=p.coords.longitude;$('lokasi').textContent='Lokasi GPS';load();},
  ()=>alert('GPS tidak diizinkan, tetap Jakarta Pusat'));
// Tombol donasi & fullscreen
$('btnDonasi').onclick=()=>$('donasi').showModal();
$('btnTutup').onclick=()=>$('donasi').close();
$('btnFull').onclick=()=>document.documentElement.requestFullscreen();


// Fungsi 1 Hari 1 Hadist Riwayat Muslim: ganti otomatis tiap hari
const daftarHadist=[
 ["Sesungguhnya amal itu tergantung niatnya, dan setiap orang mendapat sesuai niatnya.","HR. Muslim no. 1907"],
 ["Sholat Isya berjamaah seperti sholat setengah malam, dan Subuh berjamaah seperti sholat semalam penuh.","HR. Muslim no. 656"],
 ["Siapa bersuci di rumah lalu berjalan ke masjid, satu langkah menghapus dosa dan langkah lain menaikkan derajat.","HR. Muslim no. 666"],
 ["Agama itu nasihat.","HR. Muslim no. 55"],
 ["Kesucian adalah separuh iman, dan Alhamdulillah memenuhi timbangan.","HR. Muslim no. 223"],
 ["Siapa menunjukkan kepada kebaikan, ia mendapat pahala seperti orang yang mengerjakannya.","HR. Muslim no. 1893"],
 ["Mukmin yang kuat lebih baik dan lebih dicintai Allah daripada mukmin yang lemah, dan pada keduanya ada kebaikan.","HR. Muslim no. 2664"],
 ["Jangan meremehkan kebaikan sekecil apa pun, walau bertemu saudaramu dengan wajah berseri.","HR. Muslim no. 2626"],
 ["Siapa beriman kepada Allah dan hari akhir, hendaklah berkata baik atau diam.","HR. Muslim no. 47"],
 ["Allah tidak melihat rupa dan harta kalian, tapi melihat hati dan amal kalian.","HR. Muslim no. 2564"],
 ["Sebaik-baik kalian adalah yang mempelajari Al-Qur'an dan mengajarkannya.","HR. Muslim no. 803 (riwayat Muslim dari Utsman)"],
 ["Puasa itu perisai.","HR. Muslim no. 1151"],
 ["Siapa sholat Subuh, ia dalam jaminan Allah.","HR. Muslim no. 657"],
 ["Dua kalimat ringan di lisan, berat di timbangan: Subhanallah wa bihamdih, Subhanallahil adzim.","HR. Muslim no. 2694"],
 ["Siapa membaca Al-Kahfi pada hari Jumat, ia disinari cahaya di antara dua Jumat.","HR. Muslim no. 809 (tentang cahaya Al-Kahfi)"],
 ["Perbanyaklah sujud, karena setiap sujud Allah angkat derajatmu dan hapus kesalahanmu.","HR. Muslim no. 488"],
 ["Sedekah tidak mengurangi harta.","HR. Muslim no. 2588"],
 ["Siapa memudahkan orang yang kesulitan, Allah mudahkan urusannya di dunia dan akhirat.","HR. Muslim no. 2699"],
 ["Muslim itu saudara muslim, tidak menzalimi dan tidak membiarkannya.","HR. Muslim no. 2580"],
 ["Cintailah untuk saudaramu apa yang kau cintai untuk dirimu.","HR. Muslim no. 45"],
 ["Sholat lima waktu menghapus dosa di antaranya selama menjauhi dosa besar.","HR. Muslim no. 233"],
 ["Umrah ke umrah berikutnya menghapus dosa di antaranya, dan haji mabrur balasannya surga.","HR. Muslim no. 1349"],
 ["Siapa menjaga sholat, sholat itu jadi cahaya dan penyelamat baginya di hari kiamat.","HR. Muslim (dalam hadist panjang tentang sholat)"],
 ["Tujuh golongan dinaungi Allah, di antaranya pemuda yang tumbuh dalam ibadah.","HR. Muslim no. 1031"],
 ["Siapa berwudhu dengan sempurna, dosa-dosanya keluar dari tubuhnya.","HR. Muslim no. 244"],
 ["Doa seorang muslim untuk saudaranya tanpa sepengetahuannya adalah mustajab.","HR. Muslim no. 2732"],
 ["Allah Maha Lembut dan mencintai kelembutan dalam segala urusan.","HR. Muslim no. 2593"],
 ["Jauhilah prasangka, karena prasangka adalah sedusta-dusta ucapan.","HR. Muslim no. 2563"],
 ["Siapa menutupi aib seorang muslim, Allah tutupi aibnya di dunia dan akhirat.","HR. Muslim no. 2699"],
 ["Dunia itu manis dan hijau, dan Allah jadikan kalian khalifah di dalamnya, lalu melihat bagaimana kalian beramal.","HR. Muslim no. 2742"]
];
function hadistHariIni(){
 const d=new Date(); const awal=new Date(d.getFullYear(),0,0);
 const hariKe=Math.floor((d-awal)/86400000);
 const h=daftarHadist[hariKe % daftarHadist.length];
 document.getElementById('hadist').textContent='“'+h[0]+'”';
 document.getElementById('hadistSumber').textContent=h[1];
}
hadistHariIni();

tick(); load();
