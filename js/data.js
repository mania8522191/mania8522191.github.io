/* Site data. One item per line; the scripts in tools/ read and write this file (keep each list valid JSON).
   WORKS: every work on the wall. GOODS: the shop items. BOOKS: the art books. */

/* process timelapses play here on the site (otherwise they link to YouTube) */
window.SELF_HOSTED = true;

const WORKS = [
  {"id":"151727539","t":"星街すいせい「旗袍」","ym":"2023.02","d":"2026-11-06","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[600,1200,2508,5016]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[600,1200,2508,5016]},"row":"outfits"},
  {"id":"151727489","t":"星街すいせい「着物」","ym":"2023.02","d":"2026-11-06","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[600,1200,2508,5016]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[600,1200,2508,5016]},"row":"outfits"},
  {"id":"151727425","t":"星街すいせい「Bomber Jacket」","ym":"2023.02","d":"2026-11-06","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[600,1200,2508,5016]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[600,1200,2508,5016]},"row":"outfits"},
  {"id":"151727321","t":"星街すいせい「poncho」","ym":"2023.02","d":"2026-11-06","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[600,1200,2508,5016]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[600,1200,2508,5016]},"row":"outfits"},
  {"id":"151696428","t":"星街すいせい「全衣装」","ym":"2023.02","d":"2026-11-05","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,1200,2560,2560],[1500,1500,7000,7000]],"pos":"50% 35%","cat":"fan","steps":[{"n":6,"d":[1200,1200,5072,5072]},{"n":6,"d":[1200,1200,7000,7000]}],"clear":true,"side":true},
  {"id":"151695370","t":"星街すいせい「SHOUT IN CRISIS」","ym":"2023.02","d":"2026-11-05","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[858,1200,5000,7000]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[857,1200,5000,7000]}},
  {"id":"148923743","t":"星街すいせい×AZKi-「AZKiと未来へ」","ym":"2026.08","d":"2026-08-27","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "AZKi"],"dims":[[900,2728,3000,9094]],"steps":{"n":12,"d":[900,2728,3000,9094]},"pos":"50% 31%","yt":{"id":"4jt6jOjVMuA","dur":"22:20","t":"星街すいせい×AZKi-「AZKiと未来へ」PROCESS TIMELAPSE- 202608"},"cat":"fan"},
  {"id":"148494165","t":"星街すいせい×花譜-KAF-「DEADPOOL」","ym":"2026.08","d":"2026-08-16","lab":"hololive · 神椿スタジオ","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "神椿スタジオ", "花譜"],"dims":[[900,2728,3000,9094]],"steps":{"n":12,"d":[900,2728,3000,9094]},"pos":"50% 29%","yt":{"id":"CqvN1sByvPU","dur":"21:41","t":"星街すいせい×花譜-KAF-「DEADPOOL」PROCESS TIMELAPSE- 202608"},"cat":"fan"},
  {"id":"f-chibi-arare","t":"仲町あられ","ym":"2026.08","d":"2026-08-12","lab":"VTuber","tags":["バーチャルYouTuber", "仲町あられ"],"dims":[[1000,1001]],"pos":"50% 50%","yt":{"id":"T3Oaep-xdDw","dur":"12:42","t":"チビキーホルダーPROCESS TIMELAPSE- 202608"},"cat":"fan","row":"chibi","cut":[[867,875]],"clear":true},
  {"id":"f-chibi-ina","t":"厨二イナちゃん","ym":"2026.08","d":"2026-08-12","lab":"hololive EN","tags":["バーチャルYouTuber", "HololiveEN", "一伊那尓栖"],"dims":[[1000,1001]],"pos":"50% 50%","yt":{"id":"T3Oaep-xdDw","dur":"12:42","t":"チビキーホルダーPROCESS TIMELAPSE- 202608"},"cat":"fan","row":"chibi","cut":[[810,894]],"clear":true},
  {"id":"148313240","t":"星街すいせい「星をみる少女」","ym":"2026.08","d":"2026-08-12","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1000,1001]],"pos":"50% 50%","yt":{"id":"T3Oaep-xdDw","dur":"12:42","t":"チビキーホルダーPROCESS TIMELAPSE- 202608"},"cat":"fan","row":"chibi","cut":[[847,900]],"clear":true},
  {"id":"148068024","t":"あのそよ「ブレンドの香る窓辺で」","ym":"2026.08","d":"2026-08-06","lab":"BanG Dream!","tags":["バンドリ", "BanG_Dream!", "千早愛音", "長崎そよ"],"dims":[[1200,800,4500,3000]],"steps":{"n":12,"d":[1200,800,4500,3000]},"pos":"50% 35%","yt":{"id":"JLrV-DkgcAM","dur":"57:59","t":"あのそよ「ブレンドの香る窓辺で」PROCESS TIMELAPSE- 202608"},"cat":"fan"},
  {"id":"147595537","t":"miComet「シュガーラッシュ」「Lollipop」","ym":"","d":"2026-07-25","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "miComet", "星街すいせい"],"dims":[[1200,800,4500,3000]],"steps":{"n":12,"d":[1200,800,4500,3000]},"pos":"50% 35%","yt":{"id":"5IpNSzgaoDE","dur":"25:03","t":"miComet「シュガーラッシュ」「Lollipop」PROCESS TIMELAPSE- 202608"},"cat":"fan"},
  {"id":"146954644","t":"星街すいせい×宝鐘マリン「Chatter Chatter」","ym":"","d":"2026-07-08","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "宝鐘マリン"],"dims":[[1200,675,4800,2700]],"steps":{"n":12,"d":[1200,675,5334,3000]},"pos":"50% 35%","yt":{"id":"3D9UhNnYtnw","dur":"49:12","t":"星街すいせい×宝鐘マリン「Chatter Chatter」PROCESS TIMELAPSE- 202608"},"cat":"fan"},
  {"id":"f-202408-01","t":"星街すいせい「SheenderellaDay」- 202408","ym":"2024.08","d":"2026-06-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "アイドルマスターシンデレラガールズ", "高垣楓"],"dims":[[1200,608,5870,2976]],"pos":"50% 35%","cat":"fan","steps":{"n":9,"d":[1200,608,5870,2976]}},
  {"id":"146544263","t":"星街すいせい「SheenderellaDay」","ym":"2024.08","d":"2026-06-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "アイドルマスターシンデレラガールズ", "高垣楓"],"dims":[[1200,608,1500,760]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[1200,608,8000,4055]}},
  {"id":"146544204","t":"星街すいせい「SheenderellaDay」","ym":"2024.08","d":"2026-06-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,608,1500,760]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[1200,608,8000,4055]}},
  {"id":"146543533","t":"星街すいせい「ジュビリー」","ym":"2024.08","d":"2026-06-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,608,1500,760]],"pos":"50% 35%","cat":"fan","steps":{"n":9,"d":[1200,608,8000,4055]}},
  {"id":"146541232","t":"星街すいせい「ジュビリー」","ym":"2024.08","d":"2026-06-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "アイドルマスターシンデレラガールズ", "高垣楓"],"dims":[[1200,608,1500,760]],"pos":"50% 35%","cat":"fan","steps":{"n":12,"d":[1200,608,8000,4055]}},
  {"id":"142549210","t":"星街すいせい「ビビデバ」","ym":"2026.08","d":"2026-03-21","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,800,1500,1000]],"pos":"50% 35%","yt":{"id":"yWAYSn_4VsA","dur":"16:45","t":"星街すいせい「ビビデバ」PROCESS TIMELAPSE- 202608"},"cat":"fan","steps":{"n":9,"d":[1200,800,4500,3000]}},
  {"id":"140064972","t":"星街すいせい「起点‧終点」","ym":"2026.02","d":"2026-01-18","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1000,1000],[1000,1000],[1000,1000],[1000,1000],[1000,1000],[1000,1000]],"pos":"50% 35%","yt":{"id":"rb2b--E93Do","dur":"32:58","t":"星街すいせい「起点‧終点」PROCESS TIMELAPSE- 202602"},"cat":"fan","cut":[[352,787],[453,790],[439,792],[408,805],[376,900],[665,793]],"clear":true},
  {"id":"140064141","t":"miComet「シュガーラッシュ」","ym":"2024.08","d":"2026-01-18","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "miComet", "星街すいせい", "さくらみこ"],"dims":[[1000,1000]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[1200,1200,2976,2976]}},
  {"id":"139165109","t":"星街すいせい「じつげん」","ym":"2026.02","d":"2025-12-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,675,1778,1000]],"pos":"50% 35%","yt":{"id":"AI6gq6-lBoY","dur":"40:22","t":"星街すいせい「じつげん」PROCESS TIMELAPSE- 202602"},"cat":"fan","steps":{"n":12,"d":[1200,675,5334,3000]}},
  {"id":"137386797","t":"星街すいせい「武道館」","ym":"2025.12","d":"2025-11-12","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,800,1500,1000]],"pos":"50% 35%","yt":{"id":"VyM0Wds8Zbw","dur":"30:01","t":"星街すいせい「武道館」PROCESS TIMELAPSE- 202512"},"cat":"fan","steps":{"n":12,"d":[1200,800,4500,3000]}},
  {"id":"137332578","t":"miComet「Lollipop」","ym":"2025.12","d":"2025-11-11","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "miComet", "星街すいせい", "さくらみこ"],"dims":[[1200,800,1500,1000]],"pos":"50% 35%","yt":{"id":"PgKiIjXDjgo","dur":"30:01","t":"miComet「Lollipop」PROCESS TIMELAPSE- 202512"},"cat":"fan","steps":{"n":12,"d":[1200,800,4500,3000]}},
  {"id":"137310133","t":"星街すいせい「新星目録」","ym":"2025.05","d":"2025-11-10","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1000,1000]],"pos":"50% 35%","yt":{"id":"5FlWXc-elA4","dur":"20:13","t":"星街すいせい「新星目録」PROCESS TIMELAPSE- 202508"},"cat":"fan","clear":true,"steps":{"n":6,"d":[1200,1200,3000,3000]}},
  {"id":"137309925","t":"星街すいせい「Super Nova」","ym":"2025.05","d":"2025-11-10","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[800,1200,1000,1500]],"pos":"50% 30%","cat":"fan","steps":{"n":9,"d":[800,1200,3000,4500]}},
  {"id":"137308455","t":"星街すいせい「7th Anniversary」","ym":"2025.05","d":"2025-11-10","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,800,1500,1000]],"pos":"50% 35%","yt":{"id":"ZePHgBmgToQ","dur":"21:57","t":"星街すいせい「7th Anniversary」PROCESS TIMELAPSE- 202508"},"cat":"fan","steps":{"n":9,"d":[1200,800,4500,3000]}},
  {"id":"f-togenashi","t":"ガールズバンドクライ「トゲナシトゲアリ」","ym":"2024.12","d":"2025-11-10","lab":"ガールズバンドクライ","tags":["ガールズバンドクライ"],"dims":[[1200,608,5870,2975]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[1200,608,5870,2975]}},
  {"id":"f-mygo","t":"BanG Dream!「MyGO!!!!!」","ym":"2024.12","d":"2025-11-10","lab":"BanG Dream!","tags":["MyGO!!!!!"],"dims":[[1200,608,5334,2703]],"pos":"50% 35%","cat":"fan","steps":{"n":6,"d":[1200,608,5334,2703]}},
  {"id":"137292428","t":"ブルアカ ネグリジェ series","ym":"2024.02","d":"2025-11-09","lab":"ブルーアーカイブ","tags":["ブルーアーカイブ", "仲正イチカ", "天童アリス", "聖園ミカ"],"dims":[[1500,1500],[1500,1500],[1500,1500],[1500,1500]],"pos":"50% 35%","cat":"fan","clear":true,"cut":[[992,786],[971,657],[895,865],[780,900]],"deal":[[3.5592,-4.3911,0,2],[4.1351,-3.8487,0,1],[3.4945,-3.9652,0,3],[4.2402,-4.2849,0,0]]},
  {"id":"110349085","t":"星街すいせい「みちづれ」","ym":"","d":"2023-07-29","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,600,3000,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"110144237","t":"星街すいせい「灼熱にて純情(wii-wii-woo)」","ym":"","d":"2023-07-22","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,600,3000,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"104573608","t":"星街すいせい「ようふく」","ym":"","d":"2023-01-16","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[800,1200,4566,6847]],"pos":"50% 35%","cat":"fan","steps":{"n":9,"d":[800,1200,4566,6847]}},
  {"id":"99304739","t":"❤","ym":"","d":"2022-06-26","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,600,1600,800]],"pos":"50% 35%","cat":"fan"},
  {"id":"95387282","t":"❤","ym":"","d":"2022-01-08","lab":"hololive","tags":["バーチャルYouTuber", "VTuber", "hololive", "星街すいせい"],"dims":[[681,1200,908,1600]],"pos":"50% 42%","cat":"fan"},
  {"id":"94713402","t":"「KING」","ym":"","d":"2021-12-11","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[1200,681,1600,908]],"pos":"50% 35%","cat":"fan"},
  {"id":"94112477","t":"「Honeycomb Summer」","ym":"","d":"2021-11-13","lab":"hololive · にじさんじ","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "にじさんじ", "戌亥とこ"],"dims":[[1200,681,1600,908]],"pos":"50% 35%","cat":"fan"},
  {"id":"93787913","t":"「今宵月の館にて」","ym":"","d":"2021-10-30","lab":"hololive · にじさんじ","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "にじさんじ", "戌亥とこ"],"dims":[[1200,681,1600,908]],"pos":"50% 35%","cat":"fan"},
  {"id":"92332684","t":"夏","ym":"","d":"2021-08-28","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "猫又おかゆ", "戌神ころね", "水着"],"dims":[[1200,750,1600,1000]],"pos":"50% 35%","cat":"fan"},
  {"id":"91801023","t":"夏","ym":"","d":"2021-08-08","lab":"hololive EN","tags":["バーチャルYouTuber", "一伊那尓栖", "小鳥遊キアラ", "森カリオペ", "ワトソン・アメリア", "がうる・ぐら"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"91312872","t":"夏","ym":"","d":"2021-07-17","lab":"hololive","tags":["バーチャルYouTuber", "天音かなた", "桐生ココ", "星街すいせい", "水着"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"87254319","t":"❤","ym":"","d":"2021-01-23","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい"],"dims":[[900,1200,1800,2400]],"pos":"50% 35%","cat":"fan"},
  {"id":"87098130","t":"星街すいせい「Maid」","ym":"","d":"2021-01-16","lab":"hololive","tags":["バーチャルYouTuber", "VTuber", "hololive", "星街すいせい", "私服", "メイド", "黒スト"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"86771770","t":"星街すいせい「着物」","ym":"","d":"2021-01-02","lab":"hololive","tags":["バーチャルYouTuber", "VTuber", "hololive", "星街すいせい", "私服", "着物"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"86560442","t":"星街すいせい「Christmas」","ym":"","d":"2020-12-26","lab":"hololive","tags":["バーチャルYouTuber", "VTuber", "hololive", "星街すいせい", "黒スト", "私服"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"86397683","t":"星街すいせい「British」","ym":"","d":"2020-12-19","lab":"hololive","tags":["バーチャルYouTuber", "VTuber", "hololive", "星街すいせい", "黒スト"],"dims":[[1200,750,2400,1500]],"pos":"50% 35%","cat":"fan"},
  {"id":"f-suisei","t":{"zh":"星街すいせい 塗鴉合集","en":"星街すいせい Doodle Log","ja":"星街すいせい らくがきまとめ"},"ym":"2020.10","d":"2020-10","lab":"hololive","tags":["バーチャルYouTuber", "hololive", "星街すいせい", "らくがき"],"dims":[[1200,1200,2500,2500],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,1500,2400],[750,1200,1500,2400],[900,1200,1800,2400],[900,1200,1500,2000]],"pos":"50% 35%","cat":"fan","pieces":true},
  {"id":"f-pw-mtm","t":{"zh":"VTuber 塗鴉合集","en":"VTuber Doodle Log","ja":"VTuber らくがきまとめ"},"ym":"2020.10","d":"2020-10","lab":"VTuber","tags":["バーチャルYouTuber", "らくがき"],"dims":[[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000]],"pos":"50% 35%","cat":"fan","pieces":true,"sk":[[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],0,[750,1200,2500,4000],[750,1200,2500,4000],[750,1200,2500,4000],0,[750,1200,2500,4000],0,0],"alt":{"1":[[750,1200,2500,4000],[750,1200,2500,4000]]}},
  {"id":"79077513","t":"台湾FF35新刊(中国語注意)","ym":"","d":"2020-01-24","lab":"アズールレーン","tags":["アズールレーン", "アドミラル・ヒッパー(アズールレーン)", "プリンツ・オイゲン(アズールレーン)", "ドイッチュラント(アズールレーン)", "アドミラル・グラーフ・シュペー(アズールレーン)", "私服"],"dims":[[800,1130],[800,1130],[1200,1200,2000,2000],[1200,960],[1200,960]],"pos":"50% 35%","cat":"fan"},
  {"id":"78848192","t":"プリンツ・オイゲン","ym":"","d":"2020-01-12","lab":"アズールレーン","tags":["アズールレーン", "プリンツ・オイゲン(アズールレーン)", "私服"],"dims":[[900,1200],[900,1200]],"pos":"50% 35%","cat":"fan"},
  {"id":"78715432","t":"ドイッチュラント","ym":"","d":"2020-01-05","lab":"アズールレーン","tags":["アズールレーン", "ドイッチュラント(アズールレーン)", "私服"],"dims":[[900,1200],[600,800]],"pos":"50% 35%","cat":"fan"},
  {"id":"78553188","t":"アドミラル・グラーフ・シュペー","ym":"","d":"2019-12-29","lab":"アズールレーン","tags":["アズールレーン", "アドミラル・グラーフ・シュペー(アズールレーン)", "私服"],"dims":[[900,1200],[600,800]],"pos":"50% 35%","cat":"fan"},
  {"id":"78409231","t":"アドミラル・ヒッパー","ym":"","d":"2019-12-22","lab":"アズールレーン","tags":["アズールレーン", "アドミラル・ヒッパー(アズールレーン)", "私服"],"dims":[[900,1200],[600,800]],"pos":"50% 35%","cat":"fan"},
  {"id":"o-3-3","t":"Original21","ym":"","d":"2024-03-31","lab":"Original Art","tags":[],"dims":[[800,1200,4000,6000]],"pos":"50% 35%","cat":"original","steps":{"n":3,"d":[800,1200,4000,6000]}},
  {"id":"o-3-2","t":"Original20","ym":"","d":"2024-03-29","lab":"Original Art","tags":[],"dims":[[800,1200,4000,6000]],"pos":"50% 35%","cat":"original","steps":{"n":6,"d":[800,1200,4000,6000]}},
  {"id":"o-3-1","t":"Original19","ym":"","d":"2024-03-22","lab":"Original Art","tags":[],"dims":[[800,1200,4000,6000]],"pos":"50% 35%","cat":"original"},
  {"id":"o-1","t":"Original18","ym":"","d":"2024-03-12","lab":"Original Art","tags":[],"dims":[[1200,600,5787,2894]],"pos":"50% 35%","cat":"original","steps":{"n":3,"d":[1200,600,5787,2894]}},
  {"id":"o-8","t":"Original17","ym":"","d":"2024-03-01","lab":"Original Art","tags":[],"dims":[[856,1200,5000,7011]],"pos":"50% 35%","cat":"original"},
  {"id":"o-58","t":"Original16","ym":"","d":"2023-11-15","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original"},
  {"id":"o-56","t":"Original15","ym":"","d":"2023-11-15","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original","proc":[["o-56.webp",1000,1600,4000,6400]]},
  {"id":"o-54","t":"Original14","ym":"","d":"2023-10-30","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original","proc":[["o-54.webp",1000,1600,4000,6400]]},
  {"id":"o-51","t":"Original13","ym":"","d":"2023-10-25","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original"},
  {"id":"o-48","t":"Original12","ym":"","d":"2023-10-25","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original"},
  {"id":"o-53","t":"Original11","ym":"","d":"2023-10-23","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original"},
  {"id":"o-50","t":"Original10","ym":"","d":"2023-10-23","lab":"Original Art","tags":[],"dims":[[750,1200,4000,6400]],"pos":"50% 35%","cat":"original"},
  {"id":"o-21","t":"Original09","ym":"","d":"2023-08-06","lab":"Original Art","tags":[],"dims":[[772,1200,3000,4666]],"pos":"50% 35%","cat":"original","proc":[["o-21.webp",1000,1555,3000,4666]]},
  {"id":"o-20","t":"Original08","ym":"","d":"2023-07-23","lab":"Original Art","tags":[],"dims":[[772,1200,3000,4666]],"pos":"50% 35%","cat":"original"},
  {"id":"o-9-4","t":"Original07","ym":"","d":"2023-01-31","lab":"Original Art","tags":[],"dims":[[600,1200,3000,6000]],"pos":"50% 35%","cat":"original"},
  {"id":"o-9-3","t":"Original06","ym":"","d":"2023-01-31","lab":"Original Art","tags":[],"dims":[[600,1200,3000,6000]],"pos":"50% 35%","cat":"original"},
  {"id":"o-9-2","t":"Original05","ym":"","d":"2023-01-31","lab":"Original Art","tags":[],"dims":[[600,1200,3000,6000]],"pos":"50% 35%","cat":"original"},
  {"id":"o-p3-2","t":"Original04","ym":"","d":"2022-09-26","lab":"Original Art","tags":[],"dims":[[1200,1000,3000,2500]],"pos":"50% 35%","cat":"original"},
  {"id":"o-p2","t":"Original03","ym":"","d":"2022-08-31","lab":"Original Art","tags":[],"dims":[[857,1200,2500,3500]],"pos":"50% 35%","cat":"original"},
  {"id":"o-65","t":"Original02","ym":"","d":"2021-05-15","lab":"Original Art","tags":[],"dims":[[750,1200,2500,4000]],"pos":"50% 35%","cat":"original"},
  {"id":"o-64","t":"Original01","ym":"","d":"2021-05-15","lab":"Original Art","tags":[],"dims":[[1200,750,4000,2500]],"pos":"50% 35%","cat":"original"},
  {"id":"76899789","t":"Underwater Room","ym":"","d":"2019-09-21","lab":"Original Art","tags":["女の子", "原創"],"dims":[[900,1200]],"pos":"50% 35%","cat":"original"}
];
/* works that became pieces of a collection: their old addresses (#w-<id>) open the piece (js/router.js) */
const MOVED = {"85812772":"f-suisei/4","86259443":"f-suisei/5","87418759":"f-suisei/6","88261414":"f-suisei/7"};

/* the home page carousel: every visit, and every press of Home, shows five of these works (HERO_N in home.js),
   picked and ordered at random;
   pos = the point the crop keeps in view (CSS object-position), on wide screens and phones alike;
   turn (optional) = show the picture turned 90 (clockwise) or -90 degrees; pos is then where it shows turned */
const HOME_SLIDES = [
  {"id":"139165109","pos":"80% 40%"},
  {"id":"137308455","pos":"34% 15%"},
  {"id":"146954644","pos":"36% 30%"},
  {"id":"147595537","pos":"80% 20%"},
  {"id":"137386797","pos":"42% 15%"},
  {"id":"137332578","pos":"15% 50%"},
  {"id":"142549210","pos":"35% 0%"},
  {"id":"146541232","pos":"33% 30%"},
  {"id":"137309925","pos":"10% 50%","turn":90},
  {"id":"148068024","pos":"40% 30%"}
];

/* the FF47 catalog (お品書き): with the goods, on a page of its own (#g-ff47-catalog), not on the works wall; its old
   address (#w-148499079) still leads there. ev: the event it is listed under on the goods page */
const CATALOGS = [
  {"id":"148499079","ev":"FF47","d":"2026-08-16","dims":[[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500],[1200,1200,1500,1500]],"bg":"img/goods-bg.webp","debut":{"zh":"Fancy Frontier 47・2026.08.21–22・花博爭豔館 J44","en":"Fancy Frontier 47 · Aug 21–22, 2026 · Taipei Expo Dome, booth J44","ja":"Fancy Frontier 47・2026.08.21–22・花博争艶館 J44"}}
];
/* goods, the newest event first (ev: the event, its section on the goods page), each event in its catalog's
   order (FF47: as in its お品書き). shine: the numbers of its pieces (img/goods-<slug>-<n>.webp) that are acrylic,
   which catch the light once out of the page (js/goods.js) */
const GOODS = [
  {"ev":"FF47","slug":"set-a","pg":0,"name":{"zh":"新刊套組 A","en":"New Release Set A","ja":"新刊セットA"},"eyebrow":{"zh":"2026 新刊","en":"2026 New Release","ja":"2026 新刊"},"price":100,"meta":{"zh":"fanart book ＋ 明信片組 ＋ 紙袋","en":"Fan art book + postcard set + paper bag","ja":"ファンアートブック＋ポストカードセット＋紙袋"},"list_title":"contents","items":{"zh":["202602–202608 mania8522191 fanart book（A5 橫式、全彩、12 頁）","明信片組（冰白珠光紙）","紙袋（舊款，擇一）"],"en":["202602–202608 mania8522191 fan art book (A5 landscape, full color, 12 pages)","Postcard set (ice-white pearl paper)","Paper bag (previous design, choose one)"],"ja":["202602–202608 mania8522191 ファンアートブック（A5横・フルカラー・12P）","ポストカードセット（アイスホワイトパール紙）","紙袋（旧デザイン・1種選択）"]},"works":[],"parts":[[-34,220,667,540],[421,298,732,544],[712,637,1042,1305]]},
  {"ev":"FF47","slug":"set-b","pg":1,"name":{"zh":"新刊套組 B","en":"New Release Set B","ja":"新刊セットB"},"eyebrow":{"zh":"2026 新刊","en":"2026 New Release","ja":"2026 新刊"},"price":600,"was":800,"meta":{"zh":"新刊套組 A ＋ 壓克力畫板 2 款 ＋ 吊飾 ＋ 紙袋","en":"Set A + 2 acrylic boards + keychain + paper bag","ja":"新刊セットA＋アクリルパネル2種＋キーホルダー＋紙袋"},"list_title":"contents","items":{"zh":["新刊套組 A（fanart book、明信片組、紙袋）","miComet「シュガーラッシュ」「Lollipop」壓克力畫板 15 × 10 cm","星街すいせい「ビビデバ」壓克力畫板 15 × 10 cm","星街すいせい「星をみる少女」壓克力吊飾 6 cm","紙袋（新款，擇一）27 × 20 cm"],"en":["New Release Set A (fan art book, postcard set, paper bag)","miComet「シュガーラッシュ」「Lollipop」 acrylic board, 15 × 10 cm","星街すいせい「ビビデバ」 acrylic board, 15 × 10 cm","星街すいせい「星をみる少女」 acrylic keychain, 6 cm","Paper bag (new design, choose one), 27 × 20 cm"],"ja":["新刊セットA（ファンアートブック・ポストカードセット・紙袋）","miComet「シュガーラッシュ」「Lollipop」アクリルパネル 15×10cm","星街すいせい「ビビデバ」アクリルパネル 15×10cm","星街すいせい「星をみる少女」アクリルキーホルダー 6cm","紙袋（新デザイン・1種選択）27×20cm"]},"note":{"zh":"購買新刊套組 B，彩印簽繪板可再折 NT$50。","en":"With Set B, printed shikishi boards are NT$50 off.","ja":"新刊セットBと同時購入で、カラー色紙がNT$50引き。"},"works":["147595537","142549210","148313240","f-chibi-ina","f-chibi-arare"],"parts":[[-145,-43,667,540],[-45,335,732,544],[441,209,514,376],[496,533,508,358],[865,222,194,308],[720,447,680,1004]],"shine":[3,4,5]},
  {"ev":"FF47","slug":"sign-board","pg":2,"name":{"zh":"彩印簽繪板","en":"Printed Shikishi Board","ja":"カラー色紙"},"eyebrow":"星街すいせい・miComet・あのそよ","price":150,"unit":true,"meta":{"zh":"21 × 15 cm・4 款","en":"21 × 15 cm · 4 designs","ja":"21×15cm・全4種"},"size":"21 × 15 cm","list_title":"designs","items":["星街すいせい × 宝鐘マリン「Chatter Chatter」","miComet「シュガーラッシュ」「Lollipop」","星街すいせい「ビビデバ」","あのそよ「ブレンドの香る窓辺で」"],"note":{"zh":"購買新刊套組 B，可再折 NT$50。","en":"NT$50 off with New Release Set B.","ja":"新刊セットBと同時購入でNT$50引き。"},"works":["146954644","147595537","142549210","148068024"],"parts":[[-91,210,649,466],[92,373,653,464],[349,474,682,513],[721,374,717,579]]},
  {"ev":"FF47","slug":"acrylic-board","pg":3,"name":{"zh":"壓克力畫板","en":"Acrylic Board","ja":"アクリルパネル"},"eyebrow":"miComet・星街すいせい・あのそよ","price":300,"unit":true,"meta":{"zh":"15 × 10 cm・3 款","en":"15 × 10 cm · 3 designs","ja":"15×10cm・全3種"},"size":"15 × 10 cm","list_title":"designs","items":["miComet「シュガーラッシュ」「Lollipop」","星街すいせい「ビビデバ」","あのそよ「ブレンドの香る窓辺で」"],"works":["147595537","142549210","148068024"],"parts":[[154,289,501,392],[60,535,514,376],[630,514,510,348]],"shine":[1,2,3]},
  {"ev":"FF47","slug":"keychain","pg":4,"name":{"zh":"壓克力吊飾","en":"Acrylic Keychain","ja":"アクリルキーホルダー"},"eyebrow":"星街すいせい・一伊那尓栖・仲町あられ","price":100,"unit":true,"meta":{"zh":"6 cm・3 款","en":"6 cm · 3 designs","ja":"6cm・全3種"},"size":"6 cm","list_title":"designs","items":["星街すいせい「星をみる少女」","厨二イナちゃん","仲町あられ"],"works":["148313240","f-chibi-ina","f-chibi-arare"],"parts":[[682,536,183,295],[442,294,195,307],[335,606,195,303]],"shine":[1,2,3]},
  {"ev":"FF47","slug":"playmat","pg":5,"name":{"zh":"「Chatter Chatter」桌遊滑鼠墊","en":"「Chatter Chatter」 Playmat","ja":"「Chatter Chatter」プレイマット"},"eyebrow":"星街すいせい × 宝鐘マリン","price":600,"meta":"70 × 40 cm","size":"70 × 40 cm","note":{"zh":"比舊款長 10 cm。","en":"10 cm longer than the previous version.","ja":"旧版より10cm長くなりました。"},"works":["146954644"],"parts":[[69,292,1062,617]]},
  {"ev":"FF47","slug":"stand","pg":6,"name":{"zh":"「起点‧終点」壓克力飯友套組","en":"「起点‧終点」 Mini Acrylic Stand Set","ja":"「起点‧終点」ミニアクリルスタンドセット"},"eyebrow":"星街すいせい","price":500,"was":600,"meta":{"zh":"高 6 cm・厚 8 mm・炫彩雙面印刷","en":"6 cm tall · 8 mm thick · holographic, double-sided print","ja":"高さ6cm・厚さ8mm・オーロラ両面印刷"},"size":{"zh":"高 6 cm、厚 8 mm","en":"6 cm tall, 8 mm thick","ja":"高さ6cm・厚さ8mm"},"spec":{"zh":"炫彩、雙面印刷","en":"Holographic, double-sided print","ja":"オーロラ・両面印刷"},"works":["140064972"],"parts":[[875,455,303,319],[734,451,176,301],[506,452,285,324],[314,447,327,337],[190,462,245,306],[7,458,276,317]],"shine":[1,2,3,4,5,6]},
  {"ev":"FF47","slug":"anosoyo","pg":7,"name":{"zh":"あのそよ套組","en":"AnoSoyo Set","ja":"あのそよセット"},"eyebrow":"BanG Dream!","price":400,"was":500,"meta":{"zh":"彩印簽繪板 ＋ 壓克力畫板 ＋ 紙袋","en":"Printed shikishi + acrylic board + paper bag","ja":"カラー色紙＋アクリルパネル＋紙袋"},"list_title":"contents","items":{"zh":["あのそよ「ブレンドの香る窓辺で」彩印簽繪板 21 × 15 cm","あのそよ「ブレンドの香る窓辺で」壓克力畫板 15 × 10 cm","あのそよ「ブレンドの香る窓辺で」紙袋 27 × 20 cm"],"en":["あのそよ「ブレンドの香る窓辺で」 printed shikishi, 21 × 15 cm","あのそよ「ブレンドの香る窓辺で」 acrylic board, 15 × 10 cm","あのそよ「ブレンドの香る窓辺で」 paper bag, 27 × 20 cm"],"ja":["あのそよ「ブレンドの香る窓辺で」カラー色紙 21×15cm","あのそよ「ブレンドの香る窓辺で」アクリルパネル 15×10cm","あのそよ「ブレンドの香る窓辺で」紙袋 27×20cm"]},"works":["148068024"],"parts":[[-109,298,717,579],[360,254,510,348],[558,393,890,981]],"shine":[2]},
  {"ev":"FF47","slug":"kikan","pg":8,"name":{"zh":"既刊大禮包","en":"Back Catalog Bundle","ja":"既刊セット"},"eyebrow":{"zh":"既刊","en":"Back Catalog","ja":"既刊"},"price":700,"meta":{"zh":"既刊、資料夾、明信片組、吊飾等","en":"Back issues, clear files, postcards, keychains and more","ja":"既刊・クリアファイル・ポストカード・キーホルダーなど"},"list_title":"contents","items":{"zh":["既刊、資料夾、明信片組、吊飾⋯等","壓克力畫板（擇一）","紙袋（擇一）"],"en":["Back issues, clear files, postcard sets, keychains and more","Acrylic board (choose one)","Paper bag (choose one)"],"ja":["既刊・クリアファイル・ポストカードセット・キーホルダーなど","アクリルパネル（1種選択）","紙袋（1種選択）"]},"works":[],"parts":[[436,282,865,721],[151,187,587,639],[-59,78,384,384],[-61,298,344,345],[-51,603,322,316]]}
];

/* art books, newest first: pages[0] is the cover spread, then inside pages in order; blur = pages shown only blurred;
   works (optional) = works on this site printed in it, so their tags' pages list the book (js/tag.js) */
const BOOKS = [
  {"slug":"ff47","mat":"gloss","ev":"FF47","t":"202602- 202608 mania8522191 ART BOOK 01","size":"a5land","pp":12,"print":"color","ym":"2026.08","works":["142549210","148068024","146954644","147595537"],"pages":[[1400,493,5787,2039],[1400,493,5787,2039],[1400,493,5787,2039]]},
  {"slug":"ff46","mat":"ivory","ev":"FF46","t":"202505- 202602 HOSHIMACHI SUISEI ROUGH BOOK","size":"a5land","pp":12,"print":"color","ym":"2026.02","works":["137386797","137332578","137308455"],"pages":[[1400,493,5788,2039],[1400,493,5788,2039],[1400,493,5788,2039]]},
  {"slug":"ff45","mat":"ivory","tk":0.027,"rtl":true,"ev":"FF45","t":"mania8522191 Original R18 Manga Project ROUGH BOOK 01","size":"a4sq","pp":40,"print":"mono","ym":"2025.08","pages":[[1400,700,5787,2894],[1400,700],[1400,700]],"blur":[1,2]},
  {"slug":"ff44","mat":"ivory","tk":0.027,"ev":"FF44","t":"MIRA93 vol.5","size":"a4sq","pp":36,"print":"color","ym":"2025.02","pages":[[1400,700,5787,2894],[1400,700,5787,2893],[1400,700,5787,2893]]},
  {"slug":"ff43","mat":"ivory","foil":"blue","ev":"FF43","t":"MIRA93 vol.3.5","size":"a4sq","pp":20,"print":"color","ym":"2024.08","pages":[[1400,700,5787,2894],[1400,700,5787,2894],[1400,700,5787,2894]]},
  {"slug":"ff42","mat":"ivory","ev":"FF42","t":"MIRA93 vol.3","size":"a4sq","pp":20,"print":"color","ym":"2024.02","pages":[[1400,700,5787,2894],[1400,700,5787,2894],[1400,700,5787,2894]]},
  {"slug":"ff41","mat":"ivory","ev":"FF41","t":"MIRA93 vol.2","size":"a4sq","pp":20,"print":"color","ym":"2023.08","pages":[[1400,700,5787,2894],[1400,700,5787,2894],[1400,700,5787,2894]]},
  {"slug":"ff40","mat":"ivory","ev":"FF40","t":"MIRA93 vol.1","size":"a4sq","pp":20,"print":"color","ym":"2023.02","pages":[[1400,700,5787,2894],[1400,700,5787,2894],[1400,700,5787,2894]]},
  {"slug":"ff38","mat":"matte","ev":"FF38","t":"Fimmel: Comet2","size":"b5","pp":28,"print":"color","ym":"2022.02","pages":[[1400,988,5018,3541],[1400,988,5015,3540],[1400,988,5015,3540]]},
  {"slug":"ff37","mat":"ivory","ev":"FF37","t":"Fimmel: Comet","size":"b5","pp":20,"print":"color","ym":"2021.08","pages":[[1400,988,5018,3541],[1400,988,5015,3540],[1400,988,5015,3540]]}
];

/* the Fan Art wall's character buttons, each named as the tag its works carry (js/tag.js): "shown" always,
   "more" behind "more characters"; a name without works is left out; one character each, no duos (the user,
   2026-12-13: 1 3 8 9 按鈕移除), their button without the series in brackets (js/tag.js) */
const CHARACTERS = {
  "shown":["星街すいせい","さくらみこ","宝鐘マリン"],
  "more":["千早愛音","長崎そよ","がうる・ぐら","猫又おかゆ","戌神ころね","AZKi","森カリオペ","一伊那尓栖","ワトソン・アメリア","小鳥遊キアラ","戌亥とこ","天音かなた","桐生ココ","聖園ミカ","仲正イチカ","天童アリス","高垣楓","アドミラル・ヒッパー(アズールレーン)","プリンツ・オイゲン(アズールレーン)","アドミラル・グラーフ・シュペー(アズールレーン)","ドイッチュラント(アズールレーン)"]
};
/* the words a work's tags and gold label show, in each language (the user, 2026-12-18: 作品上的金字小標跟tag，都改成要被
   翻譯的文字 … vtuber公司名稱不用翻中，用英文就好); a missing language shows the tag as it is (pixiv's, Japanese), which
   stays the tag itself, in its address */
const TAG_TR = {"にじさんじ": {"zh": "NIJISANJI", "en": "NIJISANJI"}, "神椿スタジオ": {"zh": "KAMITSUBAKI STUDIO", "en": "KAMITSUBAKI STUDIO"}, "HololiveEN": {"zh": "hololive EN", "en": "hololive EN", "ja": "ホロライブEN"}, "アズールレーン": {"zh": "碧藍航線", "en": "Azur Lane"}, "アイドルマスターシンデレラガールズ": {"zh": "偶像大師 灰姑娘女孩", "en": "THE IDOLM@STER CINDERELLA GIRLS"}, "バンドリ": {"zh": "BanG Dream!", "en": "BanG Dream!"}, "BanG_Dream!": {"zh": "BanG Dream!", "en": "BanG Dream!"}, "ガールズバンドクライ": {"zh": "少女樂團 吶喊吧", "en": "Girls Band Cry"}, "ブルーアーカイブ": {"zh": "蔚藍檔案", "en": "Blue Archive"}, "バーチャルYouTuber": {"zh": "虛擬YouTuber", "en": "Virtual YouTuber"}, "私服": {"zh": "便服", "en": "Casual clothes"}, "黒スト": {"zh": "黑絲襪", "en": "Black stockings"}, "水着": {"zh": "泳裝", "en": "Swimsuit"}, "らくがき": {"zh": "塗鴉", "en": "Doodle"}, "メイド": {"zh": "女僕", "en": "Maid"}, "着物": {"zh": "和服", "en": "Kimono"}, "女の子": {"zh": "女孩", "en": "Girl"}, "原創": {"zh": "原創", "en": "Original", "ja": "オリジナル"}, "Original Art": {"zh": "原創作品", "en": "Original Art", "ja": "オリジナル"}, "hololive": {"zh": "hololive", "en": "hololive", "ja": "ホロライブ"}, "hololive EN": {"ja": "ホロライブEN"}};
/* a character button's name where it is not the tag's (the user, 2026-12-16: 一伊那尓栖 改成 Ninomae Ina'nis, and the
   rest of hololive English too); people's names are not translated otherwise, in tags too (the user, 2026-12-18:
   人名不要翻譯  tag裡的也改回去) */
const CHAR_NAMES = {"一伊那尓栖": "Ninomae Ina'nis", "がうる・ぐら": "Gawr Gura", "森カリオペ": "Mori Calliope", "ワトソン・アメリア": "Watson Amelia", "小鳥遊キアラ": "Takanashi Kiara"}

/* conventions I take part in: js/event.js lists the ones not over yet as coming (the next one also on the home page),
   the rest as past. from / to: the first and last day; venue and city in each language */
const EVENTS = [
  {"name":"Fancy Frontier 48","from":"2027-02-19","to":"2027-02-21","venue":{"zh":"花博爭豔館","en":"Expo Dome","ja":"花博争艶館"},"city":{"zh":"台北","en":"Taipei","ja":"台北"}},
  {"name":"Fancy Frontier 47","from":"2026-08-21","to":"2026-08-23","venue":{"zh":"花博爭豔館","en":"Expo Dome","ja":"花博争艶館"},"city":{"zh":"台北","en":"Taipei","ja":"台北"}}
];

/* Fan Photos (/fans, js/fanphotos.js): photos of my goods taken by the people who bought them, picked and added
   by me with tools/fan_photos.py, newest first, shown like the works. Each is one photo or a set of them (one car, one
   share): id (its page /fans/<the number in it>), pics [W, H, ZW, ZH] of each photo (img/fans/<id>_<n>.webp,
   n from 1; the full size in img/fans/z/ when bigger), and when known: type (what it is, its title instead of its
   number: a kind with words in js/i18n.js, fans.type.<kind>; itasha, a car wrapped in the art), by (who took it, their
   account: the subtitle under its title), url (their post), goods (the slugs of the goods in it), d (the day it was
   shared) */
const FAN_PHOTOS = [
  {"id":"fp-010","d":"2023-12-24","type":"goods","pics":[[1200,1200,2048,2048]],"by":"@aurwoora","posts":[{"url":"https://x.com/aurwoora/status/1738592658778648689","av":true,"d":"2023-12-24","pics":[1],"name":"Auraaa","text":"comic fiesta 2023 done!!\nEveryone was so lovely, can't wait to meet again next year!\nHope I tagged everyone 😭"}]},
  {"id":"fp-009","d":"2023-09-04","type":"goods","pics":[[1024,768]],"by":"@mlo_8828","posts":[{"url":"https://x.com/mlo_8828/status/1698632287041229144","av":true,"d":"2023-09-04","pics":[1],"name":"B帽子楓茉｜もみじも","text":"收到Mania老師的星街新刊了☄️☄️☄️😭🙏 @mania8522191\n裡面每張圖搭配歌詞真的好好看……配CD也很棒……滑鼠墊選了最喜歡的款！！！非常謝謝老師的新刊～！！😭🙏"}]},
  {"id":"fp-008","d":"2020-08-24","type":"goods","pics":[[1200,842,1528,1072],[708,1200,982,1665],[712,1200,986,1661]],"by":"@ns_zkh","posts":[{"url":"https://x.com/ns_zkh/status/1297729569164673024","av":true,"d":"2020-08-24","pics":[1,2,3],"name":"櫻井🌸侑","text":"台灣 8/22~8/23開拓動漫祭\nFF36    戰利品\n\n攤位：Mania\n作者：Mania\nFimmeL Vol.5: Hololive's summer vacation\nHololive Gamers  掛軸\n\n@mania8522191 #白上フブキ #戌神ころね #猫又おかゆ #大神ミオ  #ホロライブ #絵フブキ #絵かゆ #できたてころね #みおーん絵 #ボイスのミオかわいい"}]},
  {"id":"fp-007","d":"2023-04-30","type":"artbook","pics":[[1200,1022,2048,1744]],"by":"@Schneerest_MPM","goods":["ff40"],"posts":[{"url":"https://x.com/Schneerest_MPM/status/1652595515039813632","av":true,"d":"2023-04-30","pics":[1],"name":"八郎(ひー郎)/BEAT担当/宝鐘海賊団プラモ部☄️🏴‍☠️🎧️🔧","text":"Mania(@mania8522191)様\n\n今回初めてすいちゃん関連も\n買ってみようかと思ってた時に\n友人から勧められ新刊を頂きました\n鮮やかでとても好きな色使いでした\n割と早めに行ったつもりでしたが\nアクスタ他新刊セットも\n無くなってたのは残念でしたが\nまたご縁があれば🙇‍♂️🙇‍♂️🙇‍♂️\n\n#ホロクル #ホロクル5th"}]},
  {"id":"fp-006","d":"2022-05-20","type":"itasha","pics":[[1200,800,2048,1365],[800,1200,1365,2048],[1200,800,2048,1365],[1200,799,2048,1364],[1200,800,2048,1365],[1200,797,2048,1360],[1200,800,2048,1365]],"by":"@AO_stamin","posts":[{"url":"https://x.com/AO_stamin/status/1527648722397450242","name":"AO_garage名北","av":true,"d":"2022-05-20","pics":[1,2,3],"text":"「ゆーあーきんぐ」\nホロライブ0期生アイドルVtuber\n星街すいせいさんを貼らせていただきました～！！\n実はボディー色もすいちゃんに寄せましたw\nイラスト:Mania先生@mania8522191\nデザイン/施工/撮影:うど@udo_woodo\nフォント:ゆうたONE様@yuta_ptv\n#ほしまちぎゃらりー"}]},
  {"id":"fp-001","pics":[[1200,900,4032,3024]]},
  {"id":"fp-002","pics":[[1200,669,5308,2961]]},
  {"id":"fp-003","pics":[[960,720]]},
  {"id":"fp-004","d":"2023-03-19","type":"itasha","pics":[[1200,900,3648,2736],[1200,900,3648,2736],[1200,900,3648,2736],[1200,900,3648,2736],[1200,900,3648,2736],[900,1200,2736,3648],[1200,900,3648,2736]],"by":"@icchy_hsym","posts":[{"url":"https://x.com/icchy_hsym/status/1637237428602945536","name":"いっちー","av":true,"d":"2023-03-19","pics":[4,5,6,7],"text":"「お気に召したなら共にゆこう、道連れにしてあげるわ」\n\nホロライブ0期生の星街すいせい2ndライブの新衣装に貼り替えました☄️\nライブ見て貼らずには居られなかった…\n\nイラスト : Mania(@mania8522191)様\n\n印刷 : Sakata Designers(@sakatandao)様\n\n#ほしまちぎゃらりー\n#星街すいせい\n#ホロライブ"}]},
  {"id":"fp-005","d":"2026-12-06","type":"itasha","pics":[[1200,900,4032,3024],[1200,800,5976,3984],[1200,800,4096,2730],[1200,800,4096,2730]],"by":"@benzbird1","posts":[{"url":"https://x.com/benzbird1/status/2129493932535120114","name":"RiN","av":true,"d":"2026-12-06","pics":[3,[1200,800,4096,2730],4,[1200,800,4096,2730],[800,1200,2730,4096]],"text":"\"瞬いたソワレ 今だ!\"\n\n\"寝息を立てる太陽の目を盗ん で\"\n\n\"大脱走さ 逃げ出そうぜ!\"\n\nHololive 0期生-星街すいせい\n\nソワレのMVに登場する華やかなステージの要素を取り入れ、満天の星が輝く夜空と引き立て合うデザインで輝きに満ちた作品が仕上げました\n\n一人の星詠みとして、すいちゃんの歌は自分の人生のあらゆる場面で、いつも私に寄り添ってくれました\n\n歌に救われてきた自分も、今度はその想いに応えたい気持ちを込めて、今回の作品には自分のすべてを注ぎ込みました\n\nすいちゃんに出会えて本当によかった\n\nこれからも頂点を目指して、突き進んでください！\n\n#星街すいせい\n#ほしまちぎゃらりー\n#きらめくほしまち\n#痛車"}]}
];
