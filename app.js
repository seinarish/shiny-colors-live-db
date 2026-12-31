// sync_pages packs repeated strings by column. Direct development builds
// already have arrays. Expand each published table once, in source order.
for(const key of ['live','attendance']){
 const cols=db[key].columns
 if(!cols)continue
 const rows=new Array(cols[0][1].length)
 for(let i=0;i<rows.length;i++){
  const row=rows[i]=new Array(cols.length)
  for(let j=0;j<cols.length;j++)row[j]=cols[j][0][cols[j][1][i]]
 }
 db[key]=rows
}
const $=s=>document.querySelector(s), main=$('main')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const unique=a=>[...new Set(a.filter(Boolean))]
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/\s/g,'')
const date=x=>x.replace(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'))
const labels={song:'楽曲',event:'公演',album:'アルバム'}
const songAliases=new Map()
// Search only. These phrases are not accepted as answers to song quizzes.
const songSearchHints=new Map([
 ['キャットスクワッド',['ねこ','猫']],
 ['Happy Funny Lucky',['えびもめ','えび揉め','えびもーめ','えぶりもーめんと','every moment']],
 ['トライアングル',['てんき','おてんき','天気','お天気']],
 ['NEO THEORY FANTASY',['ていやーん','ていやーん！','ていやん','てやーん']],
 ['チョコデート・サンデー',['げつようび','月曜日']],
 ['カウントダウンラブ',['そろりそろりとまいります','そろりそろりと参ります','そろりそろりと参ります！']]
])
const url=(k,n)=>'#'+k+'/'+encodeURIComponent(k==='song'?songAliases.get(n)??n:n)
const link=(k,n)=>'<a href="'+url(k,n)+'">'+esc(n)+'</a>'
const list={song:[],event:[],album:[],live:[]}
const dayFormat=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'})
function bucket(map,key,item){if(!map.has(key))map.set(key,[]);map.get(key).push(item)}
function add(k,name,day,info,tag,rows,extra=''){
 list[k].push({name,day:date(day),info,tag,rows,extra,text:norm([name,day,info,tag,extra,...rows.flat()].join(' '))})
}
// Same short names as the share images, plus spoken titles and fan abbreviations.
const eventShortNames={"近藤玲奈 ファンミーティング2023『Revolution〜れいれいが生まれた日〜』 昼の部":"近藤玲奈 ファンミ2023 昼の部","近藤玲奈 ファンミーティング2023『Revolution〜れいれいが生まれた日〜』 夜の部":"近藤玲奈 ファンミ2023 夜の部","近藤玲奈 誕生祭 Last Teen Live〜れいれいワールド〜 昼の部":"近藤玲奈 Last Teen Live 昼の部","近藤玲奈 誕生祭 Last Teen Live〜れいれいワールド〜 夜の部":"近藤玲奈 Last Teen Live 夜の部","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 東京会場1回目":"BW01リリイベ 東京会場1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 東京会場2回目":"BW01リリイベ 東京会場2回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 大阪会場1回目":"BW01リリイベ 大阪会場1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 大阪会場2回目":"BW01リリイベ 大阪会場2回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 02 ヒカリのdestination発売記念イベント 1回目":"BW02リリイベ 1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 02 ヒカリのdestination発売記念イベント 2回目":"BW02リリイベ 2回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 03 バベルシティ・グレイス発売記念イベント 1回目":"BW03リリイベ 1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 03 バベルシティ・グレイス発売記念イベント 2回目":"BW03リリイベ 2回目","TGS2018「アイドルマスターシャイニーカラーズ」 トーク&ミニライブ～Light Up!!! illumination STARS～":"TGS2018 イルミネ トーク＆ミニライブ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 04 夢咲きAfter school発売記念イベント 1回目":"BW04リリイベ 1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 04 夢咲きAfter school発売記念イベント 2回目":"BW04リリイベ 2回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 05 アルストロメリア発売記念イベント 1回目":"BW05リリイベ 1回目","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 05 アルストロメリア発売記念イベント 2回目":"BW05リリイベ 2回目","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY1":"1st DAY1","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY2 昼公演":"1st DAY2 昼公演","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY2 夜公演":"1st DAY2 夜公演","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年4月21日(日)公演】第一回":"FW01リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年4月21日(日)公演】第二回":"FW01リリイベ 第二回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年5月5日(日)公演】第一回":"FW01リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年5月5日(日)公演】第二回":"FW01リリイベ 第二回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 02発売記念イベント第一回":"FW02リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 02発売記念イベント第二回":"FW02リリイベ 第二回","20th Anniversary Live ランティス祭り2019 A・R・I・G・A・T・O ANISONG DAY-02":"ランティス祭り2019 DAY-02","THE IDOLM@STER SHINY COLORS FR@GMENT WING 03発売記念イベント第一回":"FW03リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 03発売記念イベント第二回":"FW03リリイベ 第二回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 04発売記念イベント第一回":"FW04リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 04発売記念イベント第二回":"FW04リリイベ 第二回","THE IDOLM@STER SHINY COLORS SUMMER PARTY 2019 昼公演":"サマパ 昼公演","THE IDOLM@STER SHINY COLORS SUMMER PARTY 2019 夜公演":"サマパ 夜公演","THE IDOLM@STER SHINY COLORS FR@GMENT WING 05発売記念イベント第一回":"FW05リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 05発売記念イベント第二回":"FW05リリイベ 第二回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 06発売記念イベント第一回":"FW06リリイベ 第一回","THE IDOLM@STER SHINY COLORS FR@GMENT WING 06発売記念イベント第二回":"FW06リリイベ 第二回","バンダイナムコエンターテインメントフェスティバル DAY2":"バンナムフェス DAY2","283プロダクション プロデューサー感謝祭～1.5 Anniversary Festival!!～":"1.5th","フジテレビ『この指と～まれ！season4 TIFオンライン2020直前SP』":"この指と～まれ！ TIF2020直前SP","TOKYO IDOL FESTIVAL オンライン 2020 Day1":"TIF オンライン 2020 DAY1","THE IDOLM@STER SHINY COLORS MUSIC DAWN DAY1":"MUSIC DAWN DAY1","THE IDOLM@STER SHINY COLORS MUSIC DAWN DAY2":"MUSIC DAWN DAY2","「アイドルマスター ポップリンクス」ポプマス生配信 特別版！〜みんなでPOPLINKS TUNE!!!!! SP〜":"ポプマス生配信 特別版","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY DAY1":"2nd DAY1","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY DAY2":"2nd DAY2","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / NAGOYA DAY1":"3rd 名古屋 DAY1","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / NAGOYA DAY2":"3rd 名古屋 DAY2","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / TOKYO DAY1":"3rd 東京 DAY1","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / TOKYO DAY2":"3rd 東京 DAY2","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / FUKUOKA DAY1":"3rd 福岡 DAY1","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / FUKUOKA DAY2":"3rd 福岡 DAY2","THE IDOLM@STER SHINY COLORS L@YERED WING 02発売記念イベント 第一回":"LW02リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 02発売記念イベント 第二回":"LW02リリイベ 第二回","THE IDOLM@STER SHINY COLORS L@YERED WING 03発売記念イベント 第一回":"LW03リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 03発売記念イベント 第二回":"LW03リリイベ 第二回","「Bilibili World2021上海×日本特設会場」アイドルマスター特別ステージ":"Bilibili World 2021 アイマス","THE IDOLM@STER SHINY COLORS L@YERED WING 04発売記念イベント 第一回":"LW04リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 04発売記念イベント 第二回":"LW04リリイベ 第二回","THE IDOLM@STER SHINY COLORS L@YERED WING 05発売記念イベント 第一回":"LW05リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 05発売記念イベント 第二回":"LW05リリイベ 第二回","スタマス発売直前！アイドルマスター スターリットシーズン　スペシャルトーク＆ステージ":"スタマス発売直前 トーク＆ステージ","THE IDOLM@STER SHINY COLORS 283フェス 2021 Happy Buffet! DAY1":"283フェス DAY1","THE IDOLM@STER SHINY COLORS 283フェス 2021 Happy Buffet! DAY2":"283フェス DAY2","THE IDOLM@STER SHINY COLORS L@YERED WING 06発売記念イベント 第一回":"LW06リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 06発売記念イベント 第二回":"LW06リリイベ 第二回","THE IDOLM@STER SHINY COLORS L@YERED WING 07発売記念イベント 第一回":"LW07リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 07発売記念イベント 第二回":"LW07リリイベ 第二回","THE IDOLM@STER SHINY COLORS L@YERED WING 08発売記念イベント 第一回":"LW08リリイベ 第一回","THE IDOLM@STER SHINY COLORS L@YERED WING 08発売記念イベント 第二回":"LW08リリイベ 第二回","THE IDOLM@STER SHINY COLORS Xmas Party -Silent night- DAY1":"クリパ DAY1","THE IDOLM@STER SHINY COLORS Xmas Party -Silent night- DAY2":"クリパ DAY2","THE IDOLM@STER SHINY COLORS 4thLIVE 空は澄み、今を越えて。 DAY1":"4th DAY1","THE IDOLM@STER SHINY COLORS 4thLIVE 空は澄み、今を越えて。 DAY2":"4th DAY2","バンダイナムコエンターテインメントフェスティバル 2nd DAY1":"バンナムフェス 2nd DAY1","バンダイナムコエンターテインメントフェスティバル 2nd DAY2":"バンナムフェス 2nd DAY2","TOKYO IDOL FESTIVAL 2022 08.06 sat supported by にしたんクリニック":"TIF 2022","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE SETSUNA BEAT DAY1":"SETSUNA BEAT DAY1","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE SETSUNA BEAT DAY2":"SETSUNA BEAT DAY2","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE MUGEN BEAT DAY1":"MUGEN BEAT DAY1","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE MUGEN BEAT DAY2":"MUGEN BEAT DAY2","THE IDOLM@STER ORCHESTRA CONCERT 〜SYMPHONY OF FIVE STARS!!!!! 〜 DAY1":"オケマス DAY1","リスアニ！LIVE 2023 SATURDAY STAGE":"リスアニ 2023 SATURDAY","THE IDOLM@STER SHINY COLORS PANOR@MA WINGシリーズ完走記念イベント 第一回":"PW完走リリイベ 第一回","THE IDOLM@STER SHINY COLORS PANOR@MA WINGシリーズ完走記念イベント 第二回":"PW完走リリイベ 第二回","THE IDOLM@STER M@STERS OF IDOL WORLD!!!!! 2023 DAY1":"MOIW 2023 DAY1","THE IDOLM@STER M@STERS OF IDOL WORLD!!!!! 2023 DAY2":"MOIW 2023 DAY2","THE IDOLM@STER SHINY COLORS 5thLIVE If I_wings. DAY1":"5th DAY1","THE IDOLM@STER SHINY COLORS 5thLIVE If I_wings. DAY2":"5th DAY2","アイドルマスター シャイニーカラーズ 新作ゲーム制作発表会":"新作ゲーム制作発表会","283PRODUCTION SOLO PERFORMANCE LIVE「我儘なまま」 DAY1":"我儘なまま DAY1","283PRODUCTION SOLO PERFORMANCE LIVE「我儘なまま」 DAY2":"我儘なまま DAY2","THE IDOLM@STER SHINY COLORS “CANVAS” 01〜04発売記念イベント 第一回":"CA01〜04リリイベ 第一回","THE IDOLM@STER SHINY COLORS “CANVAS” 01〜04発売記念イベント 第二回":"CA01〜04リリイベ 第二回","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 開催直前スペシャル配信":"5.5th 開催直前スペシャル配信","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 DAY1":"5.5th DAY1","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 DAY2":"5.5th DAY2","異次元フェス開催記念音楽番組　MUSIC BIGBANG！":"異次元フェス MUSIC BIGBANG！","異次元フェス アイドルマスター★♥︎ラブライブ！歌合戦 DAY1":"異次元フェス DAY1","異次元フェス アイドルマスター★♥︎ラブライブ！歌合戦 DAY2":"異次元フェス DAY2","THE IDOLM@STER SHINY COLORS “CANVAS” 05〜08発売記念イベント 第一回":"CA05〜08リリイベ 第一回","THE IDOLM@STER SHINY COLORS “CANVAS” 05〜08発売記念イベント 第二回":"CA05〜08リリイベ 第二回","リスアニ！LIVE 2024 SATURDAY STAGE":"リスアニ 2024 SATURDAY","リスアニ！LIVE 2024 SUNDAY STAGE":"リスアニ 2024 SUNDAY","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Brilliant Blooms DAY1":"6th 大阪 DAY1","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Brilliant Blooms DAY2":"6th 大阪 DAY2","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Fantastic Fireworks DAY1":"6th 横浜 DAY1","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Fantastic Fireworks DAY2":"6th 横浜 DAY2","THE IDOLM@STER SHINY COLORS LIVE FUN!! -Beyond the Blue sky- DAY1":"LIVE FUN!! DAY1","THE IDOLM@STER SHINY COLORS LIVE FUN!! -Beyond the Blue sky- DAY2":"LIVE FUN!! DAY2","TOKYO IDOL FESTIVAL 2024 08.04 sun supported by にしたんクリニック":"TIF 2024","THE IDOLM@STER SHINY COLORS ECHOES 02発売記念イベント 第一回":"EC02リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 02発売記念イベント 第二回":"EC02リリイベ 第二回","283 PRODUCTION MUSIC SCENE":"MUSIC SCENE","Animelo Summer Live 2024 -Stargazer- DAY3":"アニサマ 2024 DAY3","THE IDOLM@STER SHINY COLORS 6.5th Anniversary LIVE \"Chapter 283\" DAY1":"6.5th DAY1","THE IDOLM@STER SHINY COLORS 6.5th Anniversary LIVE \"Chapter 283\" DAY2":"6.5th DAY2","THE IDOLM@STER SHINY COLORS Song for Prism Happier / 枕木の歌 / 時限式狂騒ワンダーランド / LINKs連動発売記念イベント 第一回":"シャニソン Happier ほか 連動リリイベ 第一回","THE IDOLM@STER SHINY COLORS Song for Prism Happier / 枕木の歌 / 時限式狂騒ワンダーランド / LINKs連動発売記念イベント 第二回":"シャニソン Happier ほか 連動リリイベ 第二回","THE IDOLM@STER SHINY COLORS ECHOES 03発売記念イベント 第一回":"EC03リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 03発売記念イベント 第二回":"EC03リリイベ 第二回","THE IDOLM@STER SHINY COLORS ECHOES 04発売記念イベント 第一回":"EC04リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 04発売記念イベント 第二回":"EC04リリイベ 第二回","THE IDOLM@STER SHINY COLORS ECHOES 06発売記念イベント 第一回":"EC06リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 06発売記念イベント 第二回":"EC06リリイベ 第二回","M@STER EXPO LIVE SHOWCASE { “THE CUBE” ( 1535114 ) }":"EXPO THE CUBE 1","M@STER EXPO LIVE SHOWCASE { “THE CUBE” ( 6151851920 ) }":"EXPO THE CUBE 2","283 Production LIVE Performance [liminal;marginal;eternal] [never;1]":"lme [never;1]","283 Production LIVE Performance [liminal;marginal;eternal] [odd;2]":"lme [odd;2]","283 Production LIVE Performance [liminal;marginal;eternal] [or;3]":"lme [or;3]","283 Production LIVE Performance [liminal;marginal;eternal] [even;4]":"lme [even;4]","THE IDOLM@STER SHINY COLORS ECHOES 05発売記念イベント 第一回":"EC05リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 05発売記念イベント 第二回":"EC05リリイベ 第二回","THE IDOLM@STER SHINY COLORS ECHOES 07発売記念イベント 第一回":"EC07リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 07発売記念イベント 第二回":"EC07リリイベ 第二回","リスアニ！LIVE 2025 SATURDAY STAGE":"リスアニ 2025 SATURDAY","リスアニ！LIVE 2025 リスアニ！LIVE 2025 SUNDAY STAGE":"リスアニ 2025 SUNDAY","THE IDOLM@STER SHINY COLORS ECHOES 01発売記念イベント 第一回":"EC01リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 01発売記念イベント 第二回":"EC01リリイベ 第二回","THE IDOLM@STER SHINY COLORS ECHOES 08発売記念イベント 第一回":"EC08リリイベ 第一回","THE IDOLM@STER SHINY COLORS ECHOES 08発売記念イベント 第二回":"EC08リリイベ 第二回","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism DAY1":"シャニアニ2nd DAY1","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism DAY2":"シャニアニ2nd DAY2","MUSIC SCENE SPECIAL LIVE":"MUSIC SCENE SPECIAL","THE IDOLM@STER SHINY COLORS Song for Prism 裸足じゃイラレナイ / 明日もBeautiful Day / ハナムケのハナタバ / 青空連動発売記念イベント 第一回":"シャニソン 裸足じゃイラレナイ ほか 連動リリイベ 第一回","THE IDOLM@STER SHINY COLORS Song for Prism 裸足じゃイラレナイ / 明日もBeautiful Day / ハナムケのハナタバ / 青空連動発売記念イベント 第二回":"シャニソン 裸足じゃイラレナイ ほか 連動リリイベ 第二回","283 Production LIVE Performance Uka, Larva,1":"Uka, Larva,1","283 Production LIVE Performance Uka, Pupa,2":"Uka, Pupa,2","283 Production LIVE Performance Uka, Imago,3":"Uka, Imago,3","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- first quadrant DAY1":"7th 円環 福岡 DAY1","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- first quadrant DAY2":"7th 円環 福岡 DAY2","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- second quadrant DAY1":"7th 円環 横浜 DAY1","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- second quadrant DAY2":"7th 円環 横浜 DAY2","THE IDOLM@STER 20th anniversary ORCHESTRA CONCERT SYMPHONY OF BRILLIANT STARS 夜公演":"オケマス 20周年 夜公演","THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord- 昼公演":"シャニオケ Radiant Chord 昼公演","THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord- 夜公演":"シャニオケ Radiant Chord 夜公演","THE IDOLM@STER SHINY COLORS -Shiny Party- in Shanghai 2025 昼公演":"シャニパin上海 2025 昼公演","THE IDOLM@STER SHINY COLORS -Shiny Party- in Shanghai 2025 夜公演":"シャニパin上海 2025 夜公演","THE IDOLM@STER 20th anniversary special party アイ MUST GO ON!! これからもアイマスですよ！ 20th特別生配信イベント":"アイマス20周年 アイ MUST GO ON!!","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- third quadrant DAY1":"7th 円環 愛知 DAY1","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- third quadrant DAY2":"7th 円環 愛知 DAY2","ナガノアニエラフェスタ2025 DAY2":"アニエラ2025 DAY2","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- fourth quadrant DAY1":"7th 円環 青森 DAY1","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- fourth quadrant DAY2":"7th 円環 青森 DAY2","「IDO ACG EXPO 51st」THE IDOLM@STER SHINY COLORS -Shiny Stage- in Beijing IDO":"Shiny Stage 北京 IDO 51st","THE IDOLM@STER SHINY COLORS 7th LIVE TOUR 螺旋 -Halo around- \"The origin on the axes\" DAY1":"7th 螺旋 DAY1","THE IDOLM@STER SHINY COLORS 7th LIVE TOUR 螺旋 -Halo around- \"The origin on the axes\" DAY2":"7th 螺旋 DAY2","THE IDOLM@STER M@STERS OF IDOL WORLD 2025 DAY1":"MOIW 2025 DAY1","THE IDOLM@STER M@STERS OF IDOL WORLD 2025 DAY2":"MOIW 2025 DAY2","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Abnegatio (I) –":"騎士団 Abnegatio (I)","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Odium (II) –":"騎士団 Odium (II)","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Cupiditas (III) –":"騎士団 Cupiditas (III)","リスアニ！LIVE 2026 SATURDAY STAGE":"リスアニ 2026 SATURDAY","THE IDOLM@STER SHINY COLORS シャニマス大感謝祭！ 〜283スポーツフェスティバル〜 DAY1":"大感謝祭 DAY1","THE IDOLM@STER SHINY COLORS シャニマス大感謝祭！ 〜283スポーツフェスティバル〜 DAY2":"大感謝祭 DAY2","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x01; initialize()":"シンギュラリティ 0x01","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x02; evolve()":"シンギュラリティ 0x02","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x03; overflow()":"シンギュラリティ 0x03","THE IDOLM@STER SHINY COLORS ∞th LIVE iと夢 DAY1":"∞th DAY1","THE IDOLM@STER SHINY COLORS ∞th LIVE iと夢 DAY2":"∞th DAY2","SHIGURE UI Birthday Live “Wishing Umbrella”":"しぐれうい Wishing Umbrella","MUSIC AWARDS JAPAN WEEK SPECIAL LIVE リスアニ！LIVE on TOKYO ANIME MUSIC HIGHLIGHTS":"リスアニ × MAJ WEEK","THE IDOLM@STER SHINY COLORS Song for Prism カウントダウンラブ / KAWAII♡めたもる交響曲発売記念イベント　第一回":"アイキューリリイベ 第一回","THE IDOLM@STER SHINY COLORS Song for Prism カウントダウンラブ / KAWAII♡めたもる交響曲発売記念イベント　第二回":"アイキューリリイベ 第二回","Animelo Summer Live 2026 -Messenger- DAY3":"アニサマ 2026 DAY3","Shibuya LOVEZ OPENING SERIES 「Lantis DAYZ」DAY2":"Lantis DAYZ DAY2","IDOL WORLD SUPER FESTIVAL 2026 -YAKUDOU-":"IWSF 2026 YAKUDOU","IDOL WORLD SUPER FESTIVAL 2026 -ZESSYOU-":"IWSF 2026 ZESSYOU","IDOL WORLD SUPER FESTIVAL 2026 -KYOUMEI-":"IWSF 2026 KYOUMEI","THE IDOLM@STER SHINY COLORS SE@SONAL WINTER発売記念イベント 第一回":"SWリリイベ 第一回","THE IDOLM@STER SHINY COLORS SE@SONAL WINTER発売記念イベント 第二回":"SWリリイベ 第二回","THE IDOLM@STER SHINY COLORS GR@DATE WING 06/07発売記念生配信イベント":"GW06/07リリイベ","THE IDOLM@STER SHINY COLORS GR@DATE WING 01発売記念生配信イベント":"GW01リリイベ","THE IDOLM@STER SHINY COLORS GR@DATE WING 02/03発売記念生配信イベント":"GW02/03リリイベ","THE IDOLM@STER SHINY COLORS GR@DATE WING 04/05発売記念生配信イベント":"GW04/05リリイベ","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Stella-発売記念生配信イベント":"CF-Stella-リリイベ","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Luna-発売記念生配信イベント":"CF-Luna-リリイベ","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Sol-発売記念生配信イベント":"CF-Sol-リリイベ","THE IDOLM@STER SHINY COLORS L@YERED WING 01発売記念無観客生配信イベント":"LW01リリイベ","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY Blu-ray発売記念配信イベント":"2nd Blu-ray発売記念配信イベント","THE IDOLM@STER SHINY COLORS WING COLLECTION -A side-/-B side-発売記念イベント 第一回":"WCリリイベ 第一回","THE IDOLM@STER SHINY COLORS WING COLLECTION -A side-/-B side-発売記念イベント 第二回":"WCリリイベ 第二回","THE IDOLM@STER SHINY COLORS Song for Prism 愛しき日々 / Fading Stars / Future Transit / KoiKyun！発売記念イベント 第一回":"シャニソン 愛しき日々 ほか リリイベ 第一回","THE IDOLM@STER SHINY COLORS Song for Prism 愛しき日々 / Fading Stars / Future Transit / KoiKyun！発売記念イベント 第二回":"シャニソン 愛しき日々 ほか リリイベ 第二回","THE IDOLM@STER SHINY COLORS Song for Prism QUEEN OF THE PIRATES / キラピコ.exe / Sleepless Nights / アイノウ発売記念イベント 第一回":"シャニソン QUEEN OF THE PIRATES ほか リリイベ 第一回","THE IDOLM@STER SHINY COLORS Song for Prism QUEEN OF THE PIRATES / キラピコ.exe / Sleepless Nights / アイノウ発売記念イベント 第二回":"シャニソン QUEEN OF THE PIRATES ほか リリイベ 第二回","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism Blu-ray アソビストア特装版ご予約特典イベント":"シャニアニ2nd BD予約特典イベント","Animethon 2026 - Animethon MusicFes":"Animethon 2026","283 PRODUCTION Solo Live Collection -Master ShowPiece- DAY1":"MSP DAY1","283 PRODUCTION Solo Live Collection -Master ShowPiece- DAY2":"MSP DAY2","Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント 第一回":"シグマリリイベ 第一回","Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント 第二回":"シグマリリイベ 第二回","Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント 第一回":"彼岸流リリイベ 第一回","Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント 第二回":"彼岸流リリイベ 第二回","Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント 第一回":"ソニハリリイベ 第一回","Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント 第二回":"ソニハリリイベ 第二回","Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント 第一回":"たりラリリイベ 第一回","Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント 第二回":"たりラリリイベ 第二回","Song for Prism Tokyo自由系*ガール / My time 発売記念イベント 第一回":"ノフィロリリイベ 第一回","Song for Prism Tokyo自由系*ガール / My time 発売記念イベント 第二回":"ノフィロリリイベ 第二回","shiny, the first REFRAC7IONS \" Still blue \" DAY1":"Still blue DAY1","Song for Prism Karma / Naraku 発売記念イベント 第一回":"Fumageリリイベ 第一回","Song for Prism Karma / Naraku 発売記念イベント 第二回":"Fumageリリイベ 第二回","shiny, the first REFRAC7IONS \" Still blue \" DAY2":"Still blue DAY2","283 Production LIVE Performance noctchill 第一公演「ただ眩しかった」":"noctchill 第一公演「ただ眩しかった」","283 Production LIVE Performance noctchill 第二公演「きみと一緒だったら」":"noctchill 第二公演「きみと一緒だったら」","283 Production LIVE Performance noctchill 第三公演「きっと忘れない」":"noctchill 第三公演「きっと忘れない」","283 Production LIVE Performance noctchill 第四公演「さよなら」":"noctchill 第四公演「さよなら」","THE IDOLM@STER SideM × SHINY COLORS SPARKLE SHOWDOWN DAY1":"SPARKLE SHOWDOWN DAY1","THE IDOLM@STER SideM × SHINY COLORS SPARKLE SHOWDOWN DAY2":"SPARKLE SHOWDOWN DAY2","THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場 DAY1":"10-1th LIVE つまりは光、そして踊り場 DAY1","THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場 DAY2":"10-1th LIVE つまりは光、そして踊り場 DAY2"}
const eventFullReadings={"近藤玲奈 ファンミーティング2023『Revolution〜れいれいが生まれた日〜』 昼の部":"こんどうれいなふぁんみーてぃんぐにせんにじゅうさんれぼりゅーしょんれいれいがうまれたひひるのぶ","近藤玲奈 ファンミーティング2023『Revolution〜れいれいが生まれた日〜』 夜の部":"こんどうれいなふぁんみーてぃんぐにせんにじゅうさんれぼりゅーしょんれいれいがうまれたひよるのぶ","近藤玲奈 誕生祭 Last Teen Live〜れいれいワールド〜 昼の部":"こんどうれいなたんじょうさいらすとてぃーんらいぶれいれいわーるどひるのぶ","近藤玲奈 誕生祭 Last Teen Live〜れいれいワールド〜 夜の部":"こんどうれいなたんじょうさいらすとてぃーんらいぶれいれいわーるどよるのぶ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 東京会場1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろいちすぷれっどざうぃんぐすはつばいきねんいべんととうきょうかいじょういっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 東京会場2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろいちすぷれっどざうぃんぐすはつばいきねんいべんととうきょうかいじょうにかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 大阪会場1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろいちすぷれっどざうぃんぐすはつばいきねんいべんとおおさかかいじょういっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 01 Spread the Wings!!発売記念イベント 大阪会場2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろいちすぷれっどざうぃんぐすはつばいきねんいべんとおおさかかいじょうにかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 02 ヒカリのdestination発売記念イベント 1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろにひかりのでぃすてぃねーしょんはつばいきねんいべんといっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 02 ヒカリのdestination発売記念イベント 2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろにひかりのでぃすてぃねーしょんはつばいきねんいべんとにかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 03 バベルシティ・グレイス発売記念イベント 1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろさんばべるしてぃぐれいすはつばいきねんいべんといっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 03 バベルシティ・グレイス発売記念イベント 2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろさんばべるしてぃぐれいすはつばいきねんいべんとにかいめ","TGS2018「アイドルマスターシャイニーカラーズ」 トーク&ミニライブ～Light Up!!! illumination STARS～":"てぃーじーえすにせんじゅうはちあいどるますたーしゃいにーからーずとーくあんどみにらいぶらいとあっぷいるみねーしょんすたーず","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 04 夢咲きAfter school発売記念イベント 1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろよんゆめさきあふたーすくーるはつばいきねんいべんといっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 04 夢咲きAfter school発売記念イベント 2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろよんゆめさきあふたーすくーるはつばいきねんいべんとにかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 05 アルストロメリア発売記念イベント 1回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろごあるすとろめりあはつばいきねんいべんといっかいめ","THE IDOLM@STER SHINY COLORS BRILLI@NT WING 05 アルストロメリア発売記念イベント 2回目":"あいどるますたーしゃいにーからーずぶりりあんとうぃんぐぜろごあるすとろめりあはつばいきねんいべんとにかいめ","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY1":"あいどるますたーしゃいにーからーずふぁーすとらいぶふらいとぅざしゃいにーすかいでいわん","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY2 昼公演":"あいどるますたーしゃいにーからーずふぁーすとらいぶふらいとぅざしゃいにーすかいでいつーひるこうえん","THE IDOLM@STER SHINY COLORS 1stLIVE FLY TO THE SHINY SKY DAY2 夜公演":"あいどるますたーしゃいにーからーずふぁーすとらいぶふらいとぅざしゃいにーすかいでいつーよるこうえん","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年4月21日(日)公演】第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろいちはつばいきねんいべんとにせんじゅうきゅうねんしがつにじゅういちにちにちようびこうえんだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年4月21日(日)公演】第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろいちはつばいきねんいべんとにせんじゅうきゅうねんしがつにじゅういちにちにちようびこうえんだいにかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年5月5日(日)公演】第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろいちはつばいきねんいべんとにせんじゅうきゅうねんごがついつかにちようびこうえんだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 01発売記念イベント 【2019年5月5日(日)公演】第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろいちはつばいきねんいべんとにせんじゅうきゅうねんごがついつかにちようびこうえんだいにかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 02発売記念イベント第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろにはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 02発売記念イベント第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろにはつばいきねんいべんとだいにかい","20th Anniversary Live ランティス祭り2019 A・R・I・G・A・T・O ANISONG DAY-02":"とぅえんてぃーすあにばーさりーらいぶらんてぃすまつりにせんじゅうきゅうありがとうあにそんでいつー","THE IDOLM@STER SHINY COLORS FR@GMENT WING 03発売記念イベント第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろさんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 03発売記念イベント第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろさんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 04発売記念イベント第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろよんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 04発売記念イベント第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろよんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS SUMMER PARTY 2019 昼公演":"あいどるますたーしゃいにーからーずさまーぱーてぃーにせんじゅうきゅうひるこうえん","THE IDOLM@STER SHINY COLORS SUMMER PARTY 2019 夜公演":"あいどるますたーしゃいにーからーずさまーぱーてぃーにせんじゅうきゅうよるこうえん","THE IDOLM@STER SHINY COLORS FR@GMENT WING 05発売記念イベント第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろごはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 05発売記念イベント第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろごはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 06発売記念イベント第一回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろろくはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS FR@GMENT WING 06発売記念イベント第二回":"あいどるますたーしゃいにーからーずふらぐめんとうぃんぐぜろろくはつばいきねんいべんとだいにかい","バンダイナムコエンターテインメントフェスティバル DAY2":"ばんだいなむこえんたーていんめんとふぇすてぃばるでいつー","283プロダクション プロデューサー感謝祭～1.5 Anniversary Festival!!～":"つばさぷろだくしょんぷろでゅーさーかんしゃさいいってんごあにばーさりーふぇすてぃばる","フジテレビ『この指と～まれ！season4 TIFオンライン2020直前SP』":"ふじてれびこのゆびとーまれしーずんふぉーてぃふおんらいんにせんにじゅうちょくぜんすぺしゃる","TOKYO IDOL FESTIVAL オンライン 2020 Day1":"とうきょうあいどるふぇすてぃばるおんらいんにせんにじゅうでいわん","SONGS OF TOKYO Festival 2020 Part2":"そんぐすおぶとうきょうふぇすてぃばるにせんにじゅうぱーとつー","THE IDOLM@STER SHINY COLORS MUSIC DAWN DAY1":"あいどるますたーしゃいにーからーずみゅーじっくどーんでいわん","THE IDOLM@STER SHINY COLORS MUSIC DAWN DAY2":"あいどるますたーしゃいにーからーずみゅーじっくどーんでいつー","「アイドルマスター ポップリンクス」ポプマス生配信 特別版！〜みんなでPOPLINKS TUNE!!!!! SP〜":"あいどるますたーぽっぷりんくすぽぷますなまはいしんとくべつばんみんなでぽっぷりんくすちゅーんすぺしゃる","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY DAY1":"あいどるますたーしゃいにーからーずせかんどらいぶすてっぷいんとぅざさんせっとすかいでいわん","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY DAY2":"あいどるますたーしゃいにーからーずせかんどらいぶすてっぷいんとぅざさんせっとすかいでいつー","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / NAGOYA DAY1":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっとなごやでいわん","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / NAGOYA DAY2":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっとなごやでいつー","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / TOKYO DAY1":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっととうきょうでいわん","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / TOKYO DAY2":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっととうきょうでいつー","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / FUKUOKA DAY1":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっとふくおかでいわん","THE IDOLM@STER SHINY COLORS 3rdLIVE TOUR PIECE ON PLANET / FUKUOKA DAY2":"あいどるますたーしゃいにーからーずさーどらいぶつあーぴーすおんぷらねっとふくおかでいつー","THE IDOLM@STER SHINY COLORS L@YERED WING 02発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろにはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 02発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろにはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS L@YERED WING 03発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろさんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 03発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろさんはつばいきねんいべんとだいにかい","「Bilibili World2021上海×日本特設会場」アイドルマスター特別ステージ":"びりびりわーるどにせんにじゅういちしゃんはいにほんとくせつかいじょうあいどるますたーとくべつすてーじ","THE IDOLM@STER SHINY COLORS L@YERED WING 04発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろよんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 04発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろよんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS L@YERED WING 05発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろごはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 05発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろごはつばいきねんいべんとだいにかい","スタマス発売直前！アイドルマスター スターリットシーズン　スペシャルトーク＆ステージ":"すたますはつばいちょくぜんあいどるますたーすたーりっとしーずんすぺしゃるとーくあんどすてーじ","THE IDOLM@STER SHINY COLORS 283フェス 2021 Happy Buffet! DAY1":"あいどるますたーしゃいにーからーずつばさふぇすにせんにじゅういちはっぴーびゅっふぇでいわん","THE IDOLM@STER SHINY COLORS 283フェス 2021 Happy Buffet! DAY2":"あいどるますたーしゃいにーからーずつばさふぇすにせんにじゅういちはっぴーびゅっふぇでいつー","THE IDOLM@STER SHINY COLORS L@YERED WING 06発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろろくはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 06発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろろくはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS L@YERED WING 07発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろななはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 07発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろななはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS L@YERED WING 08発売記念イベント 第一回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろはちはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS L@YERED WING 08発売記念イベント 第二回":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろはちはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS Xmas Party -Silent night- DAY1":"あいどるますたーしゃいにーからーずくりすますぱーてぃーさいれんとないとでいわん","THE IDOLM@STER SHINY COLORS Xmas Party -Silent night- DAY2":"あいどるますたーしゃいにーからーずくりすますぱーてぃーさいれんとないとでいつー","THE IDOLM@STER SHINY COLORS 4thLIVE 空は澄み、今を越えて。 DAY1":"あいどるますたーしゃいにーからーずふぉーすらいぶそらはすみいまをこえてでいわん","THE IDOLM@STER SHINY COLORS 4thLIVE 空は澄み、今を越えて。 DAY2":"あいどるますたーしゃいにーからーずふぉーすらいぶそらはすみいまをこえてでいつー","バンダイナムコエンターテインメントフェスティバル 2nd DAY1":"ばんだいなむこえんたーていんめんとふぇすてぃばるせかんどでいわん","バンダイナムコエンターテインメントフェスティバル 2nd DAY2":"ばんだいなむこえんたーていんめんとふぇすてぃばるせかんどでいつー","xR ARTISTS SUPER FES 2022 DAY2":"えっくすあーるあーてぃすつすーぱーふぇすにせんにじゅうにでいつー","TOKYO IDOL FESTIVAL 2022 08.06 sat supported by にしたんクリニック":"とうきょうあいどるふぇすてぃばるにせんにじゅうにはちがつむいかさたでーさぽーてっどばいにしたんくりにっく","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE SETSUNA BEAT DAY1":"しゃにますはつのたいばんらいぶつばさぷろだくしょんゆにっとらいぶせつなびーとでいわん","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE SETSUNA BEAT DAY2":"しゃにますはつのたいばんらいぶつばさぷろだくしょんゆにっとらいぶせつなびーとでいつー","CDTVライブ！ライブ！フェスティバル DAY1":"しーでぃーてぃーびーらいぶらいぶふぇすてぃばるでいわん","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE MUGEN BEAT DAY1":"しゃにますはつのたいばんらいぶつばさぷろだくしょんゆにっとらいぶむげんびーとでいわん","シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE MUGEN BEAT DAY2":"しゃにますはつのたいばんらいぶつばさぷろだくしょんゆにっとらいぶむげんびーとでいつー","THE IDOLM@STER ORCHESTRA CONCERT 〜SYMPHONY OF FIVE STARS!!!!! 〜 DAY1":"あいどるますたーおーけすとらこんさーとしんふぉにーおぶふぁいぶすたーずでいわん","京 Premium Live 2022 12月10日(土)":"みやこぷれみあむらいぶにせんにじゅうにじゅうにがつとおかどようび","リスアニ！LIVE 2023 SATURDAY STAGE":"りすあにらいぶにせんにじゅうさんさたでーすてーじ","THE IDOLM@STER SHINY COLORS PANOR@MA WINGシリーズ完走記念イベント 第一回":"あいどるますたーしゃいにーからーずぱのらまうぃんぐしりーずかんそうきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS PANOR@MA WINGシリーズ完走記念イベント 第二回":"あいどるますたーしゃいにーからーずぱのらまうぃんぐしりーずかんそうきねんいべんとだいにかい","THE IDOLM@STER M@STERS OF IDOL WORLD!!!!! 2023 DAY1":"あいどるますたーますたーずおぶあいどるわーるどにせんにじゅうさんでいわん","THE IDOLM@STER M@STERS OF IDOL WORLD!!!!! 2023 DAY2":"あいどるますたーますたーずおぶあいどるわーるどにせんにじゅうさんでいつー","THE IDOLM@STER SHINY COLORS 5thLIVE If I_wings. DAY1":"あいどるますたーしゃいにーからーずふぃふすらいぶいふあいうぃんぐすでいわん","THE IDOLM@STER SHINY COLORS 5thLIVE If I_wings. DAY2":"あいどるますたーしゃいにーからーずふぃふすらいぶいふあいうぃんぐすでいつー","アイドルマスター シャイニーカラーズ 新作ゲーム制作発表会":"あいどるますたーしゃいにーからーずしんさくげーむせいさくはっぴょうかい","283PRODUCTION SOLO PERFORMANCE LIVE「我儘なまま」 DAY1":"つばさぷろだくしょんそろぱふぉーまんすらいぶわがままなままでいわん","283PRODUCTION SOLO PERFORMANCE LIVE「我儘なまま」 DAY2":"つばさぷろだくしょんそろぱふぉーまんすらいぶわがままなままでいつー","THE IDOLM@STER SHINY COLORS “CANVAS” 01〜04発売記念イベント 第一回":"あいどるますたーしゃいにーからーずきゃんばすぜろいちからぜろよんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS “CANVAS” 01〜04発売記念イベント 第二回":"あいどるますたーしゃいにーからーずきゃんばすぜろいちからぜろよんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 開催直前スペシャル配信":"あいどるますたーしゃいにーからーずごてんごあにばーさりーらいぶほしがみあげたそらかいさいちょくぜんすぺしゃるはいしん","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 DAY1":"あいどるますたーしゃいにーからーずごてんごあにばーさりーらいぶほしがみあげたそらでいわん","THE IDOLM@STER SHINY COLORS 5.5th Anniversary LIVE 星が見上げた空 DAY2":"あいどるますたーしゃいにーからーずごてんごあにばーさりーらいぶほしがみあげたそらでいつー","異次元フェス開催記念音楽番組　MUSIC BIGBANG！":"いじげんふぇすかいさいきねんおんがくばんぐみみゅーじっくびっぐばん","異次元フェス アイドルマスター★♥︎ラブライブ！歌合戦 DAY1":"いじげんふぇすあいどるますたーらぶらいぶうたがっせんでいわん","異次元フェス アイドルマスター★♥︎ラブライブ！歌合戦 DAY2":"いじげんふぇすあいどるますたーらぶらいぶうたがっせんでいつー","THE IDOLM@STER SHINY COLORS “CANVAS” 05〜08発売記念イベント 第一回":"あいどるますたーしゃいにーからーずきゃんばすぜろごからぜろはちはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS “CANVAS” 05〜08発売記念イベント 第二回":"あいどるますたーしゃいにーからーずきゃんばすぜろごからぜろはちはつばいきねんいべんとだいにかい","リスアニ！LIVE 2024 SATURDAY STAGE":"りすあにらいぶにせんにじゅうよんさたでーすてーじ","リスアニ！LIVE 2024 SUNDAY STAGE":"りすあにらいぶにせんにじゅうよんさんでーすてーじ","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Brilliant Blooms DAY1":"あいどるますたーしゃいにーからーずしっくすらいぶつあーかむあんどゆないとぶりりあんとぶるーむすでいわん","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Brilliant Blooms DAY2":"あいどるますたーしゃいにーからーずしっくすらいぶつあーかむあんどゆないとぶりりあんとぶるーむすでいつー","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Fantastic Fireworks DAY1":"あいどるますたーしゃいにーからーずしっくすらいぶつあーかむあんどゆないとふぁんたすてぃっくふぁいあわーくすでいわん","THE IDOLM@STER SHINY COLORS 6thLIVE TOUR Come and Unite! Fantastic Fireworks DAY2":"あいどるますたーしゃいにーからーずしっくすらいぶつあーかむあんどゆないとふぁんたすてぃっくふぁいあわーくすでいつー","いそべかりんのぽかぽかおたんじょう日和2024 第2部":"いそべかりんのぽかぽかおたんじょうびよりにせんにじゅうよんだいにぶ","THE IDOLM@STER SHINY COLORS LIVE FUN!! -Beyond the Blue sky- DAY1":"あいどるますたーしゃいにーからーずらいぶふぁんびよんどざぶるーすかいでいわん","THE IDOLM@STER SHINY COLORS LIVE FUN!! -Beyond the Blue sky- DAY2":"あいどるますたーしゃいにーからーずらいぶふぁんびよんどざぶるーすかいでいつー","TOKYO IDOL FESTIVAL 2024 08.04 sun supported by にしたんクリニック":"とうきょうあいどるふぇすてぃばるにせんにじゅうよんはちがつよっかさんでーさぽーてっどばいにしたんくりにっく","THE IDOLM@STER SHINY COLORS ECHOES 02発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろにはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 02発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろにはつばいきねんいべんとだいにかい","KIMCHIKURA Fes VOL.03 with ILLUSTAR":"きむちくらふぇすぼりゅーむすりーうぃずいらすたー","283 PRODUCTION MUSIC SCENE":"つばさぷろだくしょんみゅーじっくしーん","Animelo Summer Live 2024 -Stargazer- DAY3":"あにめろさまーらいぶにせんにじゅうよんすたーげいざーでいすりー","JOYNT POPS ＃１ 公開収録":"じょいんとぽっぷすだいいっかいこうかいしゅうろく","THE IDOLM@STER SHINY COLORS 6.5th Anniversary LIVE \"Chapter 283\" DAY1":"あいどるますたーしゃいにーからーずろくてんごあにばーさりーらいぶちゃぷたーつばさでいわん","THE IDOLM@STER SHINY COLORS 6.5th Anniversary LIVE \"Chapter 283\" DAY2":"あいどるますたーしゃいにーからーずろくてんごあにばーさりーらいぶちゃぷたーつばさでいつー","THE IDOLM@STER SHINY COLORS Song for Prism Happier / 枕木の歌 / 時限式狂騒ワンダーランド / LINKs連動発売記念イベント 第一回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむはぴあーまくらぎのうたじげんしききょうそうわんだーらんどりんくすれんどうはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS Song for Prism Happier / 枕木の歌 / 時限式狂騒ワンダーランド / LINKs連動発売記念イベント 第二回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむはぴあーまくらぎのうたじげんしききょうそうわんだーらんどりんくすれんどうはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS ECHOES 03発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろさんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 03発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろさんはつばいきねんいべんとだいにかい","KENPROCK Festival 2024 DAY2":"けんぷろっくふぇすてぃばるにせんにじゅうよんでいつー","THE IDOLM@STER SHINY COLORS ECHOES 04発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろよんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 04発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろよんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS ECHOES 06発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろろくはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 06発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろろくはつばいきねんいべんとだいにかい","M@STER EXPO LIVE SHOWCASE { “THE CUBE” ( 1535114 ) }":"ますたーえきすぽらいぶしょーけーすざきゅーぶいちごさんごいちいちよん","M@STER EXPO LIVE SHOWCASE { “THE CUBE” ( 6151851920 ) }":"ますたーえきすぽらいぶしょーけーすざきゅーぶろくいちごいちはちごいちきゅうにぜろ","283 Production LIVE Performance [liminal;marginal;eternal] [never;1]":"つばさぷろだくしょんらいぶぱふぉーまんすりみなるまーじなるえたーなるねばーわん","283 Production LIVE Performance [liminal;marginal;eternal] [odd;2]":"つばさぷろだくしょんらいぶぱふぉーまんすりみなるまーじなるえたーなるおっどつー","283 Production LIVE Performance [liminal;marginal;eternal] [or;3]":"つばさぷろだくしょんらいぶぱふぉーまんすりみなるまーじなるえたーなるおあすりー","283 Production LIVE Performance [liminal;marginal;eternal] [even;4]":"つばさぷろだくしょんらいぶぱふぉーまんすりみなるまーじなるえたーなるいーぶんふぉー","THE IDOLM@STER SHINY COLORS ECHOES 05発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろごはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 05発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろごはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS ECHOES 07発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろななはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 07発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろななはつばいきねんいべんとだいにかい","リスアニ！LIVE 2025 SATURDAY STAGE":"りすあにらいぶにせんにじゅうごさたでーすてーじ","リスアニ！LIVE 2025 リスアニ！LIVE 2025 SUNDAY STAGE":"りすあにらいぶにせんにじゅうごりすあにらいぶにせんにじゅうごさんでーすてーじ","THE IDOLM@STER SHINY COLORS ECHOES 01発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろいちはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 01発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろいちはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS ECHOES 08発売記念イベント 第一回":"あいどるますたーしゃいにーからーずえこーずぜろはちはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS ECHOES 08発売記念イベント 第二回":"あいどるますたーしゃいにーからーずえこーずぜろはちはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism DAY1":"あいどるますたーしゃいにーからーずせかんどしーずんらいぶおーばーざぷりずむでいわん","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism DAY2":"あいどるますたーしゃいにーからーずせかんどしーずんらいぶおーばーざぷりずむでいつー","MUSIC SCENE SPECIAL LIVE":"みゅーじっくしーんすぺしゃるらいぶ","THE IDOLM@STER SHINY COLORS Song for Prism 裸足じゃイラレナイ / 明日もBeautiful Day / ハナムケのハナタバ / 青空連動発売記念イベント 第一回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむはだしじゃいられないあしたもびゅーてぃふるでいはなむけのはなたばあおぞられんどうはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS Song for Prism 裸足じゃイラレナイ / 明日もBeautiful Day / ハナムケのハナタバ / 青空連動発売記念イベント 第二回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむはだしじゃいられないあしたもびゅーてぃふるでいはなむけのはなたばあおぞられんどうはつばいきねんいべんとだいにかい","283 Production LIVE Performance Uka, Larva,1":"つばさぷろだくしょんらいぶぱふぉーまんすうからーばわん","283 Production LIVE Performance Uka, Pupa,2":"つばさぷろだくしょんらいぶぱふぉーまんすうかぴゅーぱつー","283 Production LIVE Performance Uka, Imago,3":"つばさぷろだくしょんらいぶぱふぉーまんすうかいまごすりー","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- first quadrant DAY1":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどふぁーすとくあどらんとでいわん","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- first quadrant DAY2":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどふぁーすとくあどらんとでいつー","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- second quadrant DAY1":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどせかんどくあどらんとでいわん","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- second quadrant DAY2":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどせかんどくあどらんとでいつー","BILIBILI MACRO LINK 2025 DAY1":"びりびりまくろりんくにせんにじゅうごでいわん","THE IDOLM@STER 20th anniversary ORCHESTRA CONCERT SYMPHONY OF BRILLIANT STARS 夜公演":"びりびりまくろりんくにせんにじゅうごよるこうえん","THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord- 昼公演":"あいどるますたーしゃいにーからーずおーけすとらこんさーとれいでぃあんとこーどひるこうえん","THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord- 夜公演":"あいどるますたーしゃいにーからーずおーけすとらこんさーとれいでぃあんとこーどよるこうえん","THE IDOLM@STER SHINY COLORS -Shiny Party- in Shanghai 2025 昼公演":"あいどるますたーしゃいにーからーずしゃいにーぱーてぃーいんしゃんはいにせんにじゅうごひるこうえん","THE IDOLM@STER SHINY COLORS -Shiny Party- in Shanghai 2025 夜公演":"あいどるますたーしゃいにーからーずしゃいにーぱーてぃーいんしゃんはいにせんにじゅうごよるこうえん","THE IDOLM@STER 20th anniversary special party アイ MUST GO ON!! これからもアイマスですよ！ 20th特別生配信イベント":"あいどるますたーとぅえんてぃーすあにばーさりーすぺしゃるぱーてぃーあいますとごーおんこれからもあいますですよにじっしゅうねんとくべつなまはいしんいべんと","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- third quadrant DAY1":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどさーどくあどらんとでいわん","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- third quadrant DAY2":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどさーどくあどらんとでいつー","KIMCHIKURA Fes VOL.4":"きむちくらふぇすぼりゅーむふぉー","ナガノアニエラフェスタ2025 DAY2":"きむちくらふぇすぼりゅーむふぉーでいつー","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- fourth quadrant DAY1":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどふぉーすくあどらんとでいわん","THE IDOLM@STER SHINY COLORS 7th UNITLIVE TOUR 円環 -Halo around- fourth quadrant DAY2":"あいどるますたーしゃいにーからーずせぶんすゆにっとらいぶつあーはろーあらうんどふぉーすくあどらんとでいつー","「IDO ACG EXPO 51st」THE IDOLM@STER SHINY COLORS -Shiny Stage- in Beijing IDO":"あいでぃーおーえーしーじーえきすぽふぃふてぃーふぁーすとしゃいにーすてーじいんぺきんあいでぃーおー","THE IDOLM@STER SHINY COLORS 7th LIVE TOUR 螺旋 -Halo around- \"The origin on the axes\" DAY1":"あいどるますたーしゃいにーからーずせぶんすらいぶつあーはろーあらうんどじおりじんおんじあくしーずでいわん","THE IDOLM@STER SHINY COLORS 7th LIVE TOUR 螺旋 -Halo around- \"The origin on the axes\" DAY2":"あいどるますたーしゃいにーからーずせぶんすらいぶつあーはろーあらうんどじおりじんおんじあくしーずでいつー","ACG Matsuri 2025 SE":"えーしーじーまつりにせんにじゅうごえすいー","THE IDOLM@STER M@STERS OF IDOL WORLD 2025 DAY1":"あいどるますたーますたーずおぶあいどるわーるどにせんにじゅうごでいわん","THE IDOLM@STER M@STERS OF IDOL WORLD 2025 DAY2":"あいどるますたーますたーずおぶあいどるわーるどにせんにじゅうごでいつー","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Abnegatio (I) –":"つばさぷろだくしょんみゅーじかるぱふぉーまんすきしだんのゔぇーるゔぇーるおぶおーだーあぶねがてぃおいち","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Odium (II) –":"つばさぷろだくしょんみゅーじかるぱふぉーまんすきしだんのゔぇーるゔぇーるおぶおーだーおでぃうむに","283 Production MUSICAL Performance 騎士団のヴェール – Veil of Order – – Cupiditas (III) –":"つばさぷろだくしょんみゅーじかるぱふぉーまんすきしだんのゔぇーるゔぇーるおぶおーだーくぴでぃたすすりー","リスアニ！LIVE 2026 SATURDAY STAGE":"りすあにらいぶにせんにじゅうろくさたでーすてーじ","THE IDOLM@STER SHINY COLORS シャニマス大感謝祭！ 〜283スポーツフェスティバル〜 DAY1":"あいどるますたーしゃいにーからーずしゃにますだいかんしゃさいつばさすぽーつふぇすてぃばるでいわん","THE IDOLM@STER SHINY COLORS シャニマス大感謝祭！ 〜283スポーツフェスティバル〜 DAY2":"あいどるますたーしゃいにーからーずしゃにますだいかんしゃさいつばさすぽーつふぇすてぃばるでいつー","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x01; initialize()":"つばさぷろだくしょんえっくすえっくすえっくすえっくすぱふぉーまんすとりぷるえっくすしんぎゅらりてぃぜろえっくすぜろいちいにしゃらいず","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x02; evolve()":"つばさぷろだくしょんえっくすえっくすえっくすえっくすぱふぉーまんすとりぷるえっくすしんぎゅらりてぃぜろえっくすぜろにえぼるぶ","283 Production XXXX Performance XXX= S/N-GUL4R1TY // 0x03; overflow()":"つばさぷろだくしょんえっくすえっくすえっくすえっくすぱふぉーまんすとりぷるえっくすしんぎゅらりてぃぜろえっくすぜろさんおーばーふろー","THE IDOLM@STER SHINY COLORS ∞th LIVE iと夢 DAY1":"あいどるますたーしゃいにーからーずえいすらいぶあいとゆめでいわん","THE IDOLM@STER SHINY COLORS ∞th LIVE iと夢 DAY2":"あいどるますたーしゃいにーからーずえいすらいぶあいとゆめでいつー","SHIGURE UI Birthday Live “Wishing Umbrella”":"しぐれういばーすでーらいぶうぃっしんぐあんぶれら","MUSIC AWARDS JAPAN WEEK SPECIAL LIVE リスアニ！LIVE on TOKYO ANIME MUSIC HIGHLIGHTS":"みゅーじっくあわーずじゃぱんうぃーくすぺしゃるらいぶりすあにらいぶおんとうきょうあにめみゅーじっくはいらいつ","THE IDOLM@STER SHINY COLORS Song for Prism カウントダウンラブ / KAWAII♡めたもる交響曲発売記念イベント　第一回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむかうんとだうんらぶかわいいめたもるしんふぉにーはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS Song for Prism カウントダウンラブ / KAWAII♡めたもる交響曲発売記念イベント　第二回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむかうんとだうんらぶかわいいめたもるしんふぉにーはつばいきねんいべんとだいにかい","Animelo Summer Live 2026 -Messenger- DAY3":"あにめろさまーらいぶにせんにじゅうろくめっせんじゃーでいすりー","Shibuya LOVEZ OPENING SERIES 「Lantis DAYZ」DAY2":"しぶやらぶずおーぷにんぐしりーずらんてぃすでいずでいつー","IDOL WORLD SUPER FESTIVAL 2026 -YAKUDOU-":"あいどるわーるどすーぱーふぇすてぃばるにせんにじゅうろくやくどう","IDOL WORLD SUPER FESTIVAL 2026 -ZESSYOU-":"あいどるわーるどすーぱーふぇすてぃばるにせんにじゅうろくぜっしょう","IDOL WORLD SUPER FESTIVAL 2026 -KYOUMEI-":"あいどるわーるどすーぱーふぇすてぃばるにせんにじゅうろくきょうめい","THE IDOLM@STER SHINY COLORS SE@SONAL WINTER発売記念イベント 第一回":"あいどるますたーしゃいにーからーずしーずなるうぃんたーはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS SE@SONAL WINTER発売記念イベント 第二回":"あいどるますたーしゃいにーからーずしーずなるうぃんたーはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS GR@DATE WING 06/07発売記念生配信イベント":"あいどるますたーしゃいにーからーずぐらでーとうぃんぐぜろろくぜろななはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS GR@DATE WING 01発売記念生配信イベント":"あいどるますたーしゃいにーからーずぐらでーとうぃんぐぜろいちはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS GR@DATE WING 02/03発売記念生配信イベント":"あいどるますたーしゃいにーからーずぐらでーとうぃんぐぜろにぜろさんはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS GR@DATE WING 04/05発売記念生配信イベント":"あいどるますたーしゃいにーからーずぐらでーとうぃんぐぜろよんぜろごはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Stella-発売記念生配信イベント":"あいどるますたーしゃいにーからーずからふるふぇざーずすてらはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Luna-発売記念生配信イベント":"あいどるますたーしゃいにーからーずからふるふぇざーずるなはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS COLORFUL FE@THERS -Sol-発売記念生配信イベント":"あいどるますたーしゃいにーからーずからふるふぇざーずそるはつばいきねんなまはいしんいべんと","THE IDOLM@STER SHINY COLORS L@YERED WING 01発売記念無観客生配信イベント":"あいどるますたーしゃいにーからーずれいやーどうぃんぐぜろいちはつばいきねんむかんきゃくなまはいしんいべんと","THE IDOLM@STER SHINY COLORS 2ndLIVE STEP INTO THE SUNSET SKY Blu-ray発売記念配信イベント":"あいどるますたーしゃいにーからーずせかんどらいぶすてっぷいんとぅざさんせっとすかいぶるーれいはつばいきねんはいしんいべんと","THE IDOLM@STER SHINY COLORS WING COLLECTION -A side-/-B side-発売記念イベント 第一回":"あいどるますたーしゃいにーからーずうぃんぐこれくしょんえーさいどびーさいどはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS WING COLLECTION -A side-/-B side-発売記念イベント 第二回":"あいどるますたーしゃいにーからーずうぃんぐこれくしょんえーさいどびーさいどはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS Song for Prism 愛しき日々 / Fading Stars / Future Transit / KoiKyun！発売記念イベント 第一回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむいとしきひびふぇいでぃんぐすたーずふゅーちゃーとらんじっとこいきゅんはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS Song for Prism 愛しき日々 / Fading Stars / Future Transit / KoiKyun！発売記念イベント 第二回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむいとしきひびふぇいでぃんぐすたーずふゅーちゃーとらんじっとこいきゅんはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS Song for Prism QUEEN OF THE PIRATES / キラピコ.exe / Sleepless Nights / アイノウ発売記念イベント 第一回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむくいーんおぶざぱいれーつきらぴこどっとえぐぜすりーぷれすないつあいのうはつばいきねんいべんとだいいっかい","THE IDOLM@STER SHINY COLORS Song for Prism QUEEN OF THE PIRATES / キラピコ.exe / Sleepless Nights / アイノウ発売記念イベント 第二回":"あいどるますたーしゃいにーからーずそんぐふぉーぷりずむくいーんおぶざぱいれーつきらぴこどっとえぐぜすりーぷれすないつあいのうはつばいきねんいべんとだいにかい","THE IDOLM@STER SHINY COLORS 2nd season LIVE Over the prism Blu-ray アソビストア特装版ご予約特典イベント":"あいどるますたーしゃいにーからーずせかんどしーずんらいぶおーばーざぷりずむぶるーれいあそびすとあとくそうばんごよやくとくてんいべんと","Animethon 2026 - Animethon MusicFes":"あにめそんにせんにじゅうろくあにめそんみゅーじっくふぇす","283 PRODUCTION Solo Live Collection -Master ShowPiece- DAY1":"つばさぷろだくしょんそろらいぶこれくしょんますたーしょーぴーすでいわん","283 PRODUCTION Solo Live Collection -Master ShowPiece- DAY2":"つばさぷろだくしょんそろらいぶこれくしょんますたーしょーぴーすでいつー","Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント 第一回":"そんぐふぉーぷりずむすーぱーでゅーぱーどりーまーびーすともーどはつばいきねんいべんとだいいっかい","Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント 第二回":"そんぐふぉーぷりずむすーぱーでゅーぱーどりーまーびーすともーどはつばいきねんいべんとだいにかい","Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント 第一回":"そんぐふぉーぷりずむさんかべにばなはつばいきねんいべんとだいいっかい","Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント 第二回":"そんぐふぉーぷりずむさんかべにばなはつばいきねんいべんとだいにかい","Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント 第一回":"そんぐふぉーぷりずむぼーだーれすのんすとれすおーいぇーはつばいきねんいべんとだいいっかい","Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント 第二回":"そんぐふぉーぷりずむぼーだーれすのんすとれすおーいぇーはつばいきねんいべんとだいにかい","Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント 第一回":"そんぐふぉーぷりずむりんりんりんのまほうまちかどめらんこりーはつばいきねんいべんとだいいっかい","Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント 第二回":"そんぐふぉーぷりずむりんりんりんのまほうまちかどめらんこりーはつばいきねんいべんとだいにかい","Song for Prism Tokyo自由系*ガール / My time 発売記念イベント 第一回":"そんぐふぉーぷりずむとうきょうじゆうけいがーるまいたいむはつばいきねんいべんとだいいっかい","Song for Prism Tokyo自由系*ガール / My time 発売記念イベント 第二回":"そんぐふぉーぷりずむとうきょうじゆうけいがーるまいたいむはつばいきねんいべんとだいにかい","shiny, the first REFRAC7IONS \" Still blue \" DAY1":"しゃいにーざふぁーすとりふらくしょんずすてぃるぶるーでいわん","Song for Prism Karma / Naraku 発売記念イベント 第一回":"そんぐふぉーぷりずむかるまならくはつばいきねんいべんとだいいっかい","Song for Prism Karma / Naraku 発売記念イベント 第二回":"そんぐふぉーぷりずむかるまならくはつばいきねんいべんとだいにかい","shiny, the first REFRAC7IONS \" Still blue \" DAY2":"しゃいにーざふぁーすとりふらくしょんずすてぃるぶるーでいつー","283 Production LIVE Performance noctchill 第一公演「ただ眩しかった」":"つばさぷろだくしょんらいぶぱふぉーまんすのくちるだいいちこうえんただまぶしかった","283 Production LIVE Performance noctchill 第二公演「きみと一緒だったら」":"つばさぷろだくしょんらいぶぱふぉーまんすのくちるだいにこうえんきみといっしょだったら","283 Production LIVE Performance noctchill 第三公演「きっと忘れない」":"つばさぷろだくしょんらいぶぱふぉーまんすのくちるだいさんこうえんきっとわすれない","283 Production LIVE Performance noctchill 第四公演「さよなら」":"つばさぷろだくしょんらいぶぱふぉーまんすのくちるだいよんこうえんさよなら","THE IDOLM@STER SideM × SHINY COLORS SPARKLE SHOWDOWN DAY1":"あいどるますたーさいどえむかけるしゃいにーからーずすぱーくるしょうだうんでいわん","THE IDOLM@STER SideM × SHINY COLORS SPARKLE SHOWDOWN DAY2":"あいどるますたーさいどえむかけるしゃいにーからーずすぱーくるしょうだうんでいつー","THE IDOLM@STER MUSIC ON THE RADIO 公開録音 ＃1":"あいどるますたーみゅーじっくおんざれでぃおこうかいろくおんだいいっかい","765 PRODUCTION × 961 PRODUCTION IDOL ULTIMATE ONCE AND FOR ALL 第一公演 TO:STARLIT OF PROMISE":"なむこぷろだくしょんかけるくろいぷろだくしょんあいどるあるてぃめっとわんすあんどふぉーおーるだいいちこうえんとぅーすたーりっとおぶぷろみす","希水しお 1st LIVE「Prologue With You」 昼の部":"きすいしおふぁーすとらいぶぷろろーぐうぃずゆーひるのぶ","希水しお 1st LIVE「Prologue With You」 夜の部":"きすいしおふぁーすとらいぶぷろろーぐうぃずゆーよるのぶ","KIMCHIKURA×ANISAMA SEOUL 2027 DAY1":"きむちくらかけるあにさまそうるにせんにじゅうななでいわん","KIMCHIKURA×ANISAMA SEOUL 2027 DAY2":"きむちくらかけるあにさまそうるにせんにじゅうななでいつー","LISANI！TOKYO 2027 SUNDAY STAGE":"りすあにとうきょうにせんにじゅうななさんでーすてーじ","ANISAMA FUKUOKA 2027 DAY2":"あにさまふくおかにせんにじゅうななでいつー","THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場 DAY1":"あいどるますたーしゃいにーからーずないんすらいぶつまりはひかりそしておどりばでいわん","THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場 DAY2":"あいどるますたーしゃいにーからーずないんすらいぶつまりはひかりそしておどりばでいつー"}
const eventReadings=[
 ['1stlive','ふぁーすと ふぁーすとらいぶ ふらいとぅざしゃいにーすかい'],
 ['2ndlive','せかんど せかんどらいぶ すてっぷいんとぅざさんせっとすかい'],
 ['3rdlive','さーど さーどらいぶ ぴーすおんぷらねっと'],
 ['4thlive','ふぉーす ふぉーすらいぶ そらはすみいまをこえて'],
 ['5thlive','ふぃふす ふぃふすらいぶ いふあいうぃんぐす'],
 ['星が見上げた空','ほしがみあげたそら 星がみあげた空 ごてんご ごてんごしゅうねん 5.5th 5.5周年 5.5周年星が見上げた空 5.5しゅうねん'],
 ['6thlive','しっくすす しっくす しっくすらいぶ かむあんどゆないと'],
 ['brilliantblooms','ぶりりあんとぶるーむす'],['fantasticfireworks','ふぁんたすてぃっくふぁいあわーくす ふぁんたすてぃっくふぁいやーわーくす ふぁんたすてぃっくふぁいあーわーくす'],
 ['chapter283','ちゃぷたー283 ちゃぷたーつばさ ろくてんご 6.5th'],
 ['円環','せぶんすゆにっとらいぶ えんかん せぶんすえんかん 7thえんかん はろーあらうんど'],
 ['螺旋','らせん せぶんすらせん 7thらせん はろーあらうんど'],
 ['∞th','8th 無限th むげんth 8周年 えいす えいすらいぶ えいすむげん むげん 無限 むげんす あいとゆめ 愛と夢 愛とゆめ あいと夢 iとゆめ えいと えいとらいぶ'],
 ['10-1th','9th ないんす つまりはひかりそしておどりば'],
 ['我儘なまま','わがままなまま わがまま 我儘 ソロライブ そろらいぶ'],
 ['setsunabeat','sb えすびー 切なびーと せつなびーと せつび せつなび 刹那びーと シャニマス初の対バンライブ翼プロダクションユニットライブ刹那びーと シャニマス初の対バンライブ翼プロダクションユニットライブせつなびーと'],
 ['mugenbeat','mb えむびー むげんびーと むげび むげんび 無限びーと シャニマス初の対バンライブ翼プロダクションユニットライブ無限びーと シャニマス初の対バンライブ翼プロダクションユニットライブむげんびーと'],
 ['livefun','らいぶふぁん らいふぁん びよんどざぶるーすかい'],
 ['musicdawn','みゅーじっくどーん みゅーじっくどん md えむでぃー'],
 ['summerparty','さまーぱーてぃー さまぱ'],['xmasparty','くりすますぱーてぃー くりぱ'],
 ['感謝祭','かんしゃさい'],['大感謝祭','だいかんしゃさい すぽふぇす つばさすぽふぇす'],
 ['283ふぇす','つばさふぇす'],['異次元','いじげんふぇす'],['idolworld','ごうどうらいぶ'],
 ['m@stersofidolworld','moiw あいますごうどう'],
 ['overtheprism','しゃにあに2nd しゃにあにせかんど おーばーざぷりずむ'],
 ['songforprism','しゃにそん'],['発売記念','はつばいきねん'],
 ['liminal;marginal;eternal','lme えるえむいー りみなるまーじなるえたーなる'],
 ['uka,','うか uka'],['騎士団','きしだんのゔぇーる きしだんのべーる 騎士団のべーる'],
 ['s/n-gul4r1ty','xxx しんぎゅらりてぃ とりぷるえっくす'],
 ['mastershowpiece','ますたーしょーぴーす えむえすぴー msp'],['stillblue','sb えすびー すてぃるぶるー すてぃーるぶるー すてぶる すてぃぶる りふらくしょんずらいぶ りふらくらいぶ りふらくしょんずらいぷ りふらくらいぷ refrac7ionslive refractionslive'],
 ['noctchill','のくちる'],['sparkleshowdown','すぱーくるしょうだうん'],
 ['animelosummerlive','あにさま'],['tokyoidolfestival','てぃふ'],
 ['orchestraconcert','おけます'],['ばんだいなむこ','ばんなむふぇす']
]
// Thematic search hints are separate from title readings and display names.
const concertHints=[
 ['mastershowpiece',['らんうぇい','らんうぇー','runway','ますたーぴーす']],
 ['6thlivetour',['dj','でぃーじぇー','でぃーじぇい']],
 ['しゃにます大感謝祭',['運動会','うんどうかい']],
 ['星が見上げた空day',['彗星','すいせい']],
 ['overtheprismday',['あにめ','あにめせかんど']],
 ['livefun!!',['あにめ']],
 ['liveperformancenoctchill',['卒業式','そつぎょうしき']],
 ['liminal;marginal;eternal',['完璧','かんぺき','永遠','えいえん']],
 ['∞thlive',['誰の夢','だれのゆめ','誰のゆめ','だれの夢','これは誰の夢','これはだれのゆめ']]
]
function eventKeywords(name){
 const short=eventShortNames[name]||''
 const key=norm(name).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
 const city=short.match(/大阪|横浜|名古屋|東京|福岡|愛知|青森/)?.[0]
 const reading=({大阪:'おおさか',横浜:'よこはま',名古屋:'なごや',東京:'とうきょう',福岡:'ふくおか',愛知:'あいち',青森:'あおもり'})[city]
 const day=key.match(/day([123])/)?.[1]
 const base=short.replace(/\s*DAY[123].*/i,'')
 const terms=[short,base.replace('円環','えんかん').replace('螺旋','らせん')]
 for(const [title,hints] of concertHints)if(key.includes(title))terms.push(...hints)
 const full=eventFullReadings[name]
 if(full)terms.push(full,full.replace('あいどるますたーしゃいにーからーず',''))
 if(key.includes('shinycolors'))terms.push('しゃにます','しゃいにーからーず')
 for(const [part,words] of eventReadings)if(key.includes(part))terms.push(...words.split(' '))
 if(city){
  const ordinal=short.split(' ')[0]
  terms.push(city,reading,ordinal+city,ordinal+reading,terms[1].replace(city,reading))
  if(key.includes('円環'))terms.push('えんかん'+reading,'円環'+city)
  const spoken=({'3rd':'さーど','6th':'しっくす','7th':'せぶんす'})[ordinal]
  if(spoken)terms.push(spoken+reading)
 }
 if(day){
  const suffix='day'+day,spoken='でい'+['','わん','つー','すりー'][day]
  terms.push(spoken,'でい'+day)
  for(const t of terms.slice())if(t&&!norm(t).includes('day')&&!t.startsWith('でい'))terms.push(t+suffix,t+spoken)
 }
 return '||'+norm([...new Set(terms.filter(Boolean))].join('|'))+'||'
}
const events=new Map(),creditsBySong=new Map()
const liveRowIds=new Map(db.live.map((row,i)=>[row,i]))
const stageNumber=row=>db.liveOrder?.[liveRowIds.get(row)]||''
const setNumber=row=>stageNumber(row)||row[1]
function setPosition(row){
 const label=setNumber(row)
 return Number(label.replace(/^(M|EN)/,''))+(label.startsWith('EN')?10000:0)
}
{
// Keep source row numbers intact when sorting setlists and song histories.
const sets=new Map(),performances=new Map(),recordings=new Map()
for(const r of db.live)bucket(sets,r[0],r)
for(const [name,d,venue,kind] of db.events){
 const rows=(sets.get(name)||[]).sort((a,b)=>setPosition(a)-setPosition(b)||Number(a[1])-Number(b[1]))
 add('event',name,d,venue+' ・ '+eventState(date(d),rows),kind,rows)
 list.event.at(-1).songCount=rows.filter(r=>!isTalk(r[2])).length
 list.event.at(-1).venue=venue
 const entry=list.event.at(-1)
 entry.eventKeys=eventKeywords(name)
 entry.text+='|'+entry.eventKeys+'|'
 events.set(name,entry)
}
for(const r of db.records)bucket(recordings,r[0],r)
for(const r of db.credits)bucket(creditsBySong,r[0],r)
// Some editions have a repeated credit line but no independent catalog
// entry. Use only an exact disc mapping with identical staff.
const editionNames=new Map()
for(const [name,lines] of creditsBySong){
 if(!/ -\d+ colors-$/i.test(name)||recordings.has(name))continue
 const candidates=unique(db.discs.flatMap(a=>a.tracks.filter(t=>t.title===name).flatMap(t=>t.titles)))
 if(candidates.length!==1)continue
 const base=candidates[0],staff=creditsBySong.get(base)
 if(!recordings.has(base)||!staff||!lines.every(r=>staff.some(x=>r.slice(1).every((v,i)=>x[i+1]===v))))continue
 songAliases.set(name,base);bucket(editionNames,base,name)
 creditsBySong.delete(name)
}
// Keep each setlist label intact. Prefer the recording title when only
// whitespace, letter width, case or a length suffix differs.
const titles=new Map()
for(const n of [...db.live.map(r=>r[2]),...creditsBySong.keys(),...recordings.keys()])titles.set(norm(n),n)
for(const [i,r] of db.live.entries()){
 const raw=r[2],base=renditionBase(vocalTitle(raw))
 const title=songAliases.get(base)||titles.get(norm(base))||base
 if(raw!==title)songAliases.set(raw,title)
 if(!isTalk(raw)&&!noVocal(raw))bucket(performances,title,[r[0],events.get(r[0]).day,...r.slice(2),i])
}
for(const n of unique([...recordings.keys(),...performances.keys(),...creditsBySong.keys(),...songAliases.values()])){
 const rec=recordings.get(n)||[]
 const rows=(performances.get(n)||[]).sort((a,b)=>b[1].localeCompare(a[1]))
 const credit=unique((creditsBySong.get(n)||[]).map(x=>x.slice(1).map((v,i)=>v?['作詞 ','作曲 ','編曲 '][i]+v:'').filter(Boolean).join(' ／ '))).join(' ・ ')
 add('song',n,rec.map(x=>x[2]).filter(Boolean).sort()[0]||'',unique(rec.map(x=>x[3])).join(' ／ '),rows.length?'披露あり':'披露記録なし',rows,credit)
 if(rec.length)list.song.at(-1).recordedVoices=rec.map(r=>r[3])
 if(editionNames.has(n))list.song.at(-1).text+=' '+norm(editionNames.get(n).join(' '))
}
}


const groups=[
 ['音楽とライブ','#5040b5','#efedff',{song:['楽曲','作詞・作曲・披露履歴'],event:['公演','会場・セットリスト'],venue:['会場一覧','開催履歴・披露楽曲'],album:['アルバム','収録曲・歌唱者']}],
 ['楽曲を調べる','#245d9c','#e4f2ff',{creator:['作家一覧','作詞・作曲・編曲から探す'],prism:['シャニソン実装一覧','実装日・MV・歌い分け']}],
 ['配信と番組','#006c75','#dcf7f3',{program:['生配信','放送日・出演者・告知'],radio:['シャニラジ','出演回・共演・公式配信'],links:['動画視聴','試聴・PV・ダイジェスト']}],
 ['出演と衣装','#aa365d','#ffebf0',{member:['メンバー','歌唱履歴・出演回'],attendance:['参加履歴','参加状況・日程・会場'],costume:['衣装','ライブ着用記録・シリーズ'],rank:['楽曲ランキング','披露回数・公演数']}],
 ['商品と収録情報','#905008','#fff0d8',{video:['Blu-ray・特典映像','公演から収録商品を探す'],works:['漫画・書籍・アニメ','単行本・各話・公式4コマ'],articles:['インタビュー資料','キャスト・制作スタッフのWeb記事']}]
]
const colors={},hint={}
for(const [,a,b,items] of groups)for(const [k,[label,h]] of Object.entries(items)){
 labels[k]=label;hint[k]=h;colors[k]='--a:'+a+';--bg:'+b;list[k]??=[]
}
const primaryPages=[
 ['song','歌唱・披露履歴','曲','#5445ba','#edeaff'],
 ['event','日程・セトリ','公演','#146699','#e0f2ff'],
 ['album','シリーズ・収録曲','件','#b24064','#ffe8f0'],
 ['member','出演・歌唱履歴','人','#087468','#daf6ef']
]
for(const [k,,,ink,bg] of primaryPages)colors[k]='--a:'+ink+';--bg:'+bg
colors.venue='--a:#116584;--bg:#def3fb'
colors.works='--a:#3659a0;--bg:#e8f0ff'
const parts=s=>unique((s||'').split(/[;；、,，\n]/).map(v=>v.trim()))
const cast=db.people.flatMap(r=>r[1].split(';'))
const personPositions=new Map(),castPeople=new Map(),creditUnits=new Map()
for(const [i,r] of db.people.entries()){
 const [idol,c,unit]=r,names=parts(c)
 for(const n of names)if(!castPeople.has(n))castPeople.set(n,r)
 for(const n of [idol,...names])if(!personPositions.has(n))personPositions.set(n,i)
 for(const n of [idol,...names,unit])if(!creditUnits.has(n))creditUnits.set(n,unit)
}
const row=(label,value)=>value?'<div class="row'+(/^\d+(回|件|曲|名|公演)$/.test(label)?' countRow':/^\d{4}[/-]/.test(label)?' datedRow':'')+'"><span>'+esc(label)+'</span><div>'+value+'</div></div>':''
const outside=(v,t)=>v?'<a target="_blank" rel="noopener noreferrer" href="'+esc(v)+'">'+esc(t)+' ↗</a>':''
const details=(...pairs)=>pairs.map(([t,v])=>row(t,esc(v))).join('')
const showNames=a=>a.join(' ・ ')
function makeEntry(id,name,day,tag,info,people=[],body='',archive='',more=''){
 return {id:String(id),name,day:date(day),tag,info,people,body,archive,rows:[],text:norm([name,day,tag,info,more,...people].join(' '))}
}
function entry(k,...values){
 const x=makeEntry(...values)
 list[k].push(x);return x
}
function streamSeries(name,topics){
 const recurring=[
  [/beyond the friday/i,'Beyond the Friday'],[/ゆくM@S/i,'ゆくM@S くるM@S'],[/アイマス年末感謝祭/,'アイマス年末感謝祭'],
  [/caf[eé] takayama/iu,'Café Takayama'],[/base takayama/i,'BASE TAKAYAMA'],
  [/夜のゆったりシャニアニ語り/,'夜のゆったりシャニアニ語り'],[/アニメWEEK/,'シャニマスアニメWEEK'],
  [/シャニアニ2nd 劇場先行上映直前/,'シャニアニ2nd 劇場先行上映直前'],[/アニメもライブも直前/,'アニメもライブも直前'],
  [/Twitterスペース生配信/,'Twitterスペース生配信'],[/インフォメーションレター/,'インフォメーションレター']
 ]
 return recurring.find(([re])=>re.test(name))?.[1]||topics.find(t=>['周年前夜祭・スタート','ハーフ周年'].includes(t))||
        (topics.includes('周年')?'周年特番':topics[0])
}
for(const [i,[name,tag,s,d,...links]] of db.programs.entries()){
 const people=parts(s)
 const categories=parts(tag)
 const normalized=norm(name)
 const half=/\d+\.5(?:th|周年|anniversary)|ハーフアニバ/.test(normalized)
 const anniversary=half||/\d+(?:st|nd|rd|th)(?:anniversary|アニバーサリー)/.test(normalized)
 const start=!half&&!categories.includes('ブランド合同')&&/\d+(?:周年|(?:st|nd|rd|th)anniversary)(?:前夜祭|直前|スタート)/.test(normalized)
 const series=start?'周年前夜祭・スタート':half?'ハーフ周年':''
 const topics=unique([...categories,...(anniversary||series?['周年']:[]),...(series?[series]:[])])
 // broadcast() renders the links and player only for visible rows.
 const x=entry('program',db.programIds[i],name||'名称未登録',d,topics.join('、')||'未分類',showNames(people),people,'',links[4])
 x.privateArchive=db.privateProgramIds?.includes(db.programIds[i])
 const credits=db.programRoles?.[x.id]
 if(credits)Object.assign(x,{mc:credits.mc||[],vtr:credits.vtr||[],roles:[false,'',(credits.skip||[]).join('、'),'']})
 x.programSeries=streamSeries(name,topics)
 x.stream=!topics.includes('収録配信')
 if(!x.stream&&d.startsWith('2026/07/30')&&name.includes('君と過ごしたあの夏')){
  x.programNote='7月28日の生放送は中止。7月30日正午に収録番組を公開。'
 }
 if(d.startsWith('2021/08/25')&&name.includes('インフォメーションレター')){
  x.programNote='「ノクチル・サマーメモリーズSP」から番組を変更。'
 }
 x.text+=norm(['生配信',x.programSeries,x.programNote,...topics.map(t=>'#'+t)].join(' '))
 x.resources=links.slice(0,4)
}
{
const guests=new Map()
for(const [name,id] of db.guests)bucket(guests,id,name)
for(const [i,[id,d,title,type,unit,mc,guest,v]] of db.radio.entries()){
 const people=unique(guests.get(id)||[])
 const x=entry('radio',id,'第'+id+'回　'+title,d,type||'通常回',showNames(people),people,'',v,unit+' '+guest+' '+mc)
 const names=v=>parts((v||'').replaceAll('・','、'))
 const [later,absent,skip,reading]=db.roles[i]||[]
 const seen=new Set()
 const take=v=>names(v).filter(n=>!seen.has(n)&&seen.add(n))
 const roles=[later,...[absent,skip,reading].map(v=>take(v).join('、'))]
 const hosts=take(mc)
 Object.assign(x,{title,unit,mc:hosts,guest:take(guest),roles})
 x.text+=' '+norm('シャニラジ 第'+id+'回 '+id+'回')
}
}
// Unnumbered specials must not gain episode numbers or change next/previous,
// the latest regular episode, or the numbered-episode pool used in quizzes.
const radioSpecials=(db.radioSpecials||[]).map(([id,name,day,unit,people])=>{
 const wing=id.startsWith('P'),goods=id.startsWith('S')
 const title=goods?'SUMMER PARTY 2019 グッズ紹介 '+id.slice(1):name
 const alias=wing?'PW0'+id.slice(1)+' リリースSP リリーススペシャル パノラマウィング':
  goods?'サマパ 夏パー サマーパーティー':'ダース 森永製菓 コラボスペシャル'
 const text=norm(['シャニラジ 特別編 特別回',name,title,day,alias,unit,...people].join(' '))
 return {id,name,title,day,unit,people,text,special:true,info:showNames(people)||unit,
  tag:'特別編',mc:[],guest:[],roles:[],archive:'',rows:[],body:''}
}).sort((a,b)=>b.day.localeCompare(a.day))
const radioCatalog=[...list.radio,...radioSpecials].sort((a,b)=>b.day.localeCompare(a.day))
function browseRows(k){return k==='song'?songCatalog:k==='radio'?radioCatalog:list[k]}
// Keep original row IDs for saved links. Count only the applicable cast for 三峰結華.
const mitsumineCast=parts(db.people.find(r=>r[0]==='三峰結華')?.[1]||'')
// Separate character credits from actor attendance, even in mixed shows.
const idolNames=new Set(db.people.map(r=>r[0]))
const idolSongs=new Map(),idolDances=new Map()
const creditKey=(show,idol)=>JSON.stringify([show,idol])
const explicitIds=new Set(db.attendance.map(r=>creditKey(r[0],r[3])))
const eventVenues=new Map(db.events.map(r=>[r[0],r[2]]))
const generatedIds=new Map()
for(const [i,[show,,title,singers]] of db.live.entries()){
 if(noVocal(title))continue
 const dancers=(db.stageRoles?.[i]||[]).filter(([k])=>k==='ダンス').map(([,n])=>n)
 for(const idol of new Set(parts(singers).concat(dancers))){
  if(!idolNames.has(idol))continue
  const id=creditKey(show,idol)
  bucket(dancers.includes(idol)?idolDances:idolSongs,id,title)
  if(!explicitIds.has(id)){
   if(!generatedIds.has(id)){
    const entry=[show,'',eventVenues.get(show),idol,'ダンス出演']
    generatedIds.set(id,entry)
    db.attendance.push(entry)
   }
   if(idolSongs.has(id))generatedIds.get(id)[4]='参加'
  }
 }
}
const attendanceEntries=[...db.attendance.entries()].filter(([,r])=>!(r[4]==='対象外'&&mitsumineCast.includes(r[3])))
function indexAttendance(){
 if(attendanceIndex.size)return
 for(const rows of rosters.values())for(const r of rows){
  const {i,name,slot,venue,person,status}=r
  const x=entry('attendance',i,name,attDay(r),status,[person,slot,venue].filter(Boolean).join(' ・ '),[person])
  const show=events.get(archive.links.get(r.key))
  if(show)x.text+=norm(' '+show.name+' '+(show.venueSearch||''))
  x.attendanceHash=toShow(r)+'&q='+encodeURIComponent(person)
  attendanceIndex.set(i,x)
 }
 list.attendance.sort((a,b)=>b.day.localeCompare(a.day)||Number(participating.includes(b.tag))-Number(participating.includes(a.tag)))
 addUnitKeywords(list.attendance)
}
function indexVideoLinks(){
if(list.links.length)return
const previews=new Map()
for(const item of list.album)for(const [,video] of item.disc.media){
 const id=playerId(video)
 if(id)bucket(previews,id,item)
}
const radios=new Map(list.radio.map(r=>[r.id,r]))
for(const [i,[tag,n,v,kind='',day='']] of db.links.entries()){
 const radio=(tag==='ラジオ切り抜き'||tag==='ラジオ予告')&&radios.get(n)
 if(radio){
  const post=v.match(/^https:\/\/x\.com\/(?:asobistore|shinyc_official)\/status\/([1-9]\d{9,21})$/)?.[1]
  const provider=post?'X':'YouTube',published=date(day),promo=tag==='ラジオ予告'
  const scene=kind.startsWith('ミニボイスドラマ「')
  const name='第'+n+'回　'+(scene?kind:radio.title||'シャニラジ')
  const note=[provider,scene?'':kind,published?published+' 公開':''].filter(Boolean).join(' ・ ')
  const id=post?'x-'+post:'yt-'+playerId(v)
  const keywords=['シャニラジ','はばたきラジオステーション',n,radio.title,radio.unit,radio.day,kind,...radio.people]
  const x=entry('links',id,name,published,tag,note,[],'',v,keywords.join(' '))
  Object.assign(x,{provider,post,episode:n,episodeTitle:radio.title,airDate:radio.day.slice(0,10),
   legacy:db.legacyVideoPositions[i],clipKind:kind,scene,promo,videoNote:note,videoColors:parts(radio.unit)})
  ;(radio.clips??=[]).push(x)
  radio.text+=' '+norm([kind,tag,provider].join(' '))
  continue
 }
 const id=playerId(v)
 const related=tag==='アルバム試聴'?previews.get(id)||[]:[]
 const short=n.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'').replaceAll(';',' ／ ')
 const name=related.length===1?related[0].name:short==='ORIGINAL SOUNDTRACK vol.2'?'サウンドトラック vol.2（enza）':short
 const artists=unique(related.map(item=>item.disc.artist).filter(Boolean))
 const voice=artists.length===1&&artists[0].length<=50?artists[0]:''
 const note=unique([voice,kind&&kind!=='試聴動画'?kind:'',day?date(day)+' 公開':'']).join('　')
 const x=entry('links','yt-'+id,name,day,tag,note,[],'',v,[n,kind,...related.map(item=>item.text)].join(' '))
 x.legacy=db.legacyVideoPositions[i]
 x.videoNote=note
 x.provider='YouTube'
 x.albumReleases=related
 x.videoColors=related.length?unique(artists.flatMap(parts)):tag==='ユニットPV'?[n]:[]
}
for(const r of radios.values())if(r.clips){
 r.clips.sort((a,b)=>Number(a.promo)-Number(b.promo)||a.day.localeCompare(b.day)||a.provider.localeCompare(b.provider))
}
// Keep future unlabeled clips distinct without guessing concert dates.
const digestGroups=new Map()
for(const x of list.links.filter(x=>x.tag==='公演ダイジェスト')){
 const key=JSON.stringify([x.name,x.videoNote])
 if(!digestGroups.has(key))digestGroups.set(key,[])
 digestGroups.get(key).push(x)
}
for(const group of digestGroups.values())if(group.length>1)group.forEach((x,i)=>{
 x.videoNote=x.info=[x.videoNote,'動画 '+(i+1)+' / '+group.length].join(' ・ ')
 x.text+=' '+norm(x.videoNote)
})
}

const articleCheckDay='2026/12/30'
for(const [id,name,media,address,kind,,verified,subjects,published,people,anniversary,heading,terms] of db.articles){
 const castUnits=db.people.filter(([,names])=>parts(names).some(n=>people.includes(n))).map(([idol,,unit])=>idol+' '+unit)
 const publisher=media==='ファミ通.com'?'ファミ通':media
 const x=entry('articles',id,name,published,kind==='アニメ制作'?'制作スタッフ':kind,publisher,people,outside(address,'掲載元で読む'),'',
  [publisher==='ファミ通'?'ファミ通.com':media,kind,heading,terms,anniversary,...castUnits,...subjects].join(' '))
 Object.assign(x,{address,verified,subjects,anniversary,heading})
}
for(const x of list.event)x.people=unique(x.rows.flatMap(r=>rankNames(r[3]))).filter(n=>!['その他','ダンサー'].includes(n))
for(const [i,r] of db.live.entries())if(db.jointNames[i])events.get(r[0]).text+=norm(db.jointNames[i][0])
for(const x of list.song){
 x.category=db.categories.find(r=>r[0]===x.name)?.[1]||'未分類'
 x.text+=norm(x.rows.map(r=>db.jointNames[r[6]]?.[0]||"").join(" "))
 x.people=unique(x.rows.flatMap(r=>rankNames(r[3])))
}
function addHistory(k,n,tag,info,records){
 const x=entry(k,n,n,'',tag,info)
 x.rows=records.sort((a,b)=>b.day.localeCompare(a.day))
 x.info+=(k==='costume'?' ・ 着用記録 ':' ・ 歌唱記録 ')+x.rows.length+'件'
 x.text+=norm(x.rows.map(r=>r.name).join(' '))
 return x
}
// Live rows are shared by member and costume histories and the ranking filters.
// Index each appearance once, in source order, including idols with multiple actors.
function indexHistories(){
 if(list.member.length)return
 const worn=new Map(),sung=new Map(),idolSung=new Map(),billed=new Map(),lineups=new Map()
 for(const [i,r] of db.live.entries()){
  const [show,,name,singers,costumes]=r
  if(!lineups.has(singers)){
   const people=rankNames(singers)
   lineups.set(singers,{people,cast:unique(people.map(n=>castPeople.get(n)))})
  }
  const {people,cast}=lineups.get(singers)
  const x={id:String(i),name,day:events.get(show).day,people,source:r}
  list.live.push(x)
  for(const n of parts(costumes))bucket(worn,n,x)
  if(isTalk(name)||noVocal(name))continue
  const history=performanceCredit(r)?billed:sung
  for(const person of cast)bucket(history,person,x)
  for(const name of people)if(idolNames.has(name))bucket(idolSung,name,x)
 }
 list.live.sort((a,b)=>b.day.localeCompare(a.day))
 // These are display groups for live-only records. Keep the exact outfit
 // names for links and per-song assignments, including live T arrangements.
 const stageLines=new Map([
  ['ブランド合同',['スタマス衣装','スターリー・フューチャーズ','セレステラユニゾン']],
  ['ライブT・ジャージ',['ライブT(アレンジver.)','ライブジャージ','ライブジャージ(アレンジver.)']],
  ['制服・私服',['学校指定制服','斑鳩 ルカ 私服','櫻木真乃 制服']],
  ['企画・コラボ衣装',['「繚乱！ビクトリーロード」専用衣装','ジャスティスV Tシャツ','デビ太郎ルームウェア','ホイップオブザバースデイ+']],
  ['シャニソン共通',['バスクオンシャイニー']]
 ].flatMap(([line,names])=>names.map(name=>[name,line])))
 for(const [n,sourceLine,unit,t] of db.clothes){
  const records=worn.get(n)||[]
  const castOnly=records.length&&records.every(r=>performanceCredit(r.source)==='キャスト個人名義')
  const series=castOnly?'キャスト個人名義':sourceLine==='その他の着用衣装'?stageLines.get(n)||sourceLine:
   sourceLine==='その他'?({xR:'XRライブ',enza:'enza共通',アニメ:'アニメ',ライブ限定:'ライブ限定'}[t]||sourceLine):sourceLine
  const x=addHistory('costume',n,t||'未分類',[series,unit].filter(Boolean).join(' ／ '),records)
  x.unit=unit;x.line=series||'未分類'
  const personal=x.line==='マイコレ'&&db.idolColors[x.unit]
  x.unitStyle=personal?'--unit:'+personal+';--stripe:'+personal:unitStyle([x.unit])
 }
 for(const person of db.people){
  const [idol,c,u]=person
  const x=addHistory('member',idol,u,c,sung.get(person)||[])
  x.idolRows=(idolSung.get(idol)||[]).sort((a,b)=>b.day.localeCompare(a.day))
  x.castRecords=(billed.get(person)||[]).sort((a,b)=>b.day.localeCompare(a.day))
  x.unitStyle=unitStyle([idol])
  x.personKeys=unique([idol,...parts(c)].flatMap(n=>[kanaKey(n),nameReadings[n]]))
  x.profileText=[...x.personKeys,x.tag].join(' ')
  x.text+=' '+x.profileText
 }
}
list.rank=list.song


const model=ShinySongLibrary
const roles=['作詞','作曲','編曲']
const byTitle=new Map(db.library.map(s=>[s.title,s]))
const authors=new Map()
const creatorHandles=new Map([["真崎エリカ","masakierica"],["古屋 真","shin_furuya"],["渡邊亜希子","akikowatanabe00"],["鈴木静那","suzukishizuna"],["松井洋平","y_matwee"],["前田甘露","maeda_kanro"],["Soflan Daichi","soflan_daichi"],["中村彼方","kanata_nakamura"],["こだまさおり","codamasaori"],["常楽寺澪","RakuG_Jo"],["RUCCA","Mizoguchi_RUCCA"],["児玉雨子","kodamameko"],["只野菜摘","tadanonatsu"],["やぎぬまかな","ygnm_kana"],["出口 遼","deguchi0220"],["深川琴美","kotomivvv"],["ぜったくん","zetta_kun"],["くじら","WhaleDontSleep"],["JUVENILE","juveniletalkbox"],["rionos","rionos"],["R・O・N","RON_SDF"],["星 銀乃丈","hoshi_ginnojo"],["本多友紀","compose_ojisan"],["水野谷怜","ren_gt_ren"],["脇眞富","X2N_"],["ねりきり","nrkr_mrt"],["涼木シンジ","shinji_0000"],["清水\"カルロス\"宥人","yutos_74"],["木村孝明","kimura__takaaki"],["傳田有矢","polytarou"],["山崎光","Hikachan5"],["YOSHIHIRO","Hire_Hire"],["Nika Lenz","NikaLenz"],["矢鴇つかさ","Tsukasa_so"],["菊池博人","kikuchi1992"],["原田 篤","phevott"],["河合泰志","taishi_coad"],["小久保祐希","kokuvoice"],["YUU for YOU","yuuforyounow"],["Ryosuke Matsuzaki","M_ryosuke"],["三好啓太","KeitaMiyoshi"],["ヤナガワタカオ","taka0yanagawa"],["園田健太郎","sonodakentaro"],["ArmySlick","ArmySlick"],["橘 亮祐","mnk_tachibana"],["篠崎あやと","mnk_jenkinsC"],["ヒゲドライバー","higedriver"],["烏屋茶房","tghgworks_krsy"],["Powerless","muryokup"],["OzaShin","OzaShin_Music"],["小池竜暉","ryuki_genic"],["雪乃イト","Yukino_Ito1218"]].map(([n,id])=>[model.creatorKey(n),id]))
function creatorSocial(key,name,full=false){
 const id=creatorHandles.get(key)
 if(!id)return ''
 const label=esc(name+' のX（@'+id+'）を新しいタブで開く')
 return '<a class="creatorSocial" href="https://x.com/'+id+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'">X'+(full?'　@'+id:'')+' ↗</a>'
}
function creatorCredit(key){
 const name=authors.get(key).name
 return '<span class="creatorCredit"><a href="'+url('creator',key)+'">'+esc(name)+'</a>'+creatorSocial(key,name)+'</span>'
}
function playerId(v){
 try{
 const u=new URL(v)
 const id=u.hostname==='youtu.be'?u.pathname.slice(1):['www.youtube.com','youtube.com'].includes(u.hostname)?u.searchParams.get('v')||u.pathname.split('/').pop():''
 return /^[\w-]{11}$/.test(id)?id:''
 }catch{return ''}
}
function playerStart(v){
 try{
  const url=new URL(v)
  const raw=url.searchParams.get('t')||url.searchParams.get('start')||new URLSearchParams(url.hash.slice(1)).get('t')||''
  if(/^\d{1,7}$/.test(raw))return Number(raw)
  const time=raw.match(/^(?:(\d{1,3})h)?(?:(\d{1,5})m)?(?:(\d{1,7})s)?$/i)
  return time?Number(time[1]||0)*3600+Number(time[2]||0)*60+Number(time[3]||0):0
 }catch{return 0}
}
function player(v,t,context=''){
 const id=playerId(v)
 if(!id)return outside(v,t)
 const start=playerStart(v)
 const [title,...notes]=unique(String(t).split(' · ').map(s=>s.trim().replace(/^([23]D)MV/,'$1 MV'))).filter(s=>s!=='通常')
 const name=title||'動画'
 const stamp=start?' '+Math.floor(start/60)+':'+String(start%60).padStart(2,'0')+'から':''
 if(start)notes.push(stamp.trim())
 const subject=esc((context||[name,...notes].join(' ')))
 const label=(context?' aria-label="'+esc(name)+'　'+subject+'"':'')+(start?' data-start="'+start+'"':'')
 const text='<span>'+esc(name)+(notes.length?'<small>'+esc(notes.join(' ・ '))+'</small>':'')+'</span>'

 return '<div class="clip ytClip"><button type="button" data-play="'+id+'" aria-expanded="false"'+label+'>'+text+'</button><a target="_blank" rel="noopener noreferrer" href="'+esc(v)+'" aria-label="'+subject+' をYouTubeで開く">YouTube ↗</a></div>'
}
function videos(a){
 const found=new Map()
 for(const [t,v] of a){
  const id=playerId(v)
  if(!id)continue
  const key=id+'@'+playerStart(v)
  // The same clip can have an unqualified entry and a more precise 4K label.
  if(!found.has(key)||t.includes('4K対応'))found.set(key,[t,v])
 }
 return found.size?'<section class="panel media"><div class="mediaHeading"><div class="flatTitle">音源・映像　'+found.size+'件</div></div>'+[...found.values()].map(([t,v])=>player(v,t)).join('')+'</section>':''
}
function watchButton(x,label='再生'){
 const subject=x.episode&&!x.scene?x.name+' '+x.clipKind:x.name
 if(!x.post)return player(x.archive,label,subject)
 return '<div class="clip socialClip"><button type="button" data-xclip="'+x.post+'" aria-label="'+esc(subject)+'の投稿を表示">投稿を表示</button><a target="_blank" rel="noopener noreferrer" href="'+esc(x.archive)+'" aria-label="'+esc(subject)+' をXで開く">X ↗</a></div>'
}
function clipCorrection(x){
 return x.archive==='https://www.youtube.com/watch?v=wohiORQ1kOk'?
  '<small class="clipCorrection">動画タイトルは「#404」ですが、サムネイルと説明欄の本編リンクは第410回です。</small>':''
}
function radioVideoList(x){
 if(!x.clips?.length)return ''
 const rows=x.clips.map(v=>{
  const date=v.day?'<time>'+esc(v.day)+' 公開</time>':''
  return '<div class="radioVideo"><div><a href="'+href('links',v)+'">'+esc(v.clipKind)+'</a>'+
   '<div class="clipSource"><span>'+v.provider+'</span>'+date+'</div></div>'+watchButton(v)+clipCorrection(v)+'</div>'
 }).join('')
 const note=x.clips.some(v=>v.post)?'<small>「投稿を表示」を押すとXから読み込みます。</small>':''
 return '<section class="radioVideos"><h2>切り抜き・予告 <small>'+x.clips.length+'本</small></h2>'+rows+note+'</section>'
}
function clipBadge(x){
 if(!x.clips?.length)return ''
 const n=x.clips.filter(v=>v.promo).length,m=x.clips.length-n
 const text=[m?'切り抜き '+m+'本':'',n?'予告 '+n+'本':''].filter(Boolean).join(' ・ ')
 return '<a class="clipBadge" href="'+href('radio',x)+'" aria-label="第'+esc(x.id)+'回の'+text+'">'+text+' ›</a>'
}
function previewTargets(x,detail=false){
 const items=x.albumReleases
 if(!items?.length)return ''
 const links=items.map(item=>{
  const edition=item.name.match(/【([^】]+盤)】$/)?.[1]
  const label=items.length===1?'アルバムの収録曲':edition||item.name
  const body=detail?'<span>'+esc([item.day?item.day+' 発売':'',item.disc.artist].filter(Boolean).join(' ・ '))+'</span><b>'+esc(item.name)+' ›</b>':esc(label)+' ›'
  return '<a class="'+(detail?'radioReturn':'videoEpisode')+'" href="'+href('album',item)+'" aria-label="'+esc(item.name)+'の収録曲">'+body+'</a>'
 }).join('')
 return detail?'<section class="releaseTargets"><h2>試聴できるアルバム</h2>'+links+'</section>':'<div class="previewTargets">'+links+'</div>'
}
function videoFilter(k,x,f){
 if(k!=='radio'&&k!=='links'||!f.radioVideo&&!f.clipSource)return true
 const hit=v=>{
  if(f.clipSource&&v.provider!==f.clipSource)return false
  if(!f.radioVideo)return true
  if(!v.episode)return false
  if(f.radioVideo==='ミニボイスドラマ')return v.scene
  if(f.radioVideo==='予告')return v.promo
  if(f.radioVideo==='切り抜き')return !v.promo
  return true
 }
 return k==='radio'?x.clips?.some(hit):hit(x)
}
main.addEventListener('click',e=>{
 const button=e.target.closest('button[data-play]')
 if(!button)return
 const id=button.dataset.play
 const old=$('.clip iframe')
 const close=old?.dataset.id===id&&old.parentElement===button.parentElement
 if(old){
  const prev=old.parentElement.querySelector('button')
  prev.setAttribute('aria-expanded','false')
  if(prev.dataset.playLabel)prev.setAttribute('aria-label',prev.dataset.playLabel)
  else prev.removeAttribute('aria-label')

  old.remove()
 }
 if(close||!/^[\w-]{11}$/.test(id))return
 const frame=document.createElement('iframe')
 const name=button.getAttribute('aria-label')
 frame.title=name||button.closest('.videoLink')?.querySelector('h3')?.innerText||button.textContent
 button.dataset.playLabel=name||''
 button.setAttribute('aria-label','閉じる　'+frame.title.replace(/^.*?再生　/,''))
 frame.allow='accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.dataset.id=id
 const start=Number(button.dataset.start)
 // Use YouTube's normal player with the browser's own session, only after a click.
 frame.src='https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1'+(Number.isSafeInteger(start)&&start>0?'&start='+start:'')
 button.setAttribute('aria-expanded','true')
 button.parentElement.append(frame)

 frame.scrollIntoView({block:'nearest'})
})
const stateNames={implemented:'実装済',scheduled:'実装予定',unimplemented:'未実装',unknown:'未確認'}
const formats=p=>model.prismFormats.filter(([key])=>p.details[key]).map(r=>r[1])
// 通常版への対応を個別に確認した曲だけに限定する。アニメ、xR、Anotherには流用しない。
const normalVocalTitles=new Set(['Spread the Wings!!','星の声','シャイノグラフィ','プリズムフレア','ハナムケのハナタバ'])
function prismRows(separate){
 const rows=model.resultRows(db.library,{view:'prism','prism-layout':'list','prism-versions':separate?'separate':'combined'},db.people.map(r=>r[0]))
 for(const r of rows){
  const v=r.prism.vocals
  if(!r.song)continue
  if(v.status==='unknown'&&r.version?.['バージョン分類']==='通常'&&normalVocalTitles.has(r.title)&&r.title===r.song.title){
   const recorded=unique(r.song.recordings.filter(t=>!t.catalogSupplement).map(t=>t.metadata?.['歌い分け']).filter(d=>/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(d)).map(date))
   if(recorded.length===1){v.status='implemented';v.date=recorded[0]}
  }
  if(v.status!=='implemented')continue
  if(r.title==='VOY@GER'||r.title==='ハナムケのハナタバ')v.members=true
  // 対応は確認済みだが、開始日が資料間でずれるため日付は保留。
  if(r.title==='ハナムケのハナタバ'&&date(v.date)==='2025/05/08')v.date=''
  // A catalog date gives the day, not permission to copy the feature onto another version.
  const linked=(r.song.prism?.features||[]).filter(f=>f['状態']==='実装済'&&
   (f['対象バージョンID']||'')===r.versionId&&['歌い分け','ユニット限定歌い分け'].includes(f['機能']))
  if(!linked.length)continue
  v.limited=linked.every(f=>f['機能']==='ユニット限定歌い分け')
  if(!v.date&&r.version?.['バージョン分類']==='通常'){
   const dates=unique(r.song.recordings.filter(t=>!t.catalogSupplement).map(t=>t.metadata?.['歌い分け']).filter(d=>/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(d)).map(date))
   if(dates.length===1)v.date=dates[0]
  }
 }
 return rows
}
const prismVocalLimit=v=>v.limited?'ユニット限定':v.members?'メンバー限定':''
const prismVocalLabel=v=>prismVocalLimit(v)+'歌い分け'
const couplingOrder=['BRILLI@NT WING','FR@GMENT WING','GR@DATE WING','L@YERED WING','PANOR@MA WING','“CANVAS”','ECHOES']
const prismDefault=prismRows(false)
// 楽曲一覧でも実装表と同じ譜面・MV照合結果と発表済みの予定を使う。
// 版別の情報は残し、曲単位では実装済みのうち最も早い日を優先する。
const prismByTitle=new Map()
for(const r of prismDefault)if(r.song)bucket(prismByTitle,r.song.title,r)
const prismStatusOrder=['implemented','scheduled','unimplemented','unknown']
const songListLibrary=db.library.map(song=>{
 const entries=prismByTitle.get(song.title)||[]
 const [best]=entries.map(r=>r.implementation).sort((a,b)=>prismStatusOrder.indexOf(a.status)-prismStatusOrder.indexOf(b.status)||(a.date||'9999').localeCompare(b.date||'9999'))
 return best?{...song,prismImplementation:best}:song
})
function prismSeriesName(r){
 return mvSeries(couplingDisc(r)||(/既存楽曲2DMV/.test(r.prismSeries)?r.recordings?.[0]?.album||'シリーズ別 2DMV':r.prismSeries)||r.registrationSeries||'その他')
}
function prismEntries(rows){
 return rows.map((r,i)=>{
 const singers=unique(r.singers.length?r.singers:r.recordings.flatMap(t=>t.singers))
 const types=formats(r.prism)
 const vocals=r.prism.vocals.status==='implemented'
 const displaySeries=prismSeriesName(r)
 const cameras=prismCameraFeatures(r.song).filter(g=>r.versionId?g.id===r.versionId:!g.title)
 const info=[displaySeries,...singers,...types,vocals?prismVocalLabel(r.prism.vocals):''].filter(Boolean).join(' ・ ')
 const x=makeEntry(i,r.title,r.implementation.date||'',stateNames[r.implementation.status],info,singers)
 x.text+=norm(' '+(r.song?.aliases||[]).join(' '))
 if(r.version?.['バージョン分類']==='Another')x.text+=norm('アナザー')
 for(const g of cameras)x.text+=norm([...g.names,g.day,g.scheduled?'実装予定':'実装済'].join(' '))
 return Object.assign(x,{sourceRow:r,song:r.song?.title,series:displaySeries,types,vocals,cameras})
 }).sort((a,b)=>b.day.localeCompare(a.day))
}
const prismStandard=prismEntries(prismDefault)
let prismVersions,prismHiddenVersions
const prismSeparate=()=>prismVersions??=prismEntries(prismRows(true))
function prismData(separate){
 list.prism=[...(separate?prismSeparate():prismStandard)]
}
// Keep the standard matrix intact for a song search. If only a folded version
// matches, use that version's date, singer and features in the results.
function prismKeywordRows(q){
 if(!q?.trim())return prismStandard
 if(!prismHiddenVersions){
  const key=x=>JSON.stringify([x.song,norm(x.name)])
  const visible=new Set(prismStandard.map(key))
  prismHiddenVersions=prismSeparate().filter(x=>x.song&&!visible.has(key(x)))
 }
 const found=new Map()
 for(const x of prismHiddenVersions)if(matches(x,q,'prism'))bucket(found,x.song,x)
 if(!found.size)return prismStandard
 return prismStandard.flatMap(x=>x.name===x.song&&found.has(x.song)&&!matches(x,q,'prism')?found.get(x.song):x)
}
prismData(false)
function prismHeader([unit,label]){
 const bg=unitPalette[unit]||db.idolColors[unit]||({'全体':'#52BBED','混合':'#565079'})[unit]||'#374665'
 const lum=bg.slice(1).match(/../g).reduce((sum,p,i)=>{
 const n=parseInt(p,16)/255
 return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
 },0)
 return '<th scope="col" title="'+esc(unit)+'" style="background:'+bg+';color:'+(lum>.179?'#000':'#fff')+'">'+esc(label)+'</th>'
}

function mvSeries(album){
 return album.replace(/\s+\d{2}(?:\s.*)?$/,'').replace(/^COLORFUL FE@THERS\s+-.*-$/,'COLORFUL FE@THERS').replace(/^Synse-Side$/,'Synthe-Side').replace(/^THE IDOLM@STER /,'')
}
function couplingDisc(row){
 if(!row.prismSeries?.startsWith('B面・C面（BRILLI@NT WING'))return ''
 return row.recordings.find(r=>couplingOrder.some(s=>r.album.startsWith(s+' ')))?.album||''
}
function plannedFormats(row){
 if(row.implementation.status!=='scheduled')return []
 return unique((row.song?.prism?.mvs||[]).filter(m=>m['状態']==='実装予定'&&(!row.versionId||m['対象バージョンID']===row.versionId))
  .map(m=>m['映像形式']).filter(v=>['2D','3D'].includes(v)))
}
function matrix(items,prismSeries,selected,blanks,searching=false){
 const songs=db.library.map((s,id)=>({...s,id}))
 const ids=new Map(songs.map(s=>[s.title,s.id]))
 const mapped=items.map(x=>{
  const r=x.sourceRow
  if(!r.song)return {row:r,series:r.prismSeries}
  const recording=r.recordings.filter(t=>!t.catalogSupplement&&model.recordingSeries(t)!=='未分類').sort((a,b)=>(a.sortDate||'9999').localeCompare(b.sortDate||'9999'))[0]||r.recordings[0]
  return {row:{...r,song:songs[ids.get(r.song.title)]},recording,series:model.recordingSeries(recording)}
 })
 const sections=model.prismMatrixSections(mapped,unique([...db.discs.map(d=>d.series),...mapped.map(x=>x.series)]),songs,prismSeries)
 if(prismSeries){
 const mvSections=sections.filter(s=>['other','2d'].includes(s.id))
 const albums=new Map()
 for(const item of new Set(mvSections.flatMap(s=>s.rows.flatMap(g=>g.bands.flat())).filter(Boolean))){
 const sourceSeries=item.row.prismSeries||item.recording?.series||''
 const title=couplingDisc(item.row)||item.recording?.album||item.row.recordings?.[0]?.album||(/AXE8/i.test(sourceSeries)?sourceSeries:'収録盤未確認')
 const series=mvSeries(/AXE8/i.test(sourceSeries)?sourceSeries:title)
 if(!albums.has(series))albums.set(series,{series,bands:[],date:'9999'})
 const group=albums.get(series),date=item.recording?.sortDate||'9999'
 if(date<group.date)group.date=date
 group.bands.push([{...item,albumMV:true,discTitle:title}])
 }
 const enzaOrder=[...couplingOrder,'COLORFUL FE@THERS','Synthe-Side','Project“ReLight”AXE8']
 const order=g=>{const n=enzaOrder.indexOf(g.series);return n<0?999:n}
 const rows=[...albums.values()].sort((a,b)=>order(a)-order(b)||a.date.localeCompare(b.date)||a.series.localeCompare(b.series,'ja'))
 for(const g of rows)g.bands.sort(([a],[b])=>g.series==='COLORFUL FE@THERS'?0:a.discTitle.localeCompare(b.discTitle,'ja',{numeric:true}))
 for(const g of rows)if(/AXE8/i.test(g.series)){
 const ordered=axeOrder(g.bands.map(([item])=>({series:g.series,primary:item.recording?.singers||item.row.singers,item})))
 g.bands=ordered.map(x=>[x.item])
 }
 for(const s of mvSections)sections.splice(sections.indexOf(s),1)
 const columns=[['シャイニーカラーズ','全体'],['イルミネーションスターズ','イルミネ'],['アンティーカ','アンティーカ'],['放課後クライマックスガールズ','放クラ'],['アルストロメリア','アルスト'],['ストレイライト','ストレイ'],['ノクチル','ノクチル'],['シーズ','シーズ'],['コメティック','コメティック'],['混合','混合・他']]
 for(const g of rows){
 const groups=columns.map(()=>[])
 for(const [item] of g.bands){
 const singers=item.row.singers?.length?item.row.singers:item.recording?.singers||[]
 const units=unique(singers.map(n=>db.people.find(([idol])=>idol===n)?.[2]||n))
 const col=units.length===1?columns.findIndex(([name])=>name===units[0]):-1
 groups[col<0?columns.length-1:col].push({...item,showNames:col<0||singers[0]!==units[0]})
 }
 g.bands=Array.from({length:Math.max(...groups.map(c=>c.length))},(_,i)=>groups.map(c=>c[i]))
 }
 if(rows.length)sections.push({id:'2d',title:'シリーズ別 2DMV',columns,rows})
 }
 const short={'2d':'2D','3d':'3D',xr:'xR',playable:'譜面','mv-only':'視聴'}
 const pill=(k,t)=>'<span class="pf pf-'+k+'">'+esc(t)+'</span>'
 const cell=item=>{
 if(!item)return '<td class="blank">—</td>'
 const r=item.row,status=r.implementation.status
 if(item.albumMV){
 const done=!!r.prism.details['2d']
 const otherXR=!done&&(prismByTitle.get(r.song?.title)||[]).some(t=>t.prism.details.xr&&t.prism.details['2d'])
 const label=done?'✓ 実装済み':otherXR?'xR版で実装':status==='implemented'?'2DMV記録なし':stateNames[status]
 const state=done?'ready':otherXR?'separate':status==='unimplemented'?'waiting':'unverified'
 const singers=r.singers?.length?r.singers:item.recording?.singers||[]
 const title=(item.showNames?'<small class="discArtist">'+(singers.length>3?'歌唱 '+singers.length+'名義':esc(singers.join('、')))+'</small>':'')+esc(r.title)+'<b>'+esc(label)+'</b>'
 return '<td class="mvState '+state+'" title="'+esc([item.discTitle,...singers].join(' ・ '))+'">'+(r.song?'<a href="'+url('song',r.song.title)+'">'+title+'</a>':'<div>'+title+'</div>')+'</td>'
 }
 const tags=model.prismFormats.filter(([k])=>r.prism.details[k]).map(([k,t])=>pill(k,short[k]||t))
 if(!tags.length||r.scheduleWindow||status!=='implemented')tags.push(pill('state',r.scheduleWindow||stateNames[status]))
 if(status==='scheduled'&&r.implementation.date)tags.push('<small class="discArtist">'+esc(date(r.implementation.date))+'</small>')
 for(const format of plannedFormats(r))tags.push(pill('state',format+'MV予定'))
 if(r.prism.vocals.status==='implemented')tags.push(pill('vocals',prismVocalLabel(r.prism.vocals)).replace('限定歌い分け','限定<wbr>歌い分け'))
 const disc=couplingDisc(r)
 const content=(disc&&prismSeries?'<small class="discArtist">'+esc((r.singers.length?r.singers:r.recordings.find(t=>t.album===disc)?.singers||[]).join('、'))+'</small>':'')+esc(r.title)+'<div>'+tags.join('')+'</div>'
 return '<td class="'+status+'">'+(r.song?'<a title="'+esc([r.title,r.implementation.date,...formats(r.prism)].filter(Boolean).join(' ・ '))+'" href="'+url('song',r.song.title)+'">'+content+'</a>':'<div>'+content+'</div>')+'</td>'
 }
 // Filter the bands first so the group and disc headings span only the visible rows.
 const choices=unique(sections.flatMap(s=>s.columns.map(c=>c[0])))
 if(selected&&!choices.includes(selected))choices.push(selected)
 const visible=[]
 const counted=new Set(),matching=new Set()
 for(const section of sections){
  const {columns}=section,idx=columns.findIndex(c=>c[0]===selected)
  const rows=[]
  for(const group of section.rows){
   const bands=[]
   for(const band of group.bands){
    band.forEach((item,i)=>{if(item&&columns[i])matching.add(columns[i][0])})
    if(!selected)continue
    if(band[idx])counted.add(band[idx].row)
    if(idx>=0&&(band[idx]||blanks))bands.push([band[idx]])
   }
   if(bands.length)rows.push({...group,bands})
  }
  if(rows.length)visible.push({...section,columns:[columns[idx]],rows})
 }
 // A match in a right-hand column otherwise looks like an empty table on phones.
 const narrow=searching&&!selected
 if(narrow)for(const section of sections){
  const occupied=section.columns.map((_,i)=>section.rows.some(group=>group.bands.some(b=>b[i])))
  section.columns=section.columns.filter((_,i)=>occupied[i])
  for(const group of section.rows)group.bands=group.bands.map(b=>occupied.flatMap((present,i)=>present?[b[i]]:[]))
 }
 const standard=unique(db.people.map(r=>r[2])).filter(n=>choices.includes(n)&&(!searching||matching.has(n)||n===selected))
 const shortcuts=standard.length?'<div class="unitShortcuts">'+['',...standard].map(n=>'<button type="button" data-unit-col="'+esc(n)+'" aria-pressed="'+(n===selected)+'" style="'+unitStyle([n])+'">'+esc(n||'全列')+'</button>').join('')+'</div>':''
 const controls='<div class="matrixFocus"><select aria-label="表示するユニット・列"><option value="">'+(searching?'該当する列をすべて表示':'全列（横にスクロール）')+'</option>'+choices.filter(t=>!searching||matching.has(t)||t===selected).map(t=>'<option'+(t===selected?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'+
 (selected?'<label><input id="emptyBands" type="checkbox" '+(blanks?'checked':'')+'>空欄も比較</label>':'')+'</div>'+shortcuts
 if(selected){
  $('#status').textContent='検索 '+items.length+'枠 ／ '+selected+'列 '+counted.size+'枠'
  sections.splice(0,sections.length,...visible)
 }
 const miss=selected&&!counted.size?'<div class="columnMiss" role="status">'+esc(selected)+'列に該当する曲はありません。<div class="quick">'+[...matching].slice(0,3).map(n=>'<button data-unit-col="'+esc(n)+'">'+esc(n)+'列を表示</button>').join('')+'<button data-unit-col="">全列で表示</button></div></div>':''
 const mv=sections.findIndex(s=>s.id==='2d')
 const jump='<div class="matrixNav"><select aria-label="表を選んで移動"><option value="">表へ移動</option>'+sections.map((s,i)=>'<option value="'+i+'">'+esc(s.title)+'</option>').join('')+'</select>'+(mv<0?'':'<button type="button" data-jump="'+mv+'">シリーズ別 2DMV ↓</button>')+'</div>'
 const legend=(prismSeries?'':'<p class="matrixExplanation">越境曲は参加ユニットごとに表示します。件数は同じ曲の同じ版を1枠として集計します。</p>')+'<div class="pfLegend">— 対象曲なし　未実装＝実装前　未確認＝情報不足<details><summary>表の記号</summary>'+model.prismFormats.slice(0,3).map(([k,t])=>pill(k,t)).join('')+pill('vocals','歌い分け実装済み')+'　譜面＝リズムゲーム　視聴＝MV視聴専用<br>ユニット限定歌い分けは、原曲メンバーの配置に応じて歌唱パートが変わります。</details></div>'
 return controls+miss+(sections.length?jump+legend:'')+
 sections.map((s,i)=>'<h2 id="section'+i+'" style="scroll-margin-top:85px">'+esc(s.title)+'</h2><div class="prismCross'+(selected?' oneUnit':'')+'" tabindex="0" aria-labelledby="section'+i+'"><table style="--cols:'+s.columns.length+'"><thead><tr><th>'+(['existing','new'].includes(s.id)?'周回':'シリーズ')+'</th>'+s.columns.map(prismHeader).join('')+'</tr></thead>'+s.rows.map((g,j)=>'<tbody>'+(g.disc&&g.series.slice(0,-3)!==s.rows[j-1]?.series.slice(0,-3)?'<tr class="discBreak"><th colspan="'+(s.columns.length+1)+'"><span>'+esc(g.series.slice(0,-3))+'　／　B面・C面</span></th></tr>':'')+g.bands.map((cells,i)=>'<tr>'+(i?'':'<th scope="rowgroup" rowspan="'+g.bands.length+'">'+(g.disc?'<span class="discSeries">'+esc(g.series.replace(/ [0-9]+$/,''))+'</span><b class="discNo">'+esc(g.series.match(/[0-9]+$/)?.[0])+'</b>':esc(g.series).replace(/^(シャニソン|Song for Prism)(既存)?(\d+周目)$/,'$1<wbr><span class="roundNo">$2$3</span>'))+'</th>')+cells.map(cell).join('')+'</tr>').join('')+'</tbody>').join('')+'</table></div>').join('')
}
const songMap=new Map(list.song.map(x=>[x.name,x]))
const discsBySong=new Map()
  const personalCategory=r=>r.shortTitle==='SE@SONAL WINTER'?(r.lantisCategories?.[0]||r.series):r.series==='ポプマス'?'POPLINKS':r.series==='"円環 -Halo around-"'?'円環':r.series==='Synse-Side'?'Synthe-Side':r.series||r.lantisCategories?.[0]||'分類未設定';
  const seriesHeading=r=>r.series==='"円環 -Halo around-"'?'“円環 -Halo around-”':r.series==='CANVAS'?'“CANVAS”':r.series==='Synse-Side'?'Synthe-Side':personalCategory(r);
  const personalOptions=()=>{const available=new Set(db.discs.map(personalCategory)),ordered=[];for(const label of db.lantisCategoryOrder){if(label==='Song for Prism')ordered.push('Song for Prism1周目','Song for Prism2周目','Song for Prism3周目','PJ: REFRACTIONS');else if(label==='"円環 -Halo around-"')ordered.push('円環');else if(label!=='OTHER')ordered.push(label);}ordered.push('ブランド合同','コラボ','XR','STARLIT SEASON','POPLINKS','ツアマス','単曲リリース','その他','Project“ReLight”AXE8');return['',...ordered.filter((v,i,a)=>available.has(v)&&a.indexOf(v)===i),...Array.from(available).filter(v=>!ordered.includes(v)).sort((a,b)=>a.localeCompare(b,'ja',{numeric:true}))];};
const albumCategories=personalOptions().filter(Boolean)
function orderDiscs(items,f){
 const mode=f.sort
 const rank=r=>r.lantisPositions?.[f.lantis]??r.lantisOrder??Infinity
 const numeric=(a,b)=>a.shortTitle.localeCompare(b.shortTitle,'ja',{numeric:true})
 // Month or part-month release windows are sortable, but never become invented release dates.
 const releaseKey=r=>{
  if(r.sortDate)return r.sortDate
  const match=r.date.match(/^(\d{4})年(\d{1,2})月(上旬|中旬|下旬)?/)
  if(!match)return ''
  const part={上旬:'0',中旬:'1',下旬:'2'}[match[3]]||''
  return match[1]+'-'+match[2].padStart(2,'0')+'-'+part
 }
 return items.sort(({disc:a},{disc:b})=>{
 if(!mode||mode==='公式サイト掲載順'){
 const group=mode?0:albumCategories.indexOf(personalCategory(a))-albumCategories.indexOf(personalCategory(b))
 return group||rank(a)-rank(b)||numeric(a,b)
 }
 if(mode==='名前順')return numeric(a,b)
 const left=releaseKey(a),right=releaseKey(b)
 if(!left||!right)return left?-1:right?1:numeric(a,b)
 return (mode==='発売日が古い順'?1:-1)*left.localeCompare(right)||numeric(a,b)
 })
}
const sortKeys={'アルバム順（登録順）':'registered','シャニソンシリーズ順':'prism-series','発売日が新しい順':'newest','発売日が古い順':'oldest','フル音源公開日が古い順':'full-release-oldest','フル音源公開日が新しい順':'full-release-newest','曲名順':'title','シャニソン実装が古い順':'prism-oldest','シャニソン実装が新しい順':'prism-newest','シャニソンの時間が短い順':'game-shortest','シャニソンの時間が長い順':'game-longest','フル音源が短い順':'full-shortest','フル音源が長い順':'full-longest'}
const games={'enza楽曲試聴追加済み':'enza','シャニソン実装済み':'prism','シャニソン未実装':'prism-unimplemented','シャニソン実装予定':'prism-scheduled','シャニソン実装状況未確認':'prism-unknown'}
const crossGameFilters=new Map()
const preferred=rs=>rs.find(r=>r.preferredDisplay)||rs.find(r=>r.edition&&r.singers.some(n=>norm(n)===norm(r.edition)))||rs[0]
function orderSongs(items,f){
 const sort=sortKeys[f.sort]||'registered'
 const byName=new Map(items.map(x=>[x.name,x]))
 const crossGame=crossGameFilters.get(f.game)
 const records=model.resultRows(sort==='prism-series'?db.library:songListLibrary,{sort,game:crossGame?undefined:games[f.game],series:f.seriesList||[],singer:f.singer||''},db.people.map(r=>r[0]))
 const separate=sort.startsWith('prism-')||/^(game|full)-(shortest|longest)$/.test(sort)
 const editions=separate&&f.q?.trim()?new Set(records.filter(r=>r.song&&songMap.get(r.song.title)?.originalTrack).map(r=>r.song.title)):null
 const out=[]
 for(const r of records){
 if(!r.song)continue
 if(crossGame&&!crossGame.titles.has(r.song.title))continue
 // Keep one history per song. Explicit chart and duration sorts compare
 // releases with their own chart or runtime, including the Mortal Remix.
 const original=separate?songMap.get(r.song.title)?.originalTrack:null
 const x=byName.get(original?.name||r.song.title)
 if(!x)continue
 if(separate&&(f.role||f.author)&&!creditMatches(songMap.get(r.song.title)||x,f.role,f.author))continue
 if(editions?.size&&!original&&relatedTracks.get(x)?.some(v=>editions.has(v.name)&&matches({text:v.name+' '+(v.additionalCredit||'')},f.q))&&!matches({text:x.name},f.q))continue
 const primary=sort==="prism-series"&&r.singers.length?r.singers:x.primary
 const series=sort==='prism-series'?prismSeriesName(r):x.series
 const fact=sort.startsWith('full-release')?r.fullRelease?.date:sort.startsWith('game-')?model.durationText(r.durations.game):sort.startsWith('full-')?model.durationText(r.durations.full):sort.startsWith('prism-')?r.implementation.date:r.firstRelease?.date
 const metric=sort.startsWith('full-release')?'音源公開':sort.startsWith('game-')?'ゲーム尺':sort.startsWith('full-')?'フル尺':sort.startsWith('prism-')?stateNames[r.implementation.status]:x.category==='外部'?'収録盤発売':'発売'
 out.push({...x,primary,series,nativeRow:true,audio:r,editionPage:original?r.song.title:'',openGames:!!crossGame,metric,display:r.title,book:sort==='prism-series'?'シャニソン':x.book,day:fact||'',info:[series,primary.join(' ／ ')].filter(Boolean).join(' ・ ')})
 }
 if(f.scope==='その他の楽曲も表示'&&!f.game&&!f.seriesList?.length){
 const included=new Set(out.map(x=>x.name))
 const extras=items.filter(x=>!regMap.has(x.name)&&!included.has(x.name))
  for(const x of extras.sort((a,b)=>a.series.localeCompare(b.series,'ja')||a.name.localeCompare(b.name,'ja')))out.push(x)
  if(sort==='title')out.sort((a,b)=>(a.display||a.name).localeCompare(b.display||b.name,'ja'))
  if(sort==='oldest'||sort==='newest')out.sort((a,b)=>{
   if(!a.day||!b.day)return a.day?-1:b.day?1:0
   return (sort==='newest'?-1:1)*date(a.day).localeCompare(date(b.day))
  })
 }
 if(sort==='prism-series'){
  const groups=new Map()
  for(const x of out)bucket(groups,x.book+'|'+x.series,x)
  return [...groups.values()].flat()
 }
 return !f.sort?axeOrder(out):out
}
function setupSeries(params){
 const picker=document.createElement('details')
 picker.className='seriesPicker'
 const names=unique(registered.flatMap(r=>r.recordings.map(model.recordingSeries)))
 picker.innerHTML='<summary>シリーズを複数選択</summary><input id="findSeries" type="search" placeholder="シリーズ名を検索" aria-label="シリーズ名を検索"><div>'+names.map(n=>'<label><input type="checkbox" value="'+esc(n)+'">'+esc(n)+'</label>').join('')+'</div><button type="button">シリーズを解除</button>'
 $('#options').prepend(picker)
 const checks=[...picker.querySelectorAll('input[type=checkbox]')]
 checks.forEach(c=>c.checked=params.getAll('cd').includes(c.value))
 picker.querySelector('#findSeries').oninput=e=>checks.forEach(c=>c.parentNode.hidden=!norm(c.value).includes(norm(e.target.value)))
 return checks
}
function trackScope(a){
 if(a.project)return '企画名でまとめた楽曲です。CDの収録順はありません。'
 if(a.partial)return '一部の収録曲を掲載しています。番号は元の曲順です。'
 if(a.secretTracks)return '公式の曲目は01〜06。07・08はCDのシークレットトラックです。'
 if(a.type==='配信リリース')return '単曲配信'
 return a.officialIndex?'公式の曲目を確認済み':'登録済みの曲目'
}
function albumCSV(items){
 const rows=[['アルバム・企画','サイト内分類','ランティス公式分類','シリーズ','種類','発売日','曲順あり音源','楽曲対応','掲載範囲'],...items.map(({disc:r})=>[r.title,personalCategory(r),r.lantisCategories.join(' / '),r.series,r.type,r.date,r.trackCount,r.songCount,trackScope(r)])]
 archive.csv(rows,'アルバム一覧')
}
function songCSV(items){
 const header=['表示名','集計する楽曲','楽曲区分','シリーズ','歌唱名義','収録盤発売日','フル音源公開日','シャニソン実装','実装日','フル音源（秒）','シャニソン（秒）','披露回数','集計設定']
 const scope=covers.scopeLabel()||'標準'
 const rows=items.map(x=>{
  const r=x.audio
  const a=r?.implementation
  const full=r&&(r.fullRelease||model.fullReleaseFor(r.song))
  return [x.display||x.name,x.name,x.category,x.series,x.primary.join(' ／ '),date((r?r.firstRelease?.date:x.day)||''),date(full?.date||''),a?stateNames[a.status]:'',a?.status==='implemented'?date(a.date||''):'',r?.durations.full?.seconds,r?.durations.game?.seconds,covers.count(x.name),scope]
 })
 archive.csv([header,...rows],labels.song)
}
function articleCSV(items){
 const header=['記事名・内容','掲載年','掲載元','原文URL','分類','テーマ','掲載日','取材キャスト','周年','リンク確認日','確認結果']
 archive.csv([header,...items.map(x=>[x.name,year(x),x.info,x.address,x.tag,x.subjects.join(' ／ '),x.day,x.people.join('、'),x.anniversary,articleCheckDay,x.verified?'記事を確認':'メンテナンス表示'])],labels.articles)
}
function albumTrackSearch(a){
 const rows=[...document.querySelectorAll('#discTracks > .row')]
 for(const btn of main.querySelectorAll('[data-disc-to]'))btn.onclick=()=>{
  const section=document.getElementById(btn.dataset.discTo)
  section.focus({preventScroll:true})
  section.scrollIntoView({block:'start'})
 }
 const q=$('#trackQuery'),kind=$('#trackKind'),playable=$('#trackAudioOnly')
 const records=a.tracks.map((t,i)=>({
  playable:!!rows[i].querySelector('button[data-play]'),
  text:[t.title,t.singer,t.version,t.kind,...t.media.map(([label])=>label),...t.titles.flatMap(n=>[n,...(byTitle.get(n)?.aliases||[])]),...parts(t.singer).map(n=>nameReadings[n])].join(' ')
 }))
 const count=records.filter(r=>r.playable).length
 playable.hidden=!count||count===rows.length
 let audioOnly=!playable.hidden&&!!history.state?.trackAudioOnly
 function draw(){
  let n=0
  playable.setAttribute('aria-pressed',String(audioOnly))
  rows.forEach((el,i)=>{
   const t=a.tracks[i]
   el.hidden=!!((kind.value&&(t.kind||'曲との対応未確認')!==kind.value)||
    !matchWords(records[i],q.value)||(audioOnly&&!records[i].playable))
   if(!el.hidden)n++
   else el.querySelector('.ytClip button[aria-expanded="true"]')?.click()
  })
  $('#trackTotal').textContent=n+' / '+a.tracks.length+(a.project?'曲':'トラック')
  $('#discClear').hidden=!q.value&&!kind.value&&!audioOnly
  $('#discEmpty').hidden=n>0||!a.tracks.length
  remember({trackQuery:q.value,trackKind:kind.value,trackAudioOnly:audioOnly})
 }
 q.value=window.history.state?.trackQuery||'';kind.value=window.history.state?.trackKind||''
 playable.onclick=()=>{audioOnly=!audioOnly;draw()}
 $('#discClear').onclick=()=>{q.value=kind.value='';audioOnly=false;draw();q.focus()}
 q.oninput=kind.onchange=draw;draw()
}
list.album=[]
for(const [index,a] of db.discs.entries()){
 const count=a.project?a.tracks.length+'曲':[a.type==='その他のCD'?'':a.type,a.tracks.length+'トラック'+(a.partial?'掲載':'')].filter(Boolean).join(' ・ ')
 const x=entry('album',a.id,a.shortTitle,a.date,personalCategory(a),count,[], '', '',[a.title,...a.aliases,...a.tracks.flatMap(t=>[t.title,t.singer,t.version,t.kind,...t.titles])].join(' '))
 x.disc=a;x.rows=a.tracks;x.text+=norm([a.artist,...a.lantisCategories,personalCategory(a)].join(' '));x.info=[a.artist,x.info].filter(Boolean).join(' ／ ')
 if(a.readings)x.text+='|'+a.readings.map(norm).join('|')
 for(const [j,t] of a.tracks.entries())for(const n of unique([...t.titles,...(songMap.has(t.title)?[t.title]:[])])){
 if(!discsBySong.has(n))discsBySong.set(n,new Map())
 discsBySong.get(n).set(a.id,x)
 const s=songMap.get(n)
 if(s&&s.category==='ブランド合同'&&t.kind==='通常版'&&t.singer.startsWith('THE IDOLM@STER '))s.jointCredit=t.singer
 if(s && !s.firstDisc&&!a.project){s.firstDisc=x;s.discIndex=index*10000+j}
 }
}
for(const x of list.song){
 const s=byTitle.get(x.name)
 x.media=s?.media||[]
 x.ensemble=s?.ensemble||[]
 if(x.jointCredit)x.text+=norm(x.jointCredit)
 x.staff=roles.map(()=>[])
 x.singers=unique(s?s.recordings.flatMap(r=>r.singers):(x.recordedVoices||[]).flatMap(parts))
 const releases=[...(discsBySong.get(x.name)?.values()||[])]
 x.discKeys=unique(releases.flatMap(a=>a.disc.readings||[]))
 x.discSearch=[...releases.map(a=>a.name),...x.discKeys].map(norm).join('|')
 x.text+=norm([...(s?.aliases||[]),...x.singers].join(' '))+'|'+x.discSearch
 x.searchHints=[...(songSearchHints.get(x.name)||[])]
 if(s?.recordings.some(r=>[r.series,r.album,r.metadata?.['シャニソン周期']].some(v=>/refrac[7t]ions/i.test(v||''))))
  x.searchHints.push('りふらく','りふらくしょん','りふらくしょんず')
 if(x.singers.some(n=>/^Team[.](Stella|Luna|Sol)$/i.test(n)))x.searchHints.push('ぞくせい','ぞくせいきょく','属性','属性曲')
 if(x.searchHints.length)x.text+='|'+x.searchHints.map(norm).join('|')
 for(const c of creditsBySong.get(x.name)||[]){
 roles.forEach((role,i)=>{
 for(const name of model.creditNames(c[i+1])){
 if(/^(未登録|未確認|不明|[-―—])$/.test(name))continue
 const key=model.creatorKey(name)
 if(!key)continue
 if(!authors.has(key))authors.set(key,{name,works:new Map()})
 const a=authors.get(key)
 if(!a.works.has(x))a.works.set(x,new Set())
 a.works.get(x).add(role)
 if(!x.staff[i].includes(key))x.staff[i].push(key)
 }
 })
 }
}
for(const [key,a] of authors){
 const info=roles.map(r=>r+' '+[...a.works.values()].filter(set=>set.has(r)).length+'曲').join(' ／ ')
 const x=entry('creator',key,a.name,'',a.works.size+'曲',info,[],'','',[...a.works.keys()].map(x=>x.name).join(' '))
 x.rows=[...a.works.keys()]
 x.roles=unique([...a.works.values()].flatMap(set=>[...set]))
}
list.creator.sort((a,b)=>b.rows.length-a.rows.length)
list.video=[]
// Some bonuses come with a CD that has no standalone video product.
const products=[...db.bd]
for(const [event,title,scope,content] of db.bonus){
 if(db.bd.some(d=>d.bonus.some(b=>b.event===event)))continue
 let d=products.find(d=>d.title===title)
 if(!d){
  const disc=db.discs.find(a=>a.shortTitle===title.replace(/（付属Blu-ray）$/,''))
  d={title,date:disc?.date||'',main:'',status:'付属映像',regular:'',edition:'',media:[],bonus:[],discId:disc?.id}
  products.push(d)
 }
 d.bonus.push({event,edition:title,scope,content})
}
for(const [i,b] of products.entries()){
 const x=entry('video',i,b.title,b.date,b.status,b.main,[],details(['本編',b.main],['通常版',b.regular],['初回・特装版',b.edition])+b.bonus.map(r=>row(r.family?'ツアー共通特典':'特典収録',esc([r.event,r.scope,r.edition,r.content].join(' ／ ')))).join('')+videos(b.media),'',[b.regular,b.edition,...b.bonus.flatMap(v=>[v.event,v.content])].join(' '))
 x.media=b.media
 if(b.discId)x.body=row('収録CD','<a href="'+url('album',b.discId)+'">'+esc(b.title.replace(/（付属Blu-ray）$/,''))+'</a>')+x.body
}
function songBody(x){
 const s=byTitle.get(x.name)
 const releases=[...(discsBySong.get(x.name)?.values()||[])]
 const discs=releases.filter(a=>!a.disc.project)
 const projects=releases.filter(a=>a.disc.project)
 const showRelease=a=>'<a href="'+href('album',a)+'">'+esc(a.name)+'</a>'
 const staff=roles.map((role,i)=>row(role,x.staff[i].map(creatorCredit).join(' ／ '))).join('')
 const extra=unique((s?.recordings||[]).flatMap(r=>Object.entries(r.metadata).filter(([k,v])=>v&&!['enza実装','シャニソン実装','歌い分け','ソロ歌唱','歓声追加','定点＆縦画面','視点追加','MV公開'].includes(k)).map(([k,v])=>k+'　'+v)))
 return row('楽曲区分',esc(x.category))+ (s?details(['音源の長さ','フル '+model.durationText(s.durations.full)+' ／ シャニソン '+model.durationText(s.durations.game)],['フル音源公開日',date(model.fullReleaseFor(s)?.date||'')]):'')+(staff?'<h2>制作クレジット</h2><div class="panel">'+staff+'</div>':'')+
 videos(x.media)+row('収録アルバム',foldText(discs.map(showRelease).join('<br>'),discs.length+'件を表示',discs.length>3))+
 row('関連企画',projects.map(showRelease).join('<br>'))+
 gameInfo(x)+
 (extra.length?'<section class="panel"><div class="flatTitle">配信・ソロコレなどの登録情報</div>'+extra.map(v=>'<p>'+esc(v)+'</p>').join('')+'</section>':'')
}
function releaseSource(v){
 if(v.startsWith('https://starlit-season.idolmaster.jp/'))return 'スタマス公式'
 if(v.startsWith('https://columbia.jp/'))return '日本コロムビア'
 if(v.startsWith('https://catalog.bandainamcomusiclive.co.jp/'))return 'バンダイナムコミュージックライブ'
 if(v.startsWith('https://idolmaster-official.jp/'))return 'アイマスポータル'
 return v.includes('/lzc-')?'Lantis（配信）':'Lantis'
}
// Normalize typography only. Bracketed edition names still identify
// distinct releases, even if the track lists have the same songs.
function trackNameKey(text){return norm(text).replace(/[“”]/g,'"').replace(/’/g,"'")}
// A release-specific label wins. For catalog audio, require the printed
// track, edition and a single matching source. Never borrow a base song's
// player for a solo, remix, medley or another vocal lineup.
function trackSource(a,t){
 if(t.media.length||t.audioPage||a.project||t.titles.length!==1||!t.track)return ''
 const s=byTitle.get(t.titles[0])
 if(!s||!s.releaseAppearances.some(r=>r.disc===t.disc&&r.track===t.track&&r.kind===t.kind&&
   (r.album===a.title||a.aliases.includes(r.album))&&norm(r.officialTrackTitle)===norm(t.title)))return ''
 const variant=t.kind==='ユニット・別歌唱版'&&t.version.match(/^-(\d+) colors-$/i)
 const title=trackNameKey(t.title),name=trackNameKey(s.title)
 let label
 if(t.kind==='通常版'&&title===name)label='公式音源'
 else if(variant&&title===name+norm(t.version))label='公式音源 · '+variant[1]+'人Ver.'
 else if(t.kind==='Off Vocal'&&/^\d{4} Remastering Ver\.$/.test(t.version)&&title===name+'('+norm(t.version)+')(offvocal)')label='Off Vocal · '+t.version
 else if(['Off Vocal','Game Size'].includes(t.kind)&&title===name+'('+norm(t.kind)+')'){
  label=t.kind
  if(t.kind==='Off Vocal'&&s.title.startsWith('Migratory Echoes (')&&/^ECHOES 0[1-8]$/.test(a.shortTitle))label+=' · '+a.shortTitle
 }
 else return ''
 const originals=s.recordings.some(r=>r.album&&r.sortDate&&r.sortDate===a.sortDate&&trackNameKey(a.title).includes(trackNameKey(r.album).replace(/^アニメ/,'')))
 if(!originals&&!variant&&!(t.kind==='Off Vocal'&&/^OFF VOCAL COLLECTION\b/i.test(a.shortTitle)))return ''
 const hits=s.media.filter(([tag,v])=>(tag===label||tag===label+' · '+label)&&playerId(v))
 return hits.length===1?hits[0][1]:''
}
// The album filter must include the same song-level players as the track list.
for(const item of list.album){
 const a=item.disc
 item.hasPreview=!!a.media.length||a.tracks.some(t=>t.media.length||trackSource(a,t))
}
function albumBody(a){
 const unitVersion=t=>t.kind==='ユニット・別歌唱版'&&unitPalette[t.singer]&&norm(t.version)===norm(t.singer+'Ver.')
 const allUnits=a.tracks.filter(t=>t.kind==='ユニット・別歌唱版').every(unitVersion)
 const related=list.album.filter(x=>a.related.includes(x.id))
 const bonusDisc=list.video.find(x=>products[+x.id].discId===a.id)
 const multiDisc=new Set(a.tracks.map(t=>t.disc||1)).size>1
 const tracks=a.tracks.map(t=>{
 const names=unique([...t.titles,...(songMap.has(t.title)?[t.title]:[])].filter(n=>songMap.has(n)).map(n=>songMap.get(n).originalTrack?.name||n))
 // Retain the official index for search, speech and hover. A version
 // already printed below the title should not be printed twice.
 let display=t.title
 const namedVersion=(t.kind==='ソロ版'||t.kind==='ユニット・別歌唱版')&&t.singer&&norm(t.version)===norm(t.singer+'Ver.')
 if(namedVersion){
  for(const suffix of ['（'+t.version+'）','('+t.version+')',' '+t.version]){
   if(display.endsWith(suffix)){display=display.slice(0,-suffix.length).trim()||t.title;break}
  }
 }else if(t.singer==='THE IDOLM@STER FIVE STARS!!!!!'&&display.endsWith(' '+t.singer)){
  display=display.slice(0,-t.singer.length).trim()||t.title
 }else display=display.replace(/\s*[(（](Game Size|Off Vocal)[)）]$/i,(s,k)=>norm(k)===norm(t.kind)?'':s)||t.title
 const original=display===t.title?'':' title="'+esc(t.title)+'" aria-label="'+esc(t.title)+'"'
 const title=names.length===1?'<a class="discName" href="'+url('song',names[0])+'"'+original+'>'+esc(display)+'</a>':'<strong class="discName"'+original+'>'+esc(display)+'</strong>'
 const index=t.track?String(t.track).padStart(2,'0'):'♪'
 const number='<span class="discTrackNo">'+(multiDisc?'<small>DISC '+esc(t.disc||1)+'</small>':'')+'<b>'+esc(index)+'</b></span>'
 const version=t.version&&!norm(t.title).includes(norm(t.version))&&t.version!==t.kind?t.version:''
 const voices=parts(t.singer)
 const voice=voices.map(n=>{
  const color=voices.length===1&&(db.idolColors[n]||unitPalette[n])
  return '<span'+(color?' class="discVocal" style="--voice:'+esc(color)+'"':'')+'>'+esc(n)+'</span>'
 }).join('')
 const kind=unitVersion(t)?'ユニット版':t.kind
 const kindTitle=kind!==t.kind?' title="'+esc(t.kind)+'"':''
 const tags='<small'+kindTitle+'>'+esc(kind||'曲との対応未確認')+'</small>'+(version?'<small>'+esc(version)+'</small>':'')
 // Only omit an edition label already visible in the album heading. Keep
 // credits such as 「真乃参加の6人版」 for the other releases.
 const label=t.media.length===1?t.media[0][0]:''
 const full=/^公式フル音源 · (?:ECHOES \d{2}|[^／·/]+盤)$/.test(label)
 const edition=label===t.kind&&['Game Size','Off Vocal'].includes(label)
 const stream=label.split(' · ')[0]==='配信音源'
 const note=stream?label.split(' · ')[1]:''
 const source=full||edition||stream?t.media[0][1]:trackSource(a,t)
 const audioType=full?'release':edition?'version':stream?'stream':'song'
 const caption=stream?'配信版を再生'+(note?' · '+note:''):'音源を再生'
 const clips=source?player(source,caption,t.title+(note?'（'+note+'）':full?'（フル音源）':'')):
  t.audioPage?outside(t.audioPage,'Apple Musicで見る'):t.media.map(([name,v])=>player(v,name)).join('')
 return '<div class="row discTrack">'+number+'<div'+(source?' class="trackAudio" data-audio="'+audioType+'"':'')+'>'+title+'<div class="discCredit">'+tags+(voice?'<div>'+voice+'</div>':'')+'</div>'+(names.length>1?names.map(n=>link('song',n)).join(' ／ '):'')+clips+'</div></div>'
 }).join('')
 const info=details(['商品情報',[a.product.catalogNumber,a.product.price,a.product.firstPress].filter(Boolean).join(' ／ ')],['公式分類',a.lantisCategories.join(' ／ ')],['掲載範囲',trackScope(a)])
 const refs=row('公式情報',a.official.map(v=>outside(v,releaseSource(v))).join(' ／ '))+
  (a.distribution?row('配信情報',outside(a.distribution,'OTOTOY')):'')+
  (bonusDisc?row('付属Blu-ray','<a href="'+href('video',bonusDisc)+'">'+esc(products[+bonusDisc.id].bonus.map(b=>b.event).join(' ／ '))+' ›</a>'):'')+
  row('関連盤',related.map(x=>'<a href="'+href('album',x)+'">'+esc(x.name)+'</a>').join(' ／ '))
 const featured=videos(a.media)
 const heading=a.project?'企画の楽曲':'収録内容'
 const summary=a.project||a.partial||a.secretTracks?'<p class="discScope">'+esc(trackScope(a))+'</p>':''
 const more=info+refs
 const jump=(label,to)=>'<button type="button" data-disc-to="'+to+'" aria-controls="'+to+'">'+esc(label)+'</button>'
 const kinds=unique(a.tracks.map(t=>t.kind||'曲との対応未確認'))
 const toolbar='<div class="tools attbar discTools"><input type="search" id="trackQuery" aria-label="曲名・版名・歌唱者を検索" placeholder="曲名・歌唱者で検索"><select id="trackKind" aria-label="音源の種類"'+(kinds.length<2?' hidden':'')+'><option value="">すべての音源</option>'+kinds.map(t=>'<option value="'+esc(t)+'">'+esc(t==='ユニット・別歌唱版'&&allUnits?'ユニット版':t)+'</option>').join('')+'</select></div>'
 return (featured?'<div class="discPreview">'+featured+'</div>':'')+
  '<div class="discHeading"><h2 id="discList" tabindex="-1">'+heading+'</h2>'+(more?jump(a.project?'企画情報 ↓':'商品情報・出典 ↓','discRefs'):'')+'</div>'+summary+toolbar+
  '<div class="discCount"><span id="trackTotal" role="status"></span><button id="trackAudioOnly" type="button" aria-pressed="false" hidden>音源あり</button><button id="discClear" type="button" hidden>絞り込みを解除</button></div><p id="discEmpty" hidden>条件に合う曲がありません。</p><div class="panel" id="discTracks">'+(tracks||'曲順・収録曲は未登録です。')+'</div>'+
  (more?'<div class="discHeading"><h2 id="discRefs" tabindex="-1">'+(a.project?'企画情報':'商品情報・出典')+'</h2>'+jump(heading+'に戻る ↑','discList')+'</div><div class="panel discNotes">'+more+'</div>':'')
}


const href=(k,x)=>k==='attendance'&&x.attendanceHash?x.attendanceHash:k==='prism'&&x.song?url('song',x.song):url(k==='rank'?'song':k,x.editionPage||(x.id??x.name))+(k==='song'&&x.openGames?'?view=games':'')
const card=(k,x)=>k==='song'?musicCard(x):k==='venue'?venueHit(x):k==='articles'?articleLink(x):['album','event'].includes(k)?itemCard(k,x):'<a class="card" style="'+colors[k]+';'+(x.unitStyle||'')+'" href="'+href(k,x)+'"><small><i class="pill">'+esc(k==='rank'?x.rows.length+'回 ・ '+unique(x.rows.map(r=>r[0])).length+'公演':x.tag||labels[k])+'</i> '+esc(x.day)+(x.archive&&k==='program'?'　録画リンクあり':'')+'</small><b>'+esc(x.name)+'</b><span>'+esc(x.info)+'</span>'+icon('next')+'</a>'
const grid=(k,a)=>'<div class="grid">'+a.map(x=>card(k,x)).join('')+'</div>'
function showLink(name){
 const title=name.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'')
 return '<a class="eventRef" href="'+url('event',name)+'">'+esc(title)+'</a>'
}
function foldText(html,caption,fold){
 return fold?'<section class="moreText"><div class="flatTitle">'+esc(caption)+'</div>'+html+'</section>':html
}
function airRoleMatch(x,role,people,mode){
 const names=role==='MC'?x.mc:x.guest
 return names.length&&compareNames(names,people,mode)
}
function mediaFilterHref(k,field,value){
 const [path,params]=location.hash.slice(1).split('?')
 const q=new URLSearchParams(path===k?params:'')
 if(path.startsWith('radio/')&&radioSpecials.some(x=>path==='radio/'+x.id))q.set('tag','特別編')
 if(k==='articles'&&field==='person'){
  q.set('person',value);q.delete('cast');q.delete('second');q.delete('logic')
 }else if(field==='person'){
  // Keep the roles and OR/AND conditions of the original search intact.
  const selected=q.getAll('person')
  if(!selected.length&&!q.has('second')&&!q.has('together')&&!q.has('airRole'))q.set('person',value)
  else if(!selected.includes(value)&&!q.getAll('together').includes(value)&&q.get('second')!==value){
   if(q.has('second'))q.append('together',value)
   else q.set('second',value)
  }
 }else q.set(field,value)
 return '#'+k+'?'+q.toString()
}
function specialRadioLinks(x){
 const links=[outside('https://bangumi.imas-db.jp/?date='+x.day.replaceAll('/','-'),'配信記録')]
 if(x.id.startsWith('P')){
  const album=list.album.find(a=>a.disc.shortTitle==='PANOR@MA WING 0'+x.id.slice(1))
  if(album)links.unshift('<a href="'+href('album',album)+'">収録曲を見る →</a>')
  links.push(outside('https://shinycolors.lantis.jp/extra/220319_1/','シリーズの告知'))
  if(x.id==='P5')links.push(outside('https://x.com/asobistore/status/1562364338593304576','公開日の告知'))
 }else if(x.id==='DARS'){
  links.push(outside('https://www.morinaga.co.jp/public/newsrelease/web/fix/file61f75152268f7.pdf#page=7','公式発表（PDF）'))
 }
 const note=x.id==='P5'?'当初の予定から変更され、8月24日に公開されました。':
  x.people.length?'':'ユニット名での記録です。個人の出演回数には含めていません。'
 return (note?'<p class="muted">'+note+'</p>':'')+'<div class="quick">'+links.join('')+'</div>'
}
function broadcast(k,x,detail=false){
 const radio=k==='radio'
 const [,absent,skip,reading]=x.roles||[]
 const special=unique([...(x.mc||[]),...(x.guest||[]),...(x.vtr||[]),...parts(absent),...parts(skip),...parts(reading)])
 const person=n=>{
 const info=db.people[personOrder(n)]
 const label=esc(n)
 return x.people.includes(n)&&n!=='その他'?'<a class="airCast" style="'+unitStyle([info?.[0]||n])+'" href="'+esc(mediaFilterHref(k,'person',n))+'" title="'+(detail?'この人の全出演回':'この出演者で絞り込む')+'">'+label+'</a>':label
 }
 const line=(label,people)=>people.length?'<div class="airLine"><small>'+esc(label)+'</small><div>'+people.map(person).join(' ')+'</div></div>':''
 const people=x.people.filter(n=>!special.includes(n))
 const credits=line('MC',x.mc||[])+line('ゲスト',x.guest||[])+line('出演',people)+line('VTR',x.vtr||[])+line('朗読のみ',parts(reading))+line('欠席',parts(absent))+line('見合わせ',parts(skip))
 const title=radio?x.title:x.name
 const meta='<div class="airMeta">'+(radio?'<b>第'+esc(x.id)+'回</b>':'')+'<time>'+esc(x.day)+'</time></div>'
 const labels=unique([!radio?(x.day.slice(0,10)>jpDay()?'配信予定':x.privateArchive?'アーカイブ非公開':x.archive?'配信リンクあり':x.day?'配信済み':'日付未登録'):'',...parts(x.tag).map(t=>radio?t:'#'+t),x.unit]).filter(Boolean)
 const unitLink=radio&&x.unit?'<a class="episodeUnit" href="'+esc(mediaFilterHref('radio','radioUnit',x.unit))+'" aria-label="'+esc(x.unit)+'のユニット回を見る">'+esc(x.unit)+'</a>':''
 const top='<div class="airTags">'+labels.map(n=>radio&&n===x.unit?unitLink:!radio&&n.startsWith('#')?'<a class="streamTopic" href="#program?'+esc(new URLSearchParams({tag:n.slice(1)}))+'">'+esc(n)+'</a>':'<span>'+esc(n)+'</span>').join('')+'</div>'
 const play=x.archive?player(x.archive,radio?(x.tag==='動画回'?'動画を見る':'放送を聴く'):'配信先'):''
 const links=(x.resources||[]).map((v,j,all)=>v&&v!==x.archive&&all.indexOf(v)===j?outside(v,j===0&&x.privateArchive&&!x.resources[1]?'公式掲載ページ':['告知','まとめ','まとめ 2','まとめ 3'][j]):'').filter(Boolean)
 const notice=x.programNote?'<p class="streamNote">'+esc(x.programNote)+'</p>':''
 const theme=radio?unitStyle(parts(x.unit)):'' 
 const fallback=!detail&&links.length?(x.privateArchive&&x.resources?.[1]?outside(x.resources[1],'公式まとめ'):links[0]):''
 const actions=play||fallback?'<div class="airActions">'+(play||fallback)+'</div>':''
 const names=credits+notice
 if(detail&&x.special){
  const position=radioSpecials.indexOf(x)
  const adjacent=[[-1,'次の特別編'],[1,'前の特別編']].map(([delta,label])=>{
   const item=radioSpecials[position+delta]
   return item?'<a href="'+href('radio',item)+'">'+label+' ・ '+esc(item.day)+'</a>':''
  }).join('')
  return '<a href="#radio?tag=特別編">← シャニラジ特別編</a><h1>'+esc(x.name)+'</h1><p>'+esc(x.day)+'</p><section class="airItem" style="'+theme+'">'+top+names+specialRadioLinks(x)+'</section><nav class="quick">'+adjacent+'</nav>'
 }
 if(detail){
 const items=list[k],pos=items.indexOf(x)
 const clips=radio?radioVideoList(x):''
 const nav=[[-1,'次の回'],[1,'前の回']].map(([d,t])=>items[pos+d]?'<a href="'+href(k,items[pos+d])+'">'+t+(radio?' ・ 第'+esc(items[pos+d].id)+'回':'')+'</a>':'').join('')
 return '<a href="#'+k+'">← '+(radio?'シャニラジ':'生配信')+'一覧</a><h1>'+esc(x.name)+'</h1><p>'+esc(x.day)+'</p><section class="airItem" style="'+theme+'">'+top+actions+names+(links.length?'<div class="quick">'+links.join('')+'</div>':'')+clips+'</section><nav class="quick">'+nav+'</nav>'
 }
 if(radio){
 const link=href(k,x)
 const type=x.tag==='通常回'||x.special?'':'<span class="episodeKind">'+esc(x.tag)+'</span>'
 const issue=x.special?'特別編':'第'+esc(x.id)+'回'
 const heading='<div class="episodeLink"><a class="episodeDate" href="'+link+'"><b>'+issue+'</b><time>'+esc(x.day)+'</time></a><div class="episodeTitle"><h2><a href="'+link+'">'+esc(title||'シャニラジ')+'</a></h2>'+type+unitLink+clipBadge(x)+'</div></div>'
 const action=x.special?'<a class="specialDetail" href="'+link+'">詳細・出典 ›</a>':play
 return '<article class="episode" style="'+theme+'">'+heading+'<div class="episodeCast">'+(credits||(x.special?'ユニット名義':''))+'</div>'+(action?'<div class="episodePlay">'+action+'</div>':'')+'</article>'
 }
 const shortTitle=title.replace(/^アイドルマスター\s*シャイニーカラーズ\s*(?:特別)?(?:生配信)?\s*/,'').replace(/^[～〜](.*)[～〜]$/,'$1').trim()||title
 return '<article class="airItem streamRow"><div>'+meta+'<h2><a href="'+href(k,x)+'">'+esc(shortTitle)+'</a></h2>'+top+'</div><div class="streamPeople">'+names+'</div><div class="airFoot">'+actions+'<a href="'+href(k,x)+'">詳細 ›</a></div></article>' 
}
function articleLink(x){
 const series=x.anniversary?'<span class="articleAnniv">'+esc(x.anniversary)+'</span>':''
 const people=x.people.some(n=>!x.name.includes(n))?'<div class="articleCast">'+x.people.map(n=>'<a class="airCast" href="'+esc(mediaFilterHref('articles','person',n))+'" style="'+unitStyle([n])+'">'+esc(n)+'</a>').join('')+'</div>':''
 const topics=x.subjects.map(t=>'<a href="'+esc(mediaFilterHref('articles','subject',t))+'">#'+esc(t)+'</a>').join('')
 const notice=x.verified?'':'<span class="readNotice">確認時はメンテナンス中</span>'
 return '<article class="webArticle"><div class="articleLine"><time datetime="'+x.day.replaceAll('/','-')+'">'+x.day+'</time><span>'+esc(x.info)+'</span>'+notice+'</div>'+
  '<h3>'+series+outside(x.address,x.name)+'</h3>'+people+'<div class="subjects"><span>'+esc(x.tag)+'</span>'+topics+'</div></article>'
}
function listedSingers(x){
 const primary=x.primary?.length?x.primary:parts(covers.originalCredit(x.name)||'')
 const matched=x.selectedVoices||[]
 if(x.ensemble?.length&&x.ensemble.every(n=>primary.includes(n))){
  const lead=primary.filter(n=>!x.ensemble.includes(n))
  if(lead.length)return lead.join(' ／ ')+' ／ アンサンブル　'+x.ensemble.join('・')
 }
 if(matched.some(n=>!primary.includes(n)))return '音源歌唱　'+matched.join(' ／ ')
 const shown=unique([...matched,...primary])
 if(shown.length>5){
  const limit=Math.max(3,matched.length)
  return shown.slice(0,limit).join(' ／ ')+(shown.length>limit?' ／ ほか'+(shown.length-limit)+'名':'')
 }
 return shown.length?(x.jointCredit?'シャニマス参加　':'')+shown.join(' ／ '):x.category||''
}
function musicCard(x){
 const value=x.day&&/^\d{4}[-/]/.test(x.day)?date(x.day):x.day
 const metric=value?[x.metric||(x.category==='外部'?'収録盤発売':'発売'),value].join(' '):x.metric
 const label=value||!x.audio||x.metric===stateNames[x.audio.implementation?.status]?metric:metric+'日未確認'
 const count=covers.count(x.name)
 const note=[label,x.match].filter(Boolean).map(v=>'<em>'+esc(v)+'</em>').join('')
 return '<a class="card musicCard" style="'+colors.song+';'+(x.unitStyle||'')+'" href="'+href('song',x)+'"><small><i class="pill">披露 '+count+'回</i>'+note+'</small><b>'+esc(x.display||x.name)+'</b><span>'+esc(listedSingers(x))+'</span>'+icon('next')+'</a>'
}
function resultCard(k,x){
 if(k==='articles')return articleLink(x)
 if(k==='song'&&x.versionHit)return '<div class="songWithVersion">'+card(k,x)+x.versionHit+'</div>'
 if(k==='radio'||k==='program')return broadcast(k,x)
 if(k==='member'){
 const c=db.people.find(r=>r[0]===x.name)?.[1]
 return '<a class="profile" style="'+unitStyle([x.name])+'" href="'+href(k,x)+'"><small>'+esc(x.tag)+'</small><b>'+esc(x.name)+'</b><p>'+esc(parts(c).join(' ／ '))+'</p><small>歌唱 '+x.rows.length+'件 ・ ラジオ '+list.radio.filter(r=>parts(c).some(n=>r.people.includes(n))).length+'回</small></a>'
 }
 if(k==='rank'){
 const rank=x.place
 const facts=x.rankFacts.map(s=>'<span>'+esc(s)+'</span>').join(' ')
 return '<a class="record" href="'+href(k,x)+'"><strong>'+(x.tied?'<small>同率</small>':'')+rank+'位</strong><div><b>'+esc(x.name)+'</b>'+(x.suffix==='日付'?'':'<meter min="0" max="'+x.max+'" value="'+x.score+'"></meter>')+'<small class="rankFacts">'+facts+'</small></div><strong>'+(x.suffix==='日付'?x.last:x.score.toLocaleString('ja-JP')+x.suffix)+'</strong></a>'
 }

 if(k==='links'){
 const style=x.videoColors.length?unitStyle(x.videoColors):'--unit:#277d84'
 const back=x.episode?'<a class="videoEpisode" href="#radio/'+x.episode+'">第'+x.episode+'回の本編 ›</a>':previewTargets(x)
 return '<article class="libraryEntry videoLink" style="'+style+'"><div><h3><a href="'+href(k,x)+'">'+esc(x.name)+'</a></h3><p>'+esc(x.videoNote||x.tag)+'</p>'+back+'</div>'+watchButton(x)+'</article>'
 }
 if(['costume','video','bonus','creator'].includes(k)){
 const bd=k==='video'?products[+x.id]:null
 const head=k==='creator'?[x.lead||'担当楽曲',x.tag]:k==='costume'?[x.unit,'着用記録 '+x.rows.length+'件']:bd?[x.day?x.day+' 発売':bd.announced?bd.announced+' 発表':'',x.tag]:[x.tag]
 const lines=k==='creator'?x.info.split(' ／ ').filter(t=>!t.endsWith(' 0曲')):k==='costume'?[x.line,x.tag]:bd?[x.mainShows?.length?'本編 '+x.mainShows.length+'公演':'',bd.bonus.length?'特典収録 '+bd.bonus.length+'件':'',bd.media?.length?'試聴あり':'']:[x.info]
 if(bd?.announced)lines.push('発売日・収録内容は未確認')
 return '<a class="libraryEntry" href="'+href(k,x)+'" style="'+(x.unitStyle||colors[k])+'"><div class="libraryMeta">'+head.filter(Boolean).map(t=>'<small>'+esc(t)+'</small>').join('')+'</div><h3>'+esc(x.name.replace(/^THE IDOLM@STER SHINY COLORS\\s+/i,''))+'</h3>'+(x.creditHit?'<p class="creditHit">'+esc(x.creditHit)+'</p>':'')+'<div class="libraryFacts">'+unique(lines).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div></a>'
 }
 return card(k,x)
}
const paths={
 cards:'M4 6h13v15H4zM8 3h12v15M7 10h7M7 14h7M7 17h4',
 bestlive:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5.5 12A6.5 6.5 0 0 1 12 5.5M18.5 12a6.5 6.5 0 0 1-6.5 6.5',
 coverwish:'M11 5h4l4 3v4l-7 7-4-1-2-4zM10 7l7 7M7 16l-4 5M19 1v4m-2-2h4',
 memories:'M5 4v16M5 6h14M5 12h10M5 18h13M3 4h4v4H3zM3 10h4v4H3zM3 16h4v4H3z',
 orderquiz:'M4 4h2v5m-2 0h4M4 15q4-3 4 0l-4 5h4M12 6h9M12 17h9M17 10v3',
 recall:'M3 5h9M3 10h7M3 15h5M19 16V4l3 1M19 16a4 3 0 1 1-8 0 4 3 0 0 1 8 0',
 duolive:'M3 5h7v14H3zM14 5h7v14h-7zM6.5 9h.1M17.5 9h.1M5 15a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0M16 15a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0',
 relationship:'M3 21v-2a5 5 0 0 1 10 0v2M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M15 4a4 4 0 0 1 0 7.5M17 14a5 5 0 0 1 4 5v2',
 planner:'M3 5h11M3 10h9M3 15h5M19 17V8l3-1M19 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 quiz:'M5 3h14v5a7 7 0 1 1-14 0zM5 5H2v3q0 4 5 4M19 5h3v3q0 4-5 4M12 15v6m-5 0h10',
 works:'M3 4h5c2 0 4 1 4 3v14c0-2-2-3-4-3H3zM21 4h-5c-2 0-4 1-4 3v14c0-2 2-3 4-3h5zM6 8h3M15 8h3M6 12h3M15 12h3',
 venue:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 mine:'M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M4 21a8 6 0 0 1 16 0',
 guidebook:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16',
 sources:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.5',
 report:'M5 21V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 covers:'M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 articles:'M4 3h13v16a2 2 0 0 0 4 0V7h-4M4 3v16q0 2 2 2h13M8 8h5m-5 4h5m-5 4h3',
 history:'M3 4v6h6M4 10a9 9 0 1 1 1 7m7-10v5l3 2',
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 song:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l11-2',
 album:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 12q0-5 6-7',
 event:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4M7 14h2m4 0h2m-8 3h2',
 live:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
 creator:'M3 21l1-5L17 3q1-1 4 3L8 20zM14 6l4 4M12 21h9',
 prism:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM20 2v5m-2.5-2.5h5',
 program:'M3 7h18v14H3zM7 2l5 5 5-5M10 11l5 3-5 3z',
 radio:'M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8',
 external:'M14 3h7v7m0-7L10 14M10 5H4v15h15v-6',
 links:'M3 5h18v14H3zM10 9l5 3-5 3z',
 member:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a7 7 0 0 1 14 0M17 5q6 3 0 6m1 4q4 1 4 6',
 attendance:'M4 4h16v17H4zM9 2h6v4H9zM8 13l3 3 5-6',
 costume:'M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
 rank:'M3 20V10h5v10zm6 0V4h6v16zm7 0v-7h5v7z',
 video:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4',
 bonus:'M3 8h18v4H3zm2 4v9h14v-9M12 8v13m0-13Q3 7 6 3q3-2 6 5 3-7 6-5 3 4-6 5',

 menu:'M3 5h18M3 12h18M3 19h18',filter:'M3 7h10m4 0h4M3 17h4m4 0h10M13 5h4v4h-4zM7 15h4v4H7z',close:'M5 5l14 14M5 19 19 5',next:'M9 5l7 7-7 7'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
colors.quiz=colors.planner='--a:#4c46b7;--bg:#eeedff'
colors.relationship='--a:#196273;--bg:#e0f3f4'
colors.cards='--a:#205883;--bg:#e6f3fc'
colors.memories=colors.orderquiz='--a:#12645f;--bg:#e0f4f1'
colors.recall='--a:#1c5ca2;--bg:#e6f2ff'
colors.duolive='--a:#713995;--bg:#f3eaff'
colors.bestlive='--a:#095e78;--bg:#e1f4f7'
colors.coverwish='--a:#8b3360;--bg:#fcebf3'
const pageName={...labels,cards:'カード一覧',recall:'全曲チャレンジ',duolive:'自分の対バンライブ',relationship:'キャストの関係性',quiz:'2択・4択クイズ',planner:'理想のセトリ',memories:'自分のライブ年表',orderquiz:'順番クイズ',bestlive:'ベストライブ盤',coverwish:'カバー希望リスト',home:'ホーム',search:'横断検索',creator:'作家',album:'アルバム',video:'Blu-ray・特典',prism:'シャニソン実装',mine:'マイページ',scope:'集計設定',covers:'カバー・合同曲',guidebook:'使い方・集計ルール',sources:'サイト情報・出典',report:'誤り報告'}
const navLink=(k,t=pageName[k])=>'<a style="'+(colors[k]||'')+'" href="#'+k+'">'+icon(k==='scope'?'filter':k)+t+'</a>'
const brand='<a class="brand" href="#home"><img width="38" height="38" alt="" src="wing-192.png"><span>SHINY COLORS<strong>LIVE DATABASE</strong></span></a>'
$('header').innerHTML=brand+'<a href="#mine" class="openMine" aria-label="マイページ">'+icon('mine')+'</a><button id="openMenu" aria-label="全メニュー" aria-haspopup="dialog">'+icon('menu')+'</button>'
const navGroups=[
 ['', 'home search mine'],
 ['音楽','song album creator prism'],
 ['ライブ','event venue member relationship attendance costume cards rank covers'],
 ['遊ぶ','quiz orderquiz recall planner duolive bestlive coverwish memories'],['配信・資料','radio program links video works articles'],
 ['設定・ヘルプ','scope guidebook sources report']
]
const directory=navGroups.map(([title,keys])=>'<div class="navBlock">'+(title?'<h3>'+title+'</h3>':'')+keys.split(' ').map(k=>navLink(k)).join('')+'</div>').join('')
$('aside').innerHTML=brand+'<nav aria-label="サイト内メニュー">'+directory+'</nav>'
$('footer').innerHTML=navLink('home')+navLink('song')+navLink('event')+navLink('search','検索')+'<button id="all">'+icon('menu')+'メニュー</button>'
const dialog=$('dialog')
dialog.classList.add('siteMenu')
dialog.innerHTML='<div class="menuHeading">メニュー<button id="closeMenu" aria-label="閉じる">'+icon('close')+'</button></div><nav>'+directory+'</nav>'
$('#all').onclick=$('#openMenu').onclick=()=>{dialog.showModal();dialog.scrollTop=0}
dialog.onclick=e=>{if(e.target.closest('a,button')||e.target===dialog)dialog.close()}
const queries={articles:'記事・人名・媒体・年で検索',song:'曲名・読み・作家名で検索',album:'アルバム名・収録曲で検索',event:'公演名・会場・曲名で検索',creator:'作家名・曲名で検索',prism:'曲名・ユニット',program:'番組名・出演者で検索',radio:'放送回・出演者で検索'}
function organize(k,controls){
 const box=$('.tools'),q=$('#q'),sort=$('#sort'),clear=$('#clear')
 q.placeholder=k==='event'?'公演名・よみ・略称・会場・出演者・曲名':k==='video'?'公演・商品・特典・日付':k==='links'?'動画名・公演名・シャニラジ回で検索':queries[k]||'キーワードで検索'
 q.setAttribute('aria-label',k==='video'?'公演名、商品名、特典、公演日、発売日で検索':q.placeholder.endsWith('検索')?q.placeholder:q.placeholder+'で検索')
 sort.setAttribute('aria-label','並べ替え')
 box.innerHTML='<div class="bar"><label class="field">'+icon('search')+'</label><button id="toggle" aria-expanded="false" aria-controls="options">'+icon('filter')+'絞り込み</button></div><div id="options" hidden></div><div id="chips"></div>'
 $('.field').append(q)
 $('.bar').append(sort)
 const options=$('#options'),toggle=$('#toggle')
 const advanced=controls.filter(el=>el!==q&&el!==sort)
 for(const el of advanced){
 const label=document.createElement('label')
 label.textContent=({tag:k==='album'?'シリーズ':k==='video'?'発売状況':'分類',year:['song','album','video'].includes(k)?'発売年':k==='links'?'動画公開年':'年',layout:'表示形式',version:'バージョン',role:'作家の担当',mode:'番組の種類',scope:'楽曲の範囲',performance:'披露状況',discType:'商品・企画の種類',withVideo:k==='album'?'音源・試聴・映像':'動画の有無'})[el.id]||el.getAttribute('aria-label')
 if(el.tagName==='SELECT'&&['lantis','discType','game','performance','solo','role','withVideo','clipSource','radioVideo'].includes(el.id))el.options[0].textContent='すべて'
 if(el.id==='tag'&&k==='album')el.options[0].textContent='すべて'
 if(el.id==='withVideo'&&k==='album'){el.options[1].value='動画あり';el.options[1].textContent='再生可能'}
 label.append(el);options.append(label)
 }
 clear.textContent='絞り込み解除'
 const reset=document.createElement('button')
 reset.id='clearWithSort';reset.type='button';reset.textContent='並び順も初期化'
 reset.onclick=()=>{if(personal.sort){delete personal.sort[k];persist()}window.history.replaceState(null,'','#'+k);start()}
 options.append(clear,reset)
 const switchPanel=()=>{options.hidden=!options.hidden;toggle.setAttribute('aria-expanded',String(!options.hidden))}
 toggle.onclick=switchPanel
 const shortcuts={song:['author','作家で探す']}
 if(shortcuts[k]){
 const [id,t]=shortcuts[k],btn=document.createElement('button')
 btn.className='action';btn.textContent=t
 btn.onclick=()=>{
 const el=$('#'+id)
 if(['layout','mode'].includes(id)){el.value=el.value?'':t;el.oninput();return}
 if(options.hidden)switchPanel()
 el.focus()
 }
 $('#status').after(btn)
 }
 return ()=>{
 const chips=$('#chips')
 chips.replaceChildren()
 for(const el of advanced.filter(a=>k!=='rank'&&a.value&&a.closest('#options'))){
 if(k==='links'&&el.id==='groupBy'&&el.value==='動画の種類')continue
 if(k==='radio'&&el.id==='tag')continue
 const chip=document.createElement('button')
 chip.textContent=(el.selectedOptions?.[0]?.textContent||el.value)+' ×'
 chip.onclick=()=>{el.value='';el.oninput()}
 chips.append(chip)
 }
 if(chips.childElementCount){const reset=document.createElement('button');reset.textContent='すべて解除';reset.onclick=()=>clear.click();chips.append(reset)}
 }
}
const searchForm=q=>'<form class="tools global" action="#search" role="search"><label class="field">'+icon('search')+'<input aria-label="横断検索" type="search" role="combobox" aria-autocomplete="list" aria-controls="lookupList" aria-expanded="false" autocomplete="off" enterkeyhint="search" value="'+esc(q)+'" placeholder="楽曲・公演・会場・キャスト・カード"></label><button>検索</button><div id="lookupList" role="listbox" aria-label="検索候補" hidden></div></form>'
let lookupIndex
function quickMatches(raw){
 const q=kanaKey(raw)
 if(!q)return []
 indexHistories()
 const terms=compileQuery(raw)
 const keys=unique([q,...(terms.length===1&&terms[0].length===1?terms[0][0]:[])])
 // Only suggest direct matches. Submitting the form also searches related records.
 lookupIndex??=['member','song','venue','event','album','creator','costume','radio'].flatMap(k=>{
  const data=browseRows(k)
  return data.map(x=>{
   const name=k==='event'?shortDisc(x.name):x.name
   const castName=k==='member'?db.people.find(r=>r[0]===x.name)?.[1]:''
   const fields=k==='member'?[castName,...x.personKeys]:
    k==='song'?[...(x.searchHints||[]),...(byTitle.get(x.name)?.aliases||[]),...(stageAliases.get(x.name)||[])]:
    k==='album'?[...x.disc.aliases,...(x.disc.readings||[])]:
    k==='venue'?x.aliases:
    k==='event'?[x.day,x.day.replaceAll('/','-'),...x.topics,...(x.topics.includes('オーケストラ')&&x.kinds.includes('合同')?['合同オーケストラ','合同オケマス']:[])]:
    k==='radio'&&x.special?[x.title,x.unit,x.id.startsWith('P')?'PW0'+x.id.slice(1):'']:k==='radio'?[x.id,'#'+x.id,'第'+x.id+'回','シャニラジ'+x.id,'シャニラジ#'+x.id]:[]
   const label=castName?name+'　'+castName.replaceAll(';','・'):x.former?name+'（旧・'+x.former+'）':name
   return {k,label,href:href(k,x),keys:unique([name,...fields]).map(kanaKey)}
  })
 })
 const hits=[]
 for(const name of unique([...db.people.map(r=>r[2]),...Object.keys(db.teamColors)])){
  const key=kanaKey(name)
  if(keys.some(t=>key.startsWith(t)))hits.push({item:{k:'unit',label:name,href:'#search?q='+encodeURIComponent(name)},score:keys.includes(key)?0:1})
 }
 for(const item of lookupIndex){
  const score=keys.some(t=>item.keys.includes(t))?0:
   item.keys.some(s=>keys.some(t=>s.startsWith(t)))?1:
   q.length>1&&terms.some(parts=>parts.every(words=>item.keys.some(s=>words.some(t=>s.includes(t)))))?2:3
  if(score<3)hits.push({item,score})
 }
 // When an abbreviation matches a whole series, reserve a suggestion for
 // each equally good category before filling the remaining slots.
 const seen=new Set()
 for(const hit of hits){
  const key=hit.score+'-'+hit.item.k
  hit.repeat=seen.has(key)?1:0
  seen.add(key)
 }
 return hits.sort((a,b)=>a.score-b.score||a.repeat-b.repeat).slice(0,5).map(r=>r.item)
}
function bindSearch(){
 const form=$('form.global'),input=form.querySelector('input'),box=$('#lookupList')
 let selected=-1
 function close(){
  box.hidden=true;selected=-1;input.removeAttribute('aria-activedescendant');input.setAttribute('aria-expanded','false')
 }
 function show(){
  close()
  const rows=quickMatches(input.value.trim())
  if(!rows.length)return
  box.innerHTML=rows.map(({k,label,href},i)=>'<a href="'+esc(href)+'" role="option" tabindex="-1" id="lookup-'+i+'" aria-selected="false" style="'+(colors[k]||'')+'"><small>'+esc(k==='unit'?'ユニット':k==='venue'?'会場':pageName[k])+'</small><span>'+esc(label)+'</span>'+icon('next')+'</a>').join('')
  box.hidden=false;input.setAttribute('aria-expanded','true')
 }
 input.oninput=e=>{if(!e.isComposing)show()}
 input.addEventListener('compositionend',show)
 input.onclick=()=>{if(box.hidden)show()}
 input.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'&&!box.hidden){e.preventDefault();close();return}
  if(e.key==='Enter'&&selected!==-1){e.preventDefault();box.children[selected].click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  if(box.hidden)show()
  if(box.hidden)return
  e.preventDefault()
  const n=box.children.length
  if(selected>=0)box.children[selected].setAttribute('aria-selected','false')
  selected=e.key==='ArrowDown'?(selected+1)%n:selected<=0?n-1:selected-1
  const option=box.children[selected]
  option.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',option.id)
  option.scrollIntoView({block:'nearest'})
 }
 box.onmousedown=e=>e.preventDefault()
 box.onclick=close
 form.onfocusout=e=>{if(!form.contains(e.relatedTarget))close()}
 form.onsubmit=e=>{e.preventDefault();close();location.hash='search?q='+encodeURIComponent(input.value.trim())}
}
const newestSet=list.event.filter(x=>x.songCount).sort((a,b)=>b.day.localeCompare(a.day))[0]
const lastRadio=list.radio.reduce((a,b)=>Number(a.id)>Number(b.id)?a:b)
function recentUpdates(){
 const fullTitle=shortDisc(newestSet.name)
 const shortTitle=fullTitle.replace(/^.*?["“「]\s*([^"”」]+?)\s*["”」]\s*(DAY\s*\d+)?$/i,'$1 $2').trim()
 const links=[
  ['event','最新セトリ',newestSet.day.slice(5),fullTitle,href('event',newestSet)+'?view=setlist'],
  ['radio','シャニラジ','第'+lastRadio.id+'回',lastRadio.title,href('radio',lastRadio)]
 ]
 return '<div class="fresh">'+links.map(([k,label,date,title,dest])=>'<a href="'+dest+'" style="'+colors[k]+'" aria-label="'+esc([label,date,title].join(' '))+'">'+icon(k)+'<b>'+label+'</b><small>'+esc(date)+'</small><span>'+esc(title)+'</span>'+(k==='event'&&shortTitle!==title?'<span class="compactName">'+esc(shortTitle)+'</span>':'')+icon('next')+'</a>').join('')+'</div>'
}
// Store only page keys in the current tab, never the user's search terms.
function recentPages(k){
 if(personal.private)return []
 try{
 const arr=JSON.parse(sessionStorage.getItem('preview-recent')||'[]').filter(s=>Object.hasOwn(labels,s))
 if(k)sessionStorage.setItem('preview-recent',JSON.stringify([k,...arr.filter(v=>v!==k)].slice(0,4)))
 return arr
 }catch{return []}
}
function home(){
 // These three lists have a one-to-one source and need no history index here.
 const totals={song:registeredSongCount,member:db.people.length,costume:db.clothes.length,links:db.links.length}
 const count=k=>(totals[k]??list[k].length).toLocaleString()
 const sections=[['楽曲とライブ','creator prism venue costume'],['配信・番組と資料','program links video works articles']]
 main.innerHTML='<div class="homeTop"><div class="homeSearch"><h1>SHINY COLORS <span>LIVE DATABASE</span></h1>'+searchForm('')+'</div>'+recentUpdates()+'</div>'+
 '<div class="homeCards">'+primaryPages.map(([k,d,unit,ink,bg])=>'<a href="#'+k+'" style="--tone:'+ink+';--wash:'+bg+'"><i>'+icon(k)+'</i><b>'+labels[k]+'</b><small>'+count(k)+unit+'</small><em>'+d+'</em>'+icon('next')+'</a>').join('')+'</div>'+
 '<div class="routes">'+[['attendance','参加履歴'],['covers','カバー・合同曲'],['rank','ランキング'],['radio','シャニラジ']].map(([k,t])=>navLink(k,t)).join('')+'</div>'+
 discoverHome()+'<div class="homeSections">'+sections.map(([t,keys])=>'<section><h2>'+t+'</h2><div class="tiles">'+keys.split(' ').map(k=>'<a class="tile" href="#'+k+'" style="'+colors[k]+'"><i>'+icon(k)+'</i><div><b>'+labels[k]+'</b><small>'+hint[k]+'</small></div><em>'+count(k)+({prism:'枠',creator:'人',venue:'会場'}[k]||'件')+'</em>'+icon('next')+'</a>').join('')+'</div></section>').join('')+'</div>'+
 '<h2 class="programTitle">生配信の予定・記録<a href="#program">すべて見る '+icon('next')+'</a></h2><div class="airList">'+list.program.filter(x=>x.stream).slice(0,3).map(x=>broadcast('program',x)).join('')+'</div><p class="muted">更新日　'+esc(db.asOf.slice(0,10))+'</p>'
 mountOfficialListings(main)
 if(matchMedia('(max-width:365px)').matches)$('.homeTop input').placeholder='楽曲・公演などを検索'
 const pages=recentPages()
 const items=personal.private?'':userLinks('recent',4)
 if(items||pages.length){
  const pageLinks=pages.map(k=>'<a href="#'+k+'">'+labels[k]+'</a>').join('')
  $('.homeSections').insertAdjacentHTML('afterend','<section class="lastItems"><h2>最近見た項目</h2>'+
    (items?'<div class="recentItems">'+items+'</div><a href="#mine">履歴をすべて見る →</a>':'')+
    (pages.length?'<div class="recent">このタブで見た一覧'+pageLinks+'<button>一覧の履歴を消す</button></div>':'')+'</section>')
  if(pages.length)$('.recent button').onclick=()=>{
   try{sessionStorage.removeItem('preview-recent')}catch{}
   $(items?'.recent':'.lastItems').remove()
  }
 }
 bindSearch()
}
const unitPalette={'イルミネーションスターズ':'#FFF68D','アンティーカ':'#853998','放課後クライマックスガールズ':'#FA8333','アルストロメリア':'#FF699E','ストレイライト':'#AF011C','ノクチル':'#384D98','シーズ':'#008E74','コメティック':'#333333','I’m a Cutie Finder':'#FFD4F5','Fumage':'#2A5D79','Sonic Heart (and Signal)':'#0068B7','Σ Desire':'#282928','ザ・ふたりトラベラー':'#FBC600','彼岸流':'#5AB5B2','No 1 feel alone':'#AFCBEB','シャイニーカラーズ':'#52BBED','Team.Stella':'#E7C65A','Team.Luna':'#7E8CCB','Team.Sol':'#EE8268'}
Object.assign(unitPalette,db.teamColors)
function unitStyle(singers){
 const shades=unique(singers.map(s=>db.idolColors[s]||db.idolColors[castPeople.get(s)?.[0]]||unitPalette[s]))
 const base=shades.length===1?shades[0]:'#95A3C2'
 return '--unit:'+base+';--stripe:'+(shades.length>1?'linear-gradient(90deg,'+shades.join(',')+')':base)
}
let blocks=true,viewPage='song'
function changeView(useBlocks){
 blocks=useBlocks
 try{localStorage.setItem('preview-'+viewPage+'-view',blocks?'blocks':'rows')}catch{}
 $('#results').classList.toggle('blocks',blocks)
 for(const b of document.querySelectorAll('.viewChoice button'))b.setAttribute('aria-pressed',String((b.id==='blocks')===blocks))
}
function itemCard(k,x,grouped=false){
 const album=k==='album',a=x.disc
 const tags=album?x.tag:x.kind
 const theme=album?unitStyle(parts((a.artist||'').replaceAll(' ／ ','、'))):unitStyleForKind(x.tag,x.name)
 if(album){
 const seriesKey=t=>t.normalize('NFKC').replace(/^THE IDOLM@STER\s+/i,'').replace(/["“”\s]/g,'').toLowerCase()
 const discParts=x.name.match(/^(.+?)\s+(\d{2}(?:\s.*)?)$/)
 const title=discParts&&[x.tag,seriesHeading(a),a.series].some(s=>s&&seriesKey(s)===seriesKey(discParts[1]))?discParts[2]:x.name.startsWith(x.tag+' ')?x.name.slice(x.tag.length+1):x.name
 const number=title.match(/^(\d\d)(?:\s+|$)/)
 const song=number?title.slice(number[0].length):title
 const badge=number?'<b>'+number[1]+'</b>':''
 const label=grouped?'':esc(x.tag)
 const primary=song||(grouped&&a.artist?a.artist:a.shortTitle)
 const foot=a.project?'<span>'+a.songCount+'曲</span>':'<time>'+esc(x.day)+'</time>'
 return '<a class="sleeve" style="'+theme+'" href="'+href(k,x)+'" aria-label="'+esc(a.shortTitle)+'">'+(label||badge?'<small>'+label+badge+'</small>':'')+'<strong>'+esc(primary)+'</strong>'+(a.artist&&a.artist!==primary?'<span>'+esc(a.artist)+'</span>':'')+foot+'</a>'
 }
 const count=album?(a.officialIndex?a.trackCount+'曲 ・ 公式INDEX':x.rows.length?'登録 '+x.rows.length+'件':'収録内容未登録'):eventState(x.day,x.rows)
 const description=album?a.artist:x.venue
 const more=album&&x.hasPreview?' ・ ▶ 音源・映像':''
 const item='<a class="card itemCard" style="'+theme+'" href="'+href(k,x)+'"><small><time>'+esc(x.day||'日付未登録')+'</time><i class="pill">'+esc(tags)+'</i></small><b>'+esc(x.name.replace(/^THE IDOLM@STER SHINY COLORS /,''))+'</b><span>'+esc(description)+'</span><div class="itemFoot">'+count+more+icon('next')+'</div></a>'
 return album?item:'<div class="eventTile">'+item+showTagLinks(x,true)+'</div>'
}
function isTalk(title){return title==='トークのみ'}
function isExercise(row){
 return row?.[2]==='283体操'&&row[0].includes('283スポーツフェスティバル')
}
function eventState(day,rows){
 const n=rows.filter(r=>!isTalk(r[2])).length
 if(day>jpDay())return '未開催'
 if(rows.length&&!n)return 'トークのみ'
 if(day===jpDay()&&!n)return '本日開催'
 return n?'セトリ '+n+'曲':day?'開催済み':'日程未定'
}

// Only venue names group events. Keep each show's original hall and date for display.
const venueByLabel=new Map()
const venueKeywords=[
 ['さいたまスーパーアリーナ','SSA たまあり さいたま'],
 ['横浜アリーナ','横アリ よこあり よこはまありーな'],['Kアリーナ','けーありーな Kアリ けーあり'],
 ['ぴあアリーナ','ぴああり ぴあありーなえむえむ'],['パシフィコ横浜','ぱしふぃこよこはま'],
 ['横浜','よこはま'],['東京','とうきょう'],['大阪','おおさか'],['大阪城ホール','城ホ おおさかじょうほーる じょうほ'],
 ['福岡','ふくおか'],['幕張','まくはり'],['幕張メッセ','まくはりめっせ'],['幕張イベントホール','まくはりいべんとほーる 幕張イベホ'],
 ['武蔵野の森','むさしのもり むさぷら 武蔵野の森'],['代々木','よよぎ'],['日本武道館','ぶどうかん'],
 ['東京ガーデンシアター','がーでんしあたー 有明'],['東京ドーム','とうきょうどーむ'],
 ['日本ガイシ','がいし 名古屋 なごや'],['Aichi Sky Expo','あいちすかいえきすぽ 愛知'],
 ['舞浜','まいはま'],['立川','たちかわ'],['仙台','せんだい'],['盛運輸','青森 あおもり'],
 ['京王アリーナ','けいおうありーな'],['渋谷','しぶや'],['品川','しながわ'],['池袋','いけぶくろ']
]
function venueShowMatch(show,q){
 const text=[show.name,show.day,show.venueSearch,show.venue,show.eventKeys].join('|')
 return matchWords({text,eventKeys:show.eventKeys},q,'event')
}
function buildVenues(){
 for(const show of list.event){
  const label=db.venues[show.venue]||show.venue
  if(!label||/^(オンライン|テレビ放送|会場未定|未定|未登録)/.test(label))continue
  if(!venueByLabel.has(label)){
   const name=label.replace(/（旧・.+）$/,'')
   const aliases=unique([label,...Object.keys(db.venues).filter(n=>db.venues[n]===label)])
   aliases.push(...venueKeywords.filter(([part])=>aliases.some(n=>n.includes(part))).map(([,words])=>words))
   const place={name,former:label.slice(name.length).replace(/^（旧・(.+)）$/,'$1'),aliases,rows:[],text:aliases.join(' | ')}
   venueByLabel.set(label,place)
   list.venue.push(place)
  }
  const place=venueByLabel.get(label)
  place.rows.push(show)
  // A former name describes the same venue. Different hall numbers must
  // remain distinct even when the venue summary pools the same building.
  show.venueSearch=[show.venue,place.name,place.former,...place.aliases].filter(Boolean).join(' | ')
  show.text+='|'+norm(show.venueSearch)
 }
}
function venueInfo(show){
 const place=venueByLabel.get(db.venues[show.venue]||show.venue)
 return place?'<a class="atVenue" href="'+href('venue',place)+'">'+icon('venue')+'<span>'+esc(show.venue)+'</span>'+icon('next')+'</a>':esc(show.venue)
}
function venueStats(place,today){
 const past=[],next=[],undated=[],songs=new Map()
 let total=0
 for(const show of place.rows){
  if(!show.day){undated.push(show);continue}
  if(show.day>today){next.push(show);continue}
  past.push(show)
  // Shared scope and song version rules apply to songs, not the performance calendar.
  for(const [,,name] of covers.rows(show.name)){
   if(name==='トークのみ')continue
   if(!songs.has(name))songs.set(name,{name,count:0,shows:new Set(),last:show.day})
   const track=songs.get(name)
   track.count++
   track.shows.add(show)
   total++
  }
 }
 next.sort((a,b)=>a.day.localeCompare(b.day))
 return {place,past,next,undated,songs,total,last:past[0]?.day||'',first:next[0]?.day||''}
}
function venueName(place){
 return esc(place.name)+(place.former?'<small>旧称　'+esc(place.former)+'</small>':'')
}
function venueHit(place){
 const {past,next,songs}=venueStats(place,jpDay())
 return '<a class="venueHit" href="'+href('venue',place)+'"><div><b>'+venueName(place)+'</b><span>開催済み '+past.length+'公演'+(next.length?' ・ 予定 '+next.length+'公演':'')+' ・ 披露 '+songs.size+'曲</span></div>'+icon('next')+'</a>'
}
function venueScope(){
 return '<a class="venueScope" href="#scope">披露楽曲の集計設定　'+esc(covers.scopeLabel()||'標準')+' ›</a>'
}
function venueTools(placeholder,options,extra=''){
 return '<div class="tools venueTools"><label class="field">'+icon('search')+'<input type="search" id="venueQuery" placeholder="'+placeholder+'" aria-label="'+placeholder+'"></label>'+
  '<select id="venueOrder" aria-label="並べ替え">'+options.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select>'+extra+'</div>'
}
function bindVenueTools(params,draw){
 const input=$('#venueQuery'),order=$('#venueOrder'),upcoming=$('#venueUpcoming')
 input.value=params.get('q')||''
 if([...order.options].some(o=>o.value===params.get('sort')))order.value=params.get('sort')
 if(upcoming)upcoming.checked=params.get('upcoming')==='1'
 function update(){
  const q=input.value.trim(),sort=order.value
  for(const [k,v] of [['q',q],['sort',sort],['upcoming',upcoming?.checked?'1':'']]){
   if(v)params.set(k,v);else params.delete(k)
  }
  rememberQuery(params)
  draw(q,sort,upcoming?.checked)
 }
 input.oninput=order.onchange=update
 if(upcoming)upcoming.onchange=update
 update()
}
function venueIndex(params){
 const today=jpDay(),all=list.venue.map(v=>venueStats(v,today))
 main.innerHTML='<h1><i class="pageIcon">'+icon('venue')+'</i>会場一覧</h1>'+
  '<div class="venueSummary" role="status"></div>'+
  venueTools('会場名・旧称・公演名・略称で検索',[['','開催回数順'],['recent','最終開催が新しい順'],['next','次の開催が近い順'],['songs','披露曲数順'],['name','会場名順']],
   '<label class="venueCheck"><input id="venueUpcoming" type="checkbox">開催予定あり</label>')+
  '<div id="status">'+venueScope()+'</div><div id="results"></div>'+
  '<p class="venueNote">オンライン・テレビ放送・会場未登録の公演は除いています。昼夜やDAY別はそれぞれ1公演です。</p>'
 const recent=(a,b)=>b.last.localeCompare(a.last)
 const byName=(a,b)=>a.place.name.localeCompare(b.place.name,'ja',{numeric:true})
 const orders=new Map([['recent',recent],['name',byName],['songs',(a,b)=>b.songs.size-a.songs.size],
  ['next',(a,b)=>(a.first||'9999').localeCompare(b.first||'9999')]])
 bindVenueTools(params,(q,sort,scheduled)=>{
  const compare=orders.get(sort)||((a,b)=>b.past.length-a.past.length)
  const rows=all.filter(v=>(!scheduled||v.next.length)&&(matches(v.place,q)||v.place.rows.some(show=>venueShowMatch(show,q)))).sort((a,b)=>compare(a,b)||recent(a,b)||byName(a,b))
  const shows=rows.reduce((n,v)=>n+v.past.length,0),upcoming=rows.reduce((n,v)=>n+v.next.length,0)
  $('.venueSummary').innerHTML='<b>'+rows.length+'会場</b>開催済み '+shows+'公演<span>開催予定 '+upcoming+'公演</span>'
  if(!rows.length){
   $('#results').innerHTML='<div class="venueEmpty">該当する会場がありません。<a href="#venue">条件を解除</a></div>'
   return
  }
  $('#results').innerHTML='<div class="venueList"><div class="venueLine venueLabels"><span>会場名</span><span>開催済み</span><span>披露楽曲</span><span class="venueDate">最終開催</span></div>'+
   rows.map(({place,first,last,next,past,songs})=>'<a class="venueLine" href="'+href('venue',place)+'"><div><b>'+venueName(place)+'</b>'+
    (next.length?'<span class="venueNext">次回 '+first+(next.length>1?'　ほか'+(next.length-1)+'公演':'')+'</span>':'')+
    '</div><strong>'+past.length+'公演</strong><span>'+songs.size+'曲</span><time class="venueDate">'+(last||'—')+'</time>'+icon('next')+'</a>').join('')+'</div>'
 })
}
function venueShows(rows){
 return '<div class="venueList">'+rows.map(e=>{
  const title=shortDisc(e.name)
  return '<a class="venueShow" href="'+href('event',e)+'" style="'+unitStyleForKind(e.kind,e.name)+'">'+
   '<div><time>'+esc(e.day||'日程未定')+'</time><span>'+esc(e.kind)+'</span></div><div><b>'+esc(title)+'</b>'+
   (e.venue===db.venues[e.venue]?'':'<small>'+esc(e.venue)+'</small>')+'</div>'+icon('next')+'</a>'
 }).join('')+'</div>'
}
function venueTracks(stats,params){
 const tracks=[...stats.songs.values()]
 const byName=(a,b)=>a.name.localeCompare(b.name,'ja')
 $('#venueBody').innerHTML=venueTools('この会場の曲名を検索',[['','披露回数順'],['recent','最終披露が新しい順'],['name','曲名順']])+
  '<div class="venueTrackInfo"><span id="venueFound" role="status"></span>'+venueScope()+'</div><div id="venueTracks"></div>'
 bindVenueTools(params,(q,sort)=>{
  const rows=tracks.filter(t=>matches({text:t.name},q)).sort((a,b)=>{
   if(sort==='name')return byName(a,b)
   return (sort==='recent'?0:b.count-a.count)||b.last.localeCompare(a.last)||byName(a,b)
  })
  $('#venueFound').textContent=rows.length+' / '+tracks.length+'曲'
  if(!rows.length){
   $('#venueTracks').innerHTML='<div class="venueEmpty">'+(q?'一致する曲がありません。':!stats.past.length?'開催済みの公演はありません。':'現在の集計対象に披露楽曲はありません。')+'</div>'
   return
  }
  $('#venueTracks').innerHTML='<div class="venueList"><div class="venueTrack venueLabels"><span>楽曲名</span><span>披露回数</span><span>披露公演</span></div>'+
   rows.map(t=>{
    const path=href('venue',stats.place)+'?'+new URLSearchParams({song:t.name})
    return '<div class="venueTrack"><a href="'+url('song',t.name)+'">'+esc(t.name)+'<small>最終 '+t.last+'</small></a><strong>'+t.count+'回</strong>'+
     '<a href="'+esc(path)+'" aria-label="'+esc(t.name)+'を披露した'+t.shows.size+'公演を見る">'+t.shows.size+'公演'+icon('next')+'</a></div>'
   }).join('')+'</div>'
 })
}
function venueDetail(place,params){
 const stats=venueStats(place,jpDay())
 const {past,next,undated,songs,total}=stats
 const metrics=[['開催済み',past.length,'公演'],['開催予定',next.length,'公演'],['披露楽曲',songs.size,'曲'],['延べ披露',total,'回']]
 main.innerHTML='<a href="#venue">← 会場一覧</a><section class="venueHead"><h1>'+venueName(place)+'</h1><dl>'+
  metrics.map(([key,n,unit])=>'<div><dt>'+key+'</dt><dd>'+n+'<small>'+unit+'</small></dd></div>').join('')+'</dl></section>'+
  '<div class="venueSwitch" role="group" aria-label="会場の表示"><button>公演履歴</button><button>披露楽曲</button></div><div id="venueBody"></div>'
 const [historyTab,songsTab]=main.querySelectorAll('.venueSwitch button')
 function display(bySong){
  historyTab.setAttribute('aria-pressed',String(!bySong))
  songsTab.setAttribute('aria-pressed',String(bySong))
  if(bySong){venueTracks(stats,params);return}
  const selected=params.get('song')
  const section=(title,rows)=>rows.length?'<h2>'+title+'<small>'+rows.length+'公演</small></h2>'+venueShows(rows):''
  if(selected){
   const shows=Array.from(songs.get(selected)?.shows||[])
   $('#venueBody').innerHTML='<div class="venueSelection"><b>'+esc(selected)+'</b><button>絞り込み解除</button></div>'+
    (section('この曲の披露公演',shows)||'<p>現在の集計対象にこの曲の披露公演はありません。</p>')+venueScope()
   $('.venueSelection button').onclick=historyTab.onclick
   return
  }
  $('#venueBody').innerHTML=(covers.scopeLabel()?venueScope():'')+section('開催予定',next)+section('開催済み',past)+section('日程未定',undated)
 }
 historyTab.onclick=()=>{params=new URLSearchParams();rememberQuery(params);display(false)}
 songsTab.onclick=()=>{
  if(params.get('view')==='songs')return
  params=new URLSearchParams({view:'songs'});rememberQuery(params);display(true)
 }
 display(params.get('view')==='songs')
}
function is283Performance(name){return /283\s*Production\s+(LIVE|MUSICAL|XXXX)\s+Performance/i.test(name)}
function unitStyleForKind(kind,name=''){
 if(is283Performance(name))return '--unit:#159a91;--stripe:#159a91'
 if(/SideM/i.test(name)&&/SHINY COLORS/i.test(name))return '--unit:#58bceb;--stripe:linear-gradient(90deg,#0fbe94 50%,#58bceb 50%)'

 const color=({'発売記念イベント':'#f29a47','キャストライブ':'#58bceb','外部':'#75859b','XR':'#8c90c3','合同':'#ed6d9e','単独':'#58bceb'})[kind.split('|')[0]]||'#7888ad'
 return '--unit:'+color+';--stripe:'+color
}
function setlistEntry(){
 return main.dataset.page==='event'&&new URLSearchParams(location.hash.split('?')[1]).get('view')==='setlist'
}
function eventContents(x){
 const related=linkedShows.get(x.name)||[]
 const refs=db.eventRefs[x.name]||[]
 let resources=concertVideos(x.name)
 if(refs.length)resources+='<section class="panel eventRefs"><h2>公式情報・公演レポート</h2>'+refs.map(([kind,title,url])=>'<div><strong>'+esc(kind)+'</strong>'+outside(url,title||kind)+'</div>').join('')+'</section>'
 if(x.products?.length)resources+='<section class="panel"><h2>収録Blu-ray</h2>'+x.products.map(({type,disc,note})=>row(type,'<a href="'+href('video',disc)+'">'+esc(shortDisc(disc.name))+'</a>'+(note?'<p>'+esc(note)+'</p>':''))).join('')+'</section>'
 if(x.announcements?.length)resources+='<section class="panel"><h2>Blu-ray 発売決定</h2>'+x.announcements.map(d=>'<a href="'+href('video',d)+'">'+esc(shortDisc(d.name))+' ›</a>').join(' ／ ')+'<p>この日程が収録されるかは未確認です。</p></section>'
 resources+=xPosts('event',x.name)
 const extras=resources?'<section id="eventMedia" aria-label="映像・記事" tabindex="-1">'+resources+'</section>':''
 const roster=related.length?'<div class="quick eventRoster">'+related.map(r=>{
  const label=idolNames.has(r.person)?'アイドル名簿':'出演名簿'
  const slot=related.length>1&&r.slot?' '+esc(r.slot):''
  return '<a href="'+toShow(r)+'">'+label+slot+' →</a>'
 }).join('')+'</div>':''
 const coversHere=covers.event(x.name)
 if(!x.rows.length)return roster+coversHere+extras
 if(!x.songCount)return '<section class="panel"><h2>トークのみ</h2>'+roster+x.rows.map(r=>row('出演者',setCast(r))+row('衣装',parts(r[4]).map(n=>link('costume',n)).join(' ／ '))).join('')+'</section>'+coversHere+extras
 const modes=[['simple','セトリ'],['people','曲別出演者']]
 if(x.rows.some(row=>parts(row[4]).length))modes.push(['dress','衣装'])
 const nav='<div id="setmode" role="group" aria-label="公演の表示">'+modes.map(([mode,title])=>'<button data-mode="'+mode+'" aria-pressed="'+(mode==='simple')+'">'+title+'</button>').join('')+(resources?'<button id="jumpMedia" aria-controls="eventMedia">映像・記事</button>':'')+'</div>'
 const caption=setlistEntry()?'<div class="setCaption"><time>'+esc(x.day)+'</time><strong>'+esc(x.name.replace(/^THE IDOLM@STER SHINY COLORS /,''))+'</strong></div>':''
 const numbered=!!stageNumber(x.rows[0])
 const note=numbered?'<p class="stageNumberNote">公演全体の曲番号で表示しています。掲載していない曲の番号は飛びます。</p>':''
 return nav+'<div id="eventSongs">'+caption+'<div class="setTitle"><h2><span>セットリスト ・ </span>'+(numbered?'掲載':'全')+x.songCount+'曲</h2>'+roster+'</div>'+note+setlist(x)+'</div>'+coversHere+extras
}
function stageRoleLine(r){
 const roles=db.stageRoles?.[liveRowIds.get(r)]
 if(!roles)return ''
 return '<span class="stageParts">'+roles.map(([role,n])=>{
  const actor=castPeople.get(n)
  const person=url('member',actor?.[0]||n)+'?credit='+encodeURIComponent(actor?n:'idol')
  return '<span><b>'+esc(role)+'</b><a href="'+person+'">'+esc(n)+'</a></span>'
 }).join('')+'</span>'
}
function singerProfile(name){
 const person=name.replace(/（先導）$/,'')
 const idol=castPeople.get(person)?.[0]
 if(!idol&&!idolNames.has(person))return ''
 return url('member',idol||person)+'?'+esc(new URLSearchParams({credit:idol?person:'idol',view:'tracks'}))
}
function singerName(name){
 const target=singerProfile(name)
 return target?'<a class="singerName" href="'+target+'">'+esc(name)+'</a>':esc(name.replaceAll('その他','ほか（氏名未確認）'))
}
function setCast(r){
 const i=liveRowIds.get(r),names=parts(r[3])
 if(db.jointNames[i]||!names.length)return jointLine(i,'歌唱者未登録')
 return names.map(n=>'<span class="setCastName">'+singerName(n)+'</span>').join(' ')
}
function setCredit(row){
 const [,,,names,,raw]=row
 const units=parts(raw).flatMap(n=>n==='芹沢あさひその他'?['芹沢あさひ','その他']:[n])
 const participants=rankNames(names).filter(n=>n!=='その他')
 const solo=raw==='ソロ',mix=raw==='混合',all=raw==='全員'||raw==='全員歌唱'
 const people=(solo||mix)&&participants.length>0
 const colors=people?participants:all?['シャイニーカラーズ']:units
 const credit=db.jointNames[liveRowIds.get(row)]?.[0]||''
 const namesKnown=people&&(!names.includes('その他')||!credit||credit.length>39)
 let label=people&&!namesKnown?credit:(people?participants:units.filter(v=>v!=='その他')).join('・')
 if((people?namesKnown:true)&&(units.includes('その他')||names.includes('その他'))&&!all)label+=' ほか'
 return {label:label||raw,style:unitStyle(colors),person:people,joint:credit}
}
function setlist(x){
 return '<div id="setrows" class="panel simple'+(stageNumber(x.rows[0])?' numbered':'')+'">'+x.rows.map(r=>{
  const credit=setCredit(r)
  const sub='<small'+(credit.person?' class="setPersonal"':'')+'>'+esc(credit.label)+'</small>'
  const clothes=parts(r[4]).map(n=>list.costume.some(t=>t.name===n)?'<a href="'+url('costume',n)+'">'+esc(wornName(r,n))+'</a>':esc(wornName(r,n))).join(' ／ ')
  return '<div class="setrow" style="'+credit.style+'"><i>'+esc(setNumber(r))+'</i><div>'+showTrack(r[2],r)+covers.billingBadge(r)+sub+'<p class="people">'+(noVocal(r[2])?'出演：':'')+setCast(r)+stageRoleLine(r)+'</p><p class="dress">'+(clothes||'衣装未登録')+'</p></div></div>'
 }).join('')+'</div>'
}
main.addEventListener('click',e=>{
 const control=e.target.closest('#setmode button')
 if(!control)return
 if(control.id==='jumpMedia'){
  const media=$('#eventMedia')
  media.focus({preventScroll:true})
  media.scrollIntoView({block:'start'})
  return
 }
 const mode=control.dataset.mode
 remember({mode})
 const rows=$('#setrows')
 rows.classList.remove('simple','people','dress')
 rows.classList.add(mode)
 for(const b of main.querySelectorAll('#setmode [data-mode]'))b.setAttribute('aria-pressed',String(b===control))
 const block=$('#eventSongs')
 if(block.getBoundingClientRect().top<$('#setmode').offsetHeight||$('#setrows').getBoundingClientRect().top>innerHeight-200)block.scrollIntoView({block:'start'})
})
const rosters=new Map(),performers=new Map()
for(const [i,[name,slot,venue,person,status]] of attendanceEntries){
 const key=JSON.stringify([name,slot,venue])
 const r={name,slot,venue,person,status,key,i}
 bucket(rosters,key,r);bucket(performers,person,r)
}
const toCast=c=>c.includes(';')?'#attendance?q='+encodeURIComponent(personInfo(parts(c)[0])?.[0]||''):'#attendance?cast='+encodeURIComponent(c)
const toShow=r=>'#attendance?show='+encodeURIComponent(r.key)
const linkedShows=new Map()
const attendanceIndex=new Map()
const participating=['参加','一部楽曲参加','サプライズ披露','トークのみ参加','出演予定']
const statusOrder=[...participating,'欠席','急遽不参加','ユニット出演予定なし','対象外']
participating.push('ダンス出演')
const statuses=unique([...statusOrder,...db.attendance.map(r=>r[4])])
const badge=s=>'<span class="state s'+statuses.indexOf(s)+'">'+esc(s)+'</span>'
const personInfo=c=>castPeople.get(c)
const personLabel=c=>personInfo(c)?.[0]|| (idolNames.has(c)?db.people.find(p=>p[0]===c)[2]:'')
const rosterLabel=r=>idolNames.has(r.person)?'アイドル':'キャスト'
const showName=r=>esc(r.name.replace(/^THE IDOLM@STER SHINY COLORS\s*/i,''))+(r.slot&&!r.name.includes(r.slot)?'　'+esc(r.slot):'')
function eventTeam(r){
 if(r.status.includes('ユニット出演予定なし')||r.status==='対象外')return ''
 const info=personInfo(r.person)||db.people.find(p=>p[0]===r.person)
 if(!info)return ''
 const [idol,,unit]=info,teams=db.teamMembers[idol]||[],name=r.name
 if(/Master ShowPiece/i.test(name)&&teams[2])return teams[2]
 if(/refrac7ions|still blue/i.test(name)||(/Song for Prism/i.test(name)&&name.includes('発売記念')&&/カウントダウンラブ|kawaii♡めたもる交響曲|karma\s*\/\s*naraku|super duper dreamer|散花-sanka-|ボーダーレス・ノンストレス|ring ring ringの魔法|tokyo自由系\*ガール/i.test(name)))return teams[0]||unit
 if(/COLORFUL FE@THERS.*発売記念|シャニマス大感謝祭|283スポーツフェスティバル/i.test(name))return teams[1]||unit
 if(idol==='斑鳩ルカ'&&!isFiveHalf(name)&&attDay(r)&&attDay(r)<'2023/10/21')return 'ソロ'
 return unit
}
function attDay(r){return events.get(archive.links.get(r.key))?.day||''}
function attendance(params,oldId){
 const legacy=oldId?list.attendance.find(x=>x.id===oldId):null
 const requested=params.get('show')
 const key=archive.rosterAliases.get(requested)||requested
 let selected=!key&&(params.get('cast')||legacy?.people[0])
 if(selected&&!performers.has(selected)){
  const reading=kanaKey(selected)
  const names=[...performers.keys()].filter(n=>reading&&(kanaKey(n)===reading||nameReadings[n]&&kanaKey(nameReadings[n])===reading))
  if(names.length===1)selected=names[0]
 }
 const byEvent=!!key||(!selected&&params.get('by')==='event')
 const target=key?rosters.get(key):selected?performers.get(selected):null
 if(!target&&(key||selected||oldId))return missingItem('attendance',key?'':selected||'')
 if(target&&(oldId||key!==requested||selected&&selected!==params.get('cast')||key&&params.has('cast'))){
  if(key){params.set('show',key);params.delete('cast')}
  else params.set('cast',selected)
  window.history.replaceState(window.history.state,'','#attendance?'+params)
 }
 const idolMode=!!(target?idolNames.has(target[0].person):!byEvent&&params.get('by')==='idol')
 const combined=params.has('global')&&!params.get('by')&&!target
 const pool=[...rosters.values()].flat().filter(r=>combined||byEvent||idolNames.has(r.person)===idolMode)
 const allTab=params.has('global')&&!target?'<a class="'+(combined?'chosen':'')+'" href="#attendance?global=1">全名義</a>':''
 const top='<h1>'+icon('attendance')+'参加履歴</h1><div class="tabs">'+allTab+'<a class="'+(!combined&&!byEvent&&!idolMode?'chosen':'')+'" href="#attendance">キャスト別</a><a class="'+(idolMode&&!byEvent?'chosen':'')+'" href="#attendance?by=idol">アイドル別</a><a class="'+(byEvent?'chosen':'')+'" href="#attendance?by=event">公演別</a></div>'
 const desc=target?(key?showName(target[0])+' ・ '+rosterLabel(target[0])+' '+target.length+'人':esc(selected)):(byEvent?'公演を選んで出演者を確認':idolMode?'アイドル名義の公演履歴':'キャストを選んで公演履歴を確認')
 const state={}
 const field=byEvent&&target?(idolMode?'アイドル名':'キャスト名'):!byEvent&&!target?(idolMode?'アイドル名・ユニット':'キャスト・アイドル・ユニット'):'公演名・日程・会場'
 main.innerHTML=top+'<h2>'+desc+'</h2><p class="muted">'+(target?(key?esc([attDay(target[0]),target[0].venue].filter(Boolean).join(' ・ ')):esc(personLabel(selected))):byEvent?'同じ公演でもキャスト名義とアイドル名義は別の行に表示します。':idolMode?'アイドル名での出演を公演ごとに集計します。ダンスのみの出演と出演予定は歌唱公演に含めません。':'キャスト名義の記録です。XRなどの出演は「アイドル別」で確認できます。')+'</p><div class="tools"><div class="attbar"><input type="search" id="find" aria-label="履歴検索" placeholder="'+field+'で検索"><select id="state" aria-label="参加状況"><option value="">すべての状況</option>'+statuses.map(s=>'<option>'+esc(s)+'</option>').join('')+'</select></div></div><div id="status" aria-live="polite"></div><div id="results"></div>'
 if(!target){
  const summary=main.querySelector('h2')
  const help=summary.nextElementSibling
  summary.remove()
  if(combined)help.textContent='キャストとアイドル、両方の名義を集計します。'
  else if(!byEvent&&!idolMode)help.textContent='XRなどのアイドル名義は「アイドル別」で確認できます。'
 }
 const find=$('#find'),select=$('#state')
 const years=unique([...(target||pool).map(r=>attDay(r).slice(0,4)),...(/^[0-9]{4}$/.test(params.get('year'))?[params.get('year')]:[])]).sort().reverse()
 $('.attbar').insertAdjacentHTML('afterend','<div class="attbar attDates">'+(selected&&!key?'<select id="attPerson" aria-label="'+(idolMode?'アイドル':'キャスト')+'">'+[...performers.keys()].filter(n=>idolNames.has(n)===idolMode).map(n=>'<option '+(selected===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>':'')+'<select id="attYear" aria-label="開催年"><option value="">すべての年</option>'+years.map(y=>'<option>'+esc(y)+'</option>').join('')+'</select><select id="attOrder" aria-label="日付順"><option value="">新しい順</option><option value="asc">古い順</option></select><label><input type="checkbox" id="attRelease" checked>発売記念イベントを含める</label></div>')
 function carry(href){
  const out=new URL(href,location.href)
  const q=new URLSearchParams(out.hash.split('?')[1])
  if(select.value)q.set('status',select.value)
  if($('#attYear').value)q.set('year',$('#attYear').value)
  if(!$('#attRelease').checked)q.set('excludeRelease','1')
  if($('#attOrder').value)q.set('order',$('#attOrder').value)
  return '#attendance?'+q
 }
 if($('#attPerson'))$('#attPerson').onchange=e=>{location.hash=carry(toCast(e.target.value))}
 if(key||(!target&&!byEvent))$('#attOrder').hidden=true
 $('#attYear').value=params.get('year')||''
 $('#attOrder').value=params.get('order')||''
 $('#attRelease').checked=!params.has('excludeRelease')
 for(const el of main.querySelectorAll('.attDates :is(select,input):not(#attPerson)'))el.onchange=paint
 if(target&&window.history.state?.source){
 const back=document.createElement('a')
 back.href=window.history.state.source.hash;back.className='attReturn'
 back.textContent='← '+window.history.state.source.title+'に戻る'
 back.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();window.history.back()}}
 main.prepend(back)
 }
 find.value=params.get('q')??state.q??'';select.value=params.get('status')||''
 if(key&&target&&archive.links.has(key)){
  $('#status').before(Object.assign(document.createElement('a'),{href:url('event',archive.links.get(key)),textContent:'公演詳細・セトリへ →',className:'jumpEvent'}))
 }
 if(target&&!key){
  const idol=idolMode?selected:personInfo(selected)?.[0]
  if(idol){
   const args=new URLSearchParams({credit:idolMode?'idol':selected,view:'tracks'})
   $('#status').before(Object.assign(document.createElement('a'),{href:'#member/'+encodeURIComponent(idol)+'?'+args,textContent:selected+'の披露楽曲を見る →',className:'jumpEvent'}))
  }
 }
 let useTable=params.get('view')!=='cards'
 $('#status').before(Object.assign(document.createElement('button'),{id:'attView',className:'action',onclick:()=>{useTable=!useTable;paint()}}))
 const castName=c=>[c,personLabel(c),nameReadings[c],nameReadings[personLabel(c)],personInfo(c)?.[2]].join(' ')
 function paint(){
 state.q=find.value;state.status=select.value
 const qp=new URLSearchParams(params)
 if(useTable)qp.delete('view');else qp.set('view','cards')
 $('#attView').textContent=useTable?'カード':'表で見る'
 $('#attView').setAttribute('aria-label',useTable?'カード表示へ':'表で見る')
 for(const [name,val] of [['q',state.q],['status',state.status],['year',$('#attYear').value],['order',$('#attOrder').value],['excludeRelease',$('#attRelease').checked?'':'1']]){if(val)qp.set(name,val);else qp.delete(name)}
 rememberQuery(qp)
 const rows=(target||pool).filter(r=>attDay(r).startsWith($('#attYear').value)&&($('#attRelease').checked||!/発売記念/.test(r.name))&&(!select.value||r.status===select.value)&&matches(params.has('global')?attendanceIndex.get(r.i):{text:norm(attDay(r)+' '+eventTeam(r)+' '+(byEvent===!!target?castName(r.person):[r.name,r.slot,r.venue].join(' ')))},find.value)).sort((a,b)=>($('#attOrder').value?-1:1)*attDay(b).localeCompare(attDay(a)))
 const grouped=new Map()
 for(const r of rows)bucket(grouped,target?r.status:byEvent?r.key:r.person,r)
 let html=''
 if(combined&&useTable&&rows.length){
  html=[false,true].map(isIdol=>{
   const part=rows.filter(r=>idolNames.has(r.person)===isIdol)
   return part.length?'<h3>'+rosterLabel(part[0])+'名義 '+part.length+'件</h3>'+attendanceTable(part,false,null,null,isIdol,select.value):''
  }).join('')
 }
 else if(useTable&&rows.length)html=attendanceTable(rows,byEvent,target,key,idolMode,select.value)
 else if(target){
 for(const s of statuses){
 const arr=grouped.get(s)
 if(!arr)continue
 const profile=r=>'<a href="'+toCast(r.person)+'">'+esc(r.person)+(eventTeam(r)?'<small> ・ '+esc(eventTeam(r))+'</small>':'')+'</a>'
 const show=r=>'<a class="record" href="'+toShow(r)+'"><div><small>'+esc(attDay(r)||'日付未照合')+'</small><b>'+showName(r)+'</b><small>'+esc([r.venue,eventTeam(r)].filter(Boolean).join(' ・ '))+'</small></div>'+icon('next')+'</a>'
 const content=idolMode?'<div class="idolHistory">'+arr.map(r=>'<div class="idolEvent">'+(key?profile(r):show(r))+(r.status==='出演予定'?'':attendanceSongs(r))+'</div>').join('')+'</div>':
  key?'<div class="quick">'+arr.map(profile).join('')+'</div>':arr.map(show).join('')
 html+='<section class="roster"><div class="flatTitle">'+badge(s)+'　'+arr.length+(key?'名':'件')+'</div>'+content+'</section>'
 }
 }else{
 const order=c=>cast.includes(c)?cast.indexOf(c):db.idolColors[c]?100:80
 const items=[...grouped.values()]
 if(!byEvent)items.sort((a,b)=>order(a[0].person)-order(b[0].person))
 html='<div class="'+(byEvent?'shows':'profiles')+'">'+items.map(arr=>{
 const r=arr[0],c=r.person
 const summary=statuses.map(s=>[s,arr.filter(x=>x.status===s).length]).filter(t=>t[1]).map(([s,n])=>badge(s+'').replace('</span>',' '+n+'</span>')).join('')
 if(byEvent)return '<a class="record" href="'+toShow(r)+'"><div><small>'+rosterLabel(r)+' ・ '+esc(attDay(r)||'日付未照合')+'</small><b>'+showName(r)+'</b><small>'+esc(r.venue)+'</small><div class="badges">'+(select.value?attendanceSummary(arr):summary)+'</div></div>'+icon('next')+'</a>'
 const p=personInfo(c)
 return '<a class="profile" style="'+unitStyle([p?.[0]||c])+'" href="'+toCast(c)+'"><b>'+esc(c)+'</b><small>'+esc(personLabel(c))+'</small><div class="badges">'+summary+'</div></a>'
 }).join('')+'</div>'
 }
 $('#status').textContent=(target?'':grouped.size+(byEvent?'公演枠':'名義')+' ・ ')+rows.length.toLocaleString()+'件の記録'
 if(!$('#attcsv'))$('#status').insertAdjacentHTML('afterend','<button id="attcsv" class="action">履歴CSV</button>')
 $('#attcsv').onclick=()=>archive.csv([['開催日','公演','日程','会場',byEvent&&!target?'出演名義':idolMode?'アイドル':'キャスト','状況'],...rows.map(r=>[attDay(r),...db.attendance[r.i].slice(0,4),r.status])],'参加履歴')
 $('#results').innerHTML=rows.length?html:emptySearch(find.value)
 for(const scroll of main.querySelectorAll('#results .dataScroll:not(.showGrid,.attendanceFiltered)')){
 const titles=[...scroll.querySelectorAll('thead th')].map(el=>el.textContent)
 const storage='attendanceColumns:'+titles.join('|')
 let hidden=null
 try{hidden=JSON.parse(localStorage.getItem(storage))}catch{}
 if(!Array.isArray(hidden))hidden=innerWidth<650&&scroll.classList.contains('attendanceGrid')?[2,3,5,6]:[]
 const picker=document.createElement('details')
 picker.className='columnPicker'
 picker.innerHTML='<summary>表示する列</summary>'+titles.slice(1).map((t,i)=>'<label><input type="checkbox" '+(hidden.includes(i+1)?'':'checked')+'>'+esc(t)+'</label>').join('')
 const apply=()=>{
 const off=[...picker.querySelectorAll('input')].flatMap((c,i)=>c.checked?[]:[i+1])
 for(const row of scroll.querySelectorAll('tr'))[...row.cells].forEach((c,i)=>c.hidden=off.includes(i))
 return off
 }
 picker.onchange=()=>{const off=apply();try{localStorage.setItem(storage,JSON.stringify(off))}catch{}}
 scroll.before(picker);apply()
 }
 if(idolMode&&!target&&!byEvent&&!find.value&&!select.value&&!$('#attYear').value&&$('#attRelease').checked){
 const missing=[...idolNames].filter(n=>!performers.has(n))
 if(missing.length)$('#results').insertAdjacentHTML('beforeend','<p class="muted">アイドル名義の記録なし（'+missing.length+'人）　'+missing.map(n=>link('member',n)).join(' ・ ')+'</p>')
 }
 for(const a of main.querySelectorAll('#results a[href^="#attendance?"]'))a.href=carry(a.hash)
 for(const a of main.querySelectorAll('.tabs a[href^="#attendance"]')){
  a.dataset.baseHash ||= a.hash
  const q=new URLSearchParams(carry(a.dataset.baseHash).split('?')[1])
  if(params.has('global')&&!target){
   q.set('global','1')
   if(find.value)q.set('q',find.value)
   if(!q.has('by')&&!a.dataset.baseHash.includes('global='))q.set('by','cast')
  }
  a.href='#attendance'+(q.size?'?'+q:'')
 }
 $('#attReset')?.remove()
 if(select.value||$('#attYear').value||!$('#attRelease').checked){
  const q=new URLSearchParams(qp)
  for(const k of ['year','status','excludeRelease'])q.delete(k)
  const reset=document.createElement('a')
  reset.id='attReset';reset.href='#attendance'+(q.size?'?'+q:'')
  reset.textContent='全期間・すべての状況に戻す'
  $('.attDates').closest('.tools').append(reset)
 }
 if(byEvent&&!target&&!select.value){
  const missing=list.event.filter(x=>x.rows.length&&!linkedShows.has(x.name)&&x.day.startsWith($('#attYear').value)&&($('#attRelease').checked||x.kind!=='発売記念イベント')&&matches(x,find.value))
  if(missing.length){
   if(!rows.length)$('#results').replaceChildren()
   $('#results').insertAdjacentHTML('beforeend','<details class="unlistedShows" '+(!rows.length||find.value?'open':'')+'><summary>参加名簿なし '+missing.length+'公演 ・ 歌唱者はセトリで確認</summary>'+missing.map(x=>'<a href="'+href('event',x)+'">'+esc(x.day+'　'+x.name)+'</a>').join('')+'</details>')
  }
 }

 }
 find.oninput=select.onchange=paint;paint()
}

const registered=model.resultRows(db.library,{sort:'registered'})
const soloTitles=new Set(model.resultRows(db.library,{sort:'registered','solo-only':'1'},db.people.map(r=>r[0])).map(r=>r.title))
const regMap=new Map(registered.map(r=>[r.title,r]))
function isFiveHalf(event){return event.includes('5.5th Anniversary LIVE 星が見上げた空 DAY')}
function wornName(r,name){
 const label=outfitLabel(r[0],name,r[3])
 if(name==='不明')return '衣装未確認'
 return label+(db.outfitEstimates?.[liveRowIds.get(r)]===name?'（推定）':'')
}
function outfitLabel(event,name,singers){
 if(!isFiveHalf(event))return name
 const units=unique(db.people.filter(([,casts,unit])=>db.fiveHalfCostumes[unit]===name&&parts(casts).some(c=>parts(singers).includes(c))).map(r=>r[2]))
 return name+(units.length?'（'+units.join('・')+'）':'')
}
// Keep the billing on the setlist. An idol's appearance isn't a cast credit.
const outfitTargets=new Map(db.clothes.map(([name,,target])=>[name,target]))
function costumeAssignments(row){
 const outfits=parts(row[4]),fixed=isFiveHalf(row[0])
 const byOutfit=new Map(outfits.map(n=>[n,{fixed,names:[]}]))
 for(const name of rankNames(row[3])){
  const person=castPeople.get(name)||db.people.find(p=>p[0]===name)
  if(!person)continue
  const [idol,,unit]=person
  let outfit
  if(fixed)outfit=db.fiveHalfCostumes[unit]
  else if(outfits.length===1)outfit=outfits[0]
  else{
   const targets=[unit,idol,...(db.teamMembers[idol]||[]).filter(Boolean)]
   const matches=outfits.filter(n=>targets.includes(outfitTargets.get(n)))
   const choices=matches.length?matches:outfits.filter(n=>outfitTargets.get(n)==='シャイニーカラーズ')
   if(choices.length===1)outfit=choices[0]
  }
  if(outfit&&outfit!=='不明')byOutfit.get(outfit)?.names.push(name)
  else if(!outfit&&outfits.includes('不明'))byOutfit.get('不明').names.push(name)
 }
 return byOutfit
}
function wearerLine(entries,selected='',expand=false){
 const names=unique(entries.flatMap(e=>e.names)).sort((a,b)=>Number(b===selected)-Number(a===selected)||personPositions.get(a)-personPositions.get(b))
 const unknown=entries.filter(e=>!e.names.length).length
 if(!names.length)return '<span class="wearNames">着用者未特定</span>'

 const limit=expand||names.length<=6?names.length:4
 const tags=names.map((name,i)=>{
  const idol=castPeople.get(name)?.[0]||name
  const attr=' class="wearName'+(name===selected?' wearSelected':'')+'" style="--wear-color:'+db.idolColors[idol]+'"'+(i>=limit?' hidden':'')
  const label=esc(name)+(idolNames.has(name)?'（アイドル）':'')
  // The history dialog already wraps the whole row in an event link.
  if(expand)return '<span'+attr+'>'+label+'</span>'
  if(main.dataset.page==='costume'){
   const action=name===selected?'の絞り込みを解除':'の着用記録に絞る'
   return '<button type="button" data-wearer="'+esc(name)+'" aria-pressed="'+(name===selected)+'" aria-label="'+label+action+'"'+attr+'>'+label+'</button>'
  }
  const target=singerProfile(name)
  return target?'<a href="'+target+'"'+attr+'>'+label+'</a>':'<span'+attr+'>'+label+'</span>'
 }).join('')
 const extra=names.length-limit
 return '<span class="wearNames"><span class="wearLabel">着用者</span>'+tags+
 (extra?'<button type="button" data-more-wearers="'+extra+'" aria-expanded="false">ほか'+extra+'名 ＋</button>':'')+
 (unknown?'<span>未特定 '+unknown+'件</span>':'')+'</span>'
}
main.addEventListener('click',e=>{
 const button=e.target.closest('[data-more-wearers]')
 if(!button)return
 const expand=button.getAttribute('aria-expanded')==='false'
 const names=button.parentElement.querySelectorAll('.wearName')
 for(const name of [...names].slice(-Number(button.dataset.moreWearers)))name.hidden=!expand
 button.setAttribute('aria-expanded',String(expand))
 button.textContent=expand?'閉じる −':'ほか'+button.dataset.moreWearers+'名 ＋'
})
function noVocal(title){return /[（(]歌唱(?:無し|なし)[）)]\s*$/.test(title)}
function vocalTitle(title){return noVocal(title)?title.replace(/\s*[(（]short[)）]\s*[（(]歌唱(?:無し|なし)[）)]\s*$/i,''):title}
function showTrack(title,source){
 if(isTalk(title))return '<strong>トークのみ</strong>'
 if(isExercise(source))return link('song',title)+'<span class="noVoice">準備運動</span>'
 if(source&&!noVocal(title)){
  const size=covers.lengthOf(source)
  const notes=[size!==performanceLength(title)?size:'',covers.introOf(source)].filter(Boolean)
  if(notes.length)return link('song',title)+'<span class="noVoice">'+esc(notes.join(' ・ '))+'</span>'
 }
 return noVocal(title)?link('song',vocalTitle(title))+'<span class="noVoice">ショート・歌唱なし</span>':link('song',title)
}
function renditionBase(s){return s.replace(/\s*[(（](?:short|full|メドレー|medley)(?:\s*ver\.?)?[)）]\s*$/i,'')}
const trackKey=s=>renditionBase(norm(s))
const canonicalSongs=new Map()
for(const x of list.song){
 if(x.name==='トークのみ'||noVocal(x.name))continue
 const id=trackKey(x.name),old=canonicalSongs.get(id)
 if(!old||regMap.has(x.name)||(!regMap.has(old.name)&&x.name.length<old.name.length))canonicalSongs.set(id,x)
}
const allSongEntries=[...canonicalSongs.values()]
const relatedTracks=new Map()
const stageAliases=new Map()
for(const [title,base] of songAliases)bucket(stageAliases,base,title)
for(const version of allSongEntries){
 const title=version.name.normalize('NFKC')
 const base=title.replace(/\s*\(.*(?:ver\.?|remix)\)$/i,'')
 if(base===title||norm(base)===norm('Migratory Echoes'))continue
 const original=canonicalSongs.get(trackKey(base))
 if(!original||original===version)continue
 version.originalTrack=original
 if(!relatedTracks.has(original))relatedTracks.set(original,[])
 relatedTracks.get(original).push(version)
 // Index performers of linked arrangements, without changing recording credits.
 original.people=unique([...original.people,...version.people])
 original.text+='|'+norm([version.name,...version.people].join(' '))
 if(version.discSearch)original.discSearch+='|'+version.discSearch
 const extraCredits=version.staff.flatMap((keys,i)=>keys.filter(k=>!original.staff[i].includes(k)).map(k=>authors.get(k).name))
 if(extraCredits.length){
  version.additionalCredit=extraCredits.join(' ／ ')
  original.text+='|'+norm(version.additionalCredit)
 }
}
const rankCategories=new Map(db.categories.map(([name,kind])=>[trackKey(name),kind]))
for(const x of allSongEntries){
 if(x.category!=='未分類'||x.originalTrack)continue
 const album=byTitle.get(x.name)?.recordings.some(r=>/^(?:THE IDOLM@STER SHINY COLORS |enzaPJ:REFRAC7IONS|Project“ReLight”AXE8)/i.test(r.album))
 x.category=rankCategories.get(trackKey(x.name))||(album?'オリジナル':'未分類')
}
for(const x of allSongEntries){
 if(x.originalTrack&&x.category==='未分類')x.category=x.originalTrack.category
 x.text+=norm(x.category)
}
const songCatalog=allSongEntries.filter(x=>!x.originalTrack)
const registeredSongCount=songCatalog.filter(x=>regMap.has(x.name)).length
list.rank=songCatalog
function versionLinks(x){
 const current=canonicalSongs.get(trackKey(x.name))||x
 const original=current.originalTrack||current
 const versions=relatedTracks.get(original)||[]
 const recordings=byTitle.get(x.name)?.recordings.filter(r=>r.edition)||[]
 if(!versions.length&&!recordings.length)return ''
 const line=(t,label)=>'<a href="'+href('song',t)+'"><small>'+label+'</small><span>'+esc(t.name)+'</span><strong>詳細 ›</strong></a>'
 return '<section class="panel versions"><h2>'+(versions.length?'原曲・別バージョン':'収録音源')+'</h2>'+
 (original!==current?line(original,'原曲'):'')+
 versions.filter(v=>v!==current).map(v=>line(v,/アレンジ/.test(v.name)?'アレンジ':/remix/i.test(v.name)?'Remix':'別版')).join('')+
 recordings.map(r=>{const disc=discsBySong.get(x.name)&&[...discsBySong.get(x.name).values()].find(a=>a.name===r.albumTitle||a.name===r.album);const title=esc(r.edition+' ／ '+r.album);return '<p>収録音源　'+(disc?'<a href="'+href('album',disc)+'">'+title+'</a>':title)+'</p>'}).join('')+'</section>'
}
for(const x of list.song){
 const r=regMap.get(x.name)
 x.primary=(r&&preferred(r.recordings)?.singers)||x.singers
 x.solo=soloTitles.has(x.name)
 if(x.solo)x.primary=r.recordings.find(t=>!t.catalogSupplement&&!t.catalogPlaceholder&&t.singers.length).singers
 const personal=x.solo&&db.idolColors[x.primary[0]]
 x.unitStyle=personal?'--unit:'+personal+';--stripe:'+personal:unitStyle(x.primary)
 x.book=r?.registrationGroup||'その他の楽曲'
 x.series=r?.registrationSeries||r?.registrationGroup||({'外部':'他作品の楽曲','ブランド合同':'ブランド合同曲','オリジナル':'別バージョン'}[x.category]||'ライブ・メドレーなど')
 x.volume=r?.registrationVolume!=null?String(r.registrationVolume).padStart(2,'0'):''
 x.sequence=r?.registeredNumber??Infinity
 x.text+=norm(x.series+' '+x.volume)
}
for(const x of list.creator){
 const counts=new Map()
 for(const song of new Set(x.rows)){
  const units=unique((song.primary||[]).map(n=>creditUnits.get(n)))
  for(const u of units)counts.set(u,(counts.get(u)||0)+1)
 }
 const max=Math.max(0,...counts.values()),top=[...counts.keys()].filter(u=>counts.get(u)===max)
 x.unitStyle=unitStyle(top)
 if(max)x.lead=top.join(' ／ ')+'　'+(top.length>1?'各':'')+max+'曲'
}
function creditMatches(song,role,author){
 const name=author?.trim(),key=name&&model.creatorKey(name)
 return song.staff.some((ids,i)=>(!role||roles[i]===role)&&ids.some(id=>!name||key&&id.includes(key)||norm(authors.get(id).name).includes(norm(name))))
}
function filterSongCredits(song,role,author){
 return creditMatches(song,role,author)||relatedTracks.get(song)?.some(v=>creditMatches(v,role,author))
}
function matchingVersions(x,q,role,author){
 if(x.editionPage)return ''
 const filter=(role||author)&&!creditMatches(x,role,author)
 if(!filter&&(!q?.trim()||matches({text:x.name},q)))return ''
 const versions=relatedTracks.get(canonicalSongs.get(trackKey(x.name)))||[]
 return versions.filter(v=>filter?creditMatches(v,role,author):matches({text:v.name+' '+(v.additionalCredit||'')},q)).map(v=>'<a class="versionResult" href="'+href('song',v)+'">別版　'+esc(v.name)+' ›</a>').join('')
}
function searchReason(x,q){
 if(!q?.trim())return ''
 const key=kanaKey(q.trim())
 if(kanaKey(x.name)===key)return '曲名が完全一致'
 if(x.searchHints?.some(t=>kanaKey(t)===key))return '曲のキーワードに一致'
 if(relatedTracks.get(canonicalSongs.get(trackKey(x.name)))?.some(v=>v.additionalCredit&&matches({text:v.additionalCredit},q)))return '別版の作家に一致'
 if(x.discKeys?.length&&matches({text:x.discKeys.join('|')},q))return '収録アルバムの読みに一致'
 const fields=[['曲名',x.name],['歌唱者',[...(x.primary||[]),...(x.singers||[])].join(' ')],['作家',(x.staff||[]).flat().map(n=>authors.get(n)?.name||n).join(' ')],['シリーズ',x.series],['別名',(byTitle.get(x.name)?.aliases||[]).join(' ')],['収録アルバム・企画',[...(discsBySong.get(x.name)?.values()||[])].map(d=>d.name).join(' ')],['公演での歌唱者',(x.people||[]).join(' ')],['公演名',x.rows.map(r=>r[0]).join(' ')],['衣装',x.rows.map(r=>r[4]).join(' ')],['別バージョン',(relatedTracks.get(canonicalSongs.get(trackKey(x.name)))||[]).map(v=>v.name).join(' ')]]
 const match=fields.find(([,s])=>s&&matches({text:s},q))
 return match?match[0]+'に一致':'関連情報に一致'
}
function creditMatch(x,q){
 const hits=x.rows.filter(t=>matches({text:t.name},q)).sort((a,b)=>songPriority(a,q)-songPriority(b,q))
 const top=hits[0]
 return top?top.name+' ／ '+[...authors.get(x.id).works.get(top)].join('・')+(hits.length>1?'　ほか'+(hits.length-1)+'曲':''):''
}
function crossMatch(k,x,q){
 if(k==='event'&&matches({text:x.eventKeys},q)&&!matches({text:x.name},q))return '公演名の読み・略称に一致'
 if(k==='venue')return matches({text:x.name},q)?'会場名に一致':'旧称・別表記に一致'
 if(k==='event'&&x.venueSearch&&!matches({text:x.venue},q)&&matches({text:x.venueSearch},q))return '会場の旧称・別表記に一致'
 if(k==='album'&&x.disc.readings?.length&&matches({text:x.disc.readings.join('|')},q))return 'アルバムの読み・略称に一致'
 if(k==='articles'&&/^\d{4}年?$/.test(kanaKey(q)))return '掲載年に一致'
 if(k==='radio'&&/^#?第?\d{1,3}回?$/.test(kanaKey(q)))return '放送回に一致'
 if(k==='creator'&&creditMatch(x,q))return creditMatch(x,q)
 if(k==='song')return searchReason(x,q)
 const fields=[['名称',x.name],['日付',x.day],['会場',x.venue],['出演者・名義',x.people.join(' ')],['分類',[x.tag,x.family,...(x.topics||[])].join(' ')],['関連情報',x.info]]
 if(k==='event')fields.push(['セットリスト',x.rows.map(r=>r[2]).join(' ')])
 if(k==='album')fields.push(['収録曲',x.rows.flatMap(r=>r.titles||[]).join(' ')])
 if(k==='member')fields.push(['キャスト',db.people.find(r=>r[0]===x.name)?.[1]],['名前の読み',x.personKeys.join(' ')])
 const field=fields.find(([,value])=>value&&matches({text:value},q))
 return field?field[0]+'に一致':'関連情報に一致'
}
function songPriority(x,q){
 const title=kanaKey(x.name),word=kanaKey(q.trim())
 if(title===word||synonyms.some(group=>group.includes(word)&&group.includes(title)))return 0
 return title.startsWith(word)?1:matches({text:x.name},q)?2:3
}
function seriesMenu(options){
 return '<select aria-label="シリーズに移動" id="jump"><option value="">シリーズに移動</option>'+options.join('')+'</select>'
}
function bindSeriesMenu(){
 $('#jump').onchange=e=>{
  const target=document.getElementById(e.target.value)
  if(!target)return
  e.target.value=''
  target.setAttribute('tabindex','-1')
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 }
}
function seriesView(items){
 let group='',series='',html=''
 const jumps=[]
 const counts=new Map()
 for(const x of items)counts.set(x.book+x.series,(counts.get(x.book+x.series)||0)+1)
 for(const x of items){
 if(group!==x.book||series!==x.series){
 if(jumps.length)html+='</div></section>'
 const family=group!==x.book?'<span class="seriesBook">'+esc(x.book)+'</span>':''
 group=x.book;series=x.series
 const index=jumps.length
 jumps.push('<option value="block'+index+'">'+esc((group==='その他の楽曲'?'その他の楽曲 ／ ':'')+series)+'</option>')
 html+='<section class="songSeries"><h2 class="series" id="block'+index+'"><span>'+esc(series)+'</span><small>'+counts.get(group+series)+'曲</small>'+family+'</h2><div class="tracks">'
 }
 const singers=listedSingers(x)
 html+='<a class="track" style="'+x.unitStyle+'" href="'+href('song',x)+'"><i>'+esc(x.volume?'Vol. '+x.volume:x.solo?'ソロ':'♪')+'</i><div><b>'+esc(x.display||x.name)+'</b>'+(singers?'<span>'+singers.split(' ／ ').map(n=>'<em>'+esc(n)+'</em>').join(' ')+'</span>':'')+'</div><small>'+covers.count(x.name)+'回</small>'+icon('next')+'</a>'
 }
 $('#results').className='collection'
 changeView(blocks)
 $('#results').innerHTML=seriesMenu(jumps)+html+'</div></section>'
 bindSeriesMenu()
 $('#more').hidden=true
}
function profileMatch(x,q){
 return matches({text:x.profileText},q)
}
function eventDirectHit(x,q){
 return matches({text:x.name+' '+x.day+' '+(x.venueSearch||x.venue)},q)
}
function searchPriority(k,a,q){
 const word=kanaKey(q)
 if(k==='creator'&&a.some(x=>model.creatorKey(x.name)===model.creatorKey(q)))return 5
 if(k==='album'&&a.some(x=>albumExact(x,word)))return 5
 if(k==='venue')return 4
 if(k==='member'&&a.some(x=>x.personKeys.includes(word)))return 5
 if(k==='radio'&&(/しゃにらじ|はばたきらじお/.test(word)||word.match(/^#?第?(\d{1,3})回?$/)?.[1]===a[0].id))return 4
 if(k==='song'&&songPriority(a[0],q)===0)return 4
 if(k==='event'&&eventDirectHit(a[0],q))return 3
 if(k==='member'&&a.some(x=>x.personKeys.some(key=>key.startsWith(word))))return 2
 return 0
}
function albumExact(x,word){
 const terms=numberedDiscs.get(word)||[word]
 return [x.name,...x.disc.aliases,...(x.disc.readings||[])].some(n=>terms.includes(kanaKey(n)))
}
function searchStart(){
 const recent=personal.private?'':userLinks('queries',5)
 const units=unique(db.people.map(r=>r[2]))
 const examples=['5.5周年 DAY1','武蔵野の森','ひかりのでぃすてぃねーしょん','シャニラジ '+lastRadio.id,'放クラ OR アルスト']
 const searchLink=name=>'<a href="#search?q='+encodeURIComponent(name)+'">'+esc(name)+'</a>'
 return '<div class="searchStart">'+
  (recent?'<section><h2>'+icon('history')+'最近の検索<a href="#mine">履歴を管理</a></h2><div class="quick">'+recent+'</div></section>':'')+
  '<section><h2>ユニットから探す</h2><div class="unitLinks">'+units.map(n=>'<a href="#search?q='+encodeURIComponent(n)+'" style="--unit:'+unitPalette[n]+'"><span>'+esc(n).replace('放課後クライマックスガールズ','放課後<wbr>クライマックス<wbr>ガールズ')+'</span></a>').join('')+'</div></section>'+
  '<section><h2>検索例</h2><div class="quick">'+examples.map(n=>searchLink(n)).join('')+'</div><p>空白で区切るとすべての語を、OR で区切るといずれかの語を含む記録が見つかります。</p></section></div>'
}
function search(q){
 main.innerHTML='<h1><span class="pageIcon">'+icon('search')+'</span>横断検索</h1>'+searchForm(q)
 bindSearch()
 if(!q){main.insertAdjacentHTML('beforeend',searchStart());$('.global input').focus({preventScroll:true});return}
 noteSearch(q)
 const sections=[]
 for(const k of Object.keys(labels)){
  if(k==='rank')continue
  const a=(k==='prism'?prismKeywordRows(q):browseRows(k)).filter(x=>k==='member'?profileMatch(x,q):matches(x,q,k))
  if(!a.length)continue
  a.sort((x,y)=>k==='song'?songPriority(x,q)-songPriority(y,q):Number(kanaKey(y.name)===kanaKey(q))-Number(kanaKey(x.name)===kanaKey(q)))
  if(k==='event')a.sort((x,y)=>Number(eventDirectHit(y,q))-Number(eventDirectHit(x,q)))
  if(k==='album')a.sort((x,y)=>Number(albumExact(y,kanaKey(q)))-Number(albumExact(x,kanaKey(q))))
  const qp=new URLSearchParams({q})
  if(k==='song')qp.set('scope','その他の楽曲も表示')
  if(k==='video')qp.set('discMode','商品別')
  if(k==='member')qp.set('memberField','名前・所属のみ')
  if(k==='attendance')qp.set('global','1')
  if(k==='radio'&&a.some(x=>x.special))qp.set('tag',a.every(x=>x.special)?'特別編':'全配信')
  const dest='#'+k+'?'+qp
  let links='<a href="'+esc(dest)+'">全'+a.length+(k==='video'?'商品':'件')+'を見る →</a>'
  if(k==='attendance'){
   const idols=a.filter(x=>idolNames.has(x.people[0])).length
   for(const [by,title,n] of [['cast','キャスト',a.length-idols],['idol','アイドル',idols]]){
    if(n)links+='<a href="'+esc(dest+'&by='+by)+'">'+title+' '+n+'件</a>'
   }
  }
  const cards=a.slice(0,k==='event'?6:3).map(x=>'<div class="searchHit"><small>'+esc(crossMatch(k,x,q))+'</small>'+(k==='works'?works.hit(x):card(k,x))+(k==='song'?matchingVersions(x,q):'')+'</div>').join('')
  const title=(k==='venue'?'会場':labels[k])+' '+a.length+'件'
  const body='<section class="searchGroup" id="hit-'+k+'"><h2 class="flatTitle" tabindex="-1">'+title+'</h2><div class="grid">'+cards+'</div><div class="searchMore">'+links+'</div></section>'
  const jump='<button data-hit="'+k+'">'+title+'</button>'
  sections.push({body,jump,priority:searchPriority(k,a,q)})
 }
 liveCostumePoll.search(sections,q)
 cardBrowser.searchCards(sections,q)
 sections.sort((a,b)=>b.priority-a.priority)
 if(!sections.length){main.insertAdjacentHTML('beforeend',emptySearch(''));return}
 if(sections.length>1){
  main.insertAdjacentHTML('beforeend','<div class="searchJumps" role="group" aria-label="検索結果のカテゴリへ移動">'+sections.map(s=>s.jump).join('')+'</div>')
  const nav=$('.searchJumps')
  const select=document.createElement('select')
  select.setAttribute('aria-label','カテゴリ別の件数と移動先')
  select.add(new Option('カテゴリへ移動（'+sections.length+'種類）',''))
  for(const btn of nav.querySelectorAll('[data-hit]'))select.add(new Option(btn.textContent,btn.dataset.hit))
  nav.append(select)
  nav.onclick=e=>{const btn=e.target.closest('[data-hit]');if(btn)jump(btn.dataset.hit)}
  select.onchange=()=>{if(select.value)jump(select.value);select.selectedIndex=0}
  function jump(key){
   const target=$('#hit-'+key+' h2')
   target.focus({preventScroll:true});target.scrollIntoView({block:'start'})
  }
 }
 main.insertAdjacentHTML('beforeend',sections.map(s=>s.body).join(''))
}
const matches=matchWords


const notes={
 prism:'通常版・別バージョンの登録を含みます。実装状況、映像形式、歌い分けで絞り込めます。',
 creator:'名前を選ぶとすべての参加曲を表示します。作詞・作曲・編曲ごとに絞り込めます。',
 program:'出演者は登録名で照合しています。',
 radio:'本編は回数の付いた放送です。特別編は別枠で、全配信では両方を検索できます。ユニット名のみの記録は各人の出演回数に含めません。過去の配信は掲載が終了している場合があります。',
 attendance:'参加以外の登録も含みます。参加状況で絞り込めます。',
 costume:'公演で衣装が記録された曲ごとに1件と数えます。トークのみの着用は着用記録に含みます。アレンジ衣装は別に集計します。',
 live:'1曲の披露を1件として表示します。歌唱者・衣装は登録表記に基づきます。',
 rank:'同じ公演内での複数披露もそれぞれ1回と数えます。公演数は公演名単位です。',
 member:'歌唱者欄にキャスト名がある記録です。個人活動の記録は別に掲載しています。',

 album:'アルバム順はシリーズ内で公式掲載順に表示します。発売日順にも切り替えられます。'
}
// Keep screen state in the current history entry, including on reload.
function remember(values){
 const old=window.history.state||{}
 window.history.replaceState({...old,...values},'')
}
function rememberQuery(params){
 const next=location.hash.split('?')[0]+(params.size?'?'+params:'')
 if(next!==location.hash)window.history.replaceState(window.history.state,'',next)
}
function summaryBars(pairs,suffix='件',callback=''){
 const max=Math.max(1,...pairs.map(p=>p[1]))
 return '<div class="bars">'+pairs.map(([n,v])=>{
 const body='<span>'+esc(n)+'</span><meter min="0" max="'+max+'" value="'+v+'"></meter><b>'+v.toLocaleString('ja-JP')+suffix+'</b>'
 return callback?'<button '+callback+'="'+esc(n)+'">'+body+'</button>':'<div>'+body+'</div>'
 }).join('')+'</div>'
}
function tally(a){const m=new Map();for(const v of a)if(v)m.set(v,(m.get(v)||0)+1);return [...m].sort((a,b)=>b[1]-a[1])}
function annual(a,unit){
 const counts=tally(a.map(year)).sort((a,b)=>a[0].localeCompare(b[0]))
 return counts.length?'<section class="analysis"><div class="flatTitle">年別の'+unit+'</div>'+summaryBars(counts)+'</section>':''
}
function compactList(items,draw,empty='該当する記録はありません。'){
 if(!items.length)return '<p class="muted">'+empty+'</p>'
 return items.map(draw).join('')
}
function tabs(names,renderTab,initial=0){
 const mount=$('#tabBody')
 const bar=$('#tabMenu')
 bar.innerHTML=names.map((s,i)=>'<button data-tab="'+i+'">'+esc(s)+'</button>').join('')
 function draw(i){
 remember({tab:i})
 for(const b of bar.children)b.setAttribute('aria-pressed',String(+b.dataset.tab===i))
 mount.innerHTML=renderTab(i)||'<p>登録はありません。</p>'

 const query=mount.querySelector('#showQuery')||mount.querySelector('#profileQuery')
 if(query&&(query.value||mount.querySelector('#profileQuery')?.value))query.dispatchEvent(new Event('input',{bubbles:true}))
 }
 bar.onclick=e=>{if(e.target.dataset.tab!==undefined)draw(+e.target.dataset.tab)}
 draw(window.history.state?.tab??initial)
}
const tabFrame='<div id="tabMenu" class="quick" role="group" aria-label="詳細の表示"></div><div id="tabBody"></div>'
function profileView(k,x,heading){
 const member=k==='member',actors=member?db.people.find(r=>r[0]===x.name)[1]:''
 const params=new URLSearchParams(location.hash.split('?')[1])
 const credit=member?params.get('credit'):''
 const asIdol=member&&credit==='idol'
 const chosen=member&&parts(actors).includes(credit)?credit:''
 const previous=member&&parts(actors).includes(history.state?.castChoice)?history.state.castChoice:''
 const c=chosen||actors
 let historyCards=''
 if(member){
  const picker=parts(actors).length>1&&!asIdol?'<label class="actorChoice">担当キャスト<select id="actorChoice"><option value="">歴代担当の合計</option>'+
   parts(actors).map(n=>'<option '+(n===chosen?'selected ':'')+'value="'+esc(n)+'">'+esc(n)+'　'+x.rows.filter(r=>r.people.includes(n)).length+'件</option>').join('')+'</select></label>':''
  const toggle=(value,label,who,count,active)=>'<button type="button" data-credit="'+value+'" aria-pressed="'+active+'">'+label+'<small>'+esc(who)+' ・ '+count+'件</small></button>'
  const choices='<div class="profileCredits" role="group" aria-label="記録の名義">'+
   toggle('','キャスト名義',chosen||(parts(actors).length>1?'歴代担当':actors),chosen?x.rows.filter(r=>r.people.includes(chosen)).length:x.rows.length,!asIdol)+
   toggle('idol','アイドル名義',x.name,x.idolRows.length,asIdol)+'</div>'+picker
  heading=heading.replace('<p>'+esc(x.info)+'</p>','')+choices
  if(asIdol)x={...x,rows:x.idolRows,castRecords:[]}
  else if(chosen)x={...x,rows:x.rows.filter(r=>r.people.includes(c)),castRecords:x.castRecords.filter(r=>r.people.includes(c))}
 }
 const trackName=r=>{
 const song=canonicalSongs.get(trackKey(vocalTitle(r.name)))
 return song?.originalTrack?.name||song?.name||r.name
 }
 const isShort=r=>covers.lengthOf(r.source)==='ショート'
 const performanceNote=r=>{
  if(noVocal(r.name))return 'ショート・歌唱なし'
  if(isExercise(r.source)){
   const lead=parts(r.source[3]).find(n=>n.endsWith('（先導）'))?.replace('（先導）','')
   return '準備運動'+(lead?' ・ 先導 '+lead:'')
  }
  const length=covers.lengthOf(r.source)
  return [length,covers.introOf(r.source)].filter(Boolean).join(' ・ ')
 }
 const showTitle=r=>[renditionBase(vocalTitle(r.name)),performanceNote(r)].filter(Boolean).join(' ・ ')
 const live=x.rows,shows=unique(live.map(r=>r.source[0])),tracks=tally(live.filter(r=>!isTalk(r.name)).map(trackName))
 const programs=member?['radio','program'].flatMap(t=>browseRows(t).filter(v=>parts(c).some(n=>v.people.includes(n))).map(v=>({...v,kind:t}))).sort((a,b)=>b.day.localeCompare(a.day)):[]
 const specialCount=programs.filter(v=>v.special).length
 const crew=member?parts(c).flatMap(n=>performers.get(n)||[]):[]
 const units=member?['概要','歌唱楽曲','公演','番組']:['概要','着用者・楽曲','公演別','着用記録']
 const roleNames=member?asIdol?[x.name]:parts(c):[]
 const sideRoles=member?Object.entries(db.stageRoles||{}).flatMap(([i,roles])=>roles.filter(([,n])=>roleNames.includes(n)).map(([role,n])=>({source:db.live[i],role,n,day:events.get(db.live[i][0]).day}))).sort((a,b)=>b.day.localeCompare(a.day)):[]
 const appearances=sideRoles.length?'<section class="panel sideRoles"><h2>歌唱集計外の参加</h2><p class="muted">ステージでの歌唱回数には含みません。</p>'+
  sideRoles.map(({source:r,role,n,day})=>'<article class="historyItem"><time>'+esc(day)+'</time> <b class="pill">'+esc(role)+'</b> '+esc(n)+'<div>'+showTrack(r[2],r)+'</div>'+showLink(r[0])+'</article>').join('')+'</section>':''
 const castRecords=member&&x.castRecords.length?'<section class="panel castRecords"><h2>キャストの参考記録</h2><p class="muted">このアイドルの歌唱記録には含めていません。</p>'+
 x.castRecords.map(r=>'<article class="historyItem"><time>'+esc(r.day)+'</time>'+covers.billingBadge(r.source)+'<div>'+showTrack(r.name,r.source)+' ・ '+esc(parts(c).filter(n=>r.people.includes(n)).join('、'))+'</div>'+showLink(r.source[0])+'</article>').join('')+'</section>':''
 if(member&&!asIdol&&parts(c).length>1){
  const castBreakdown=parts(c).map(n=>{
   const rows=performers.get(n)||[]
   const dates=rows.map(attDay).filter(Boolean).sort()
   return {n,rows,first:dates[0],last:dates.at(-1)}
  }).sort((a,b)=>(a.first||'').localeCompare(b.first||''))
  historyCards='<section class="castBreakdown"><b>歴代担当の参加履歴　合計 '+crew.length+'件</b>'+castBreakdown.map(({n,rows,first,last})=>'<a href="'+toCast(n)+'"><strong>'+esc(n)+'　'+rows.length+'件</strong><small>登録期間　'+(first?esc(first+' 〜 '+last):'記録なし')+'</small></a>').join('')+'<small>出演予定・欠席などを含む登録期間です。</small></section>'
 }
 if(!member){
  const family=n=>norm(n).replace(/\((?:ライブt)?アレンジver\.?\)$/i,'')
  const relative=list.costume.filter(v=>v!==x&&family(v.name)===family(x.name))
  if(relative.length)heading+='<nav class="outfitFamily" aria-label="関連する衣装"><span>関連衣装</span>'+relative.map(v=>'<a href="'+href(k,v)+'">'+esc(v.name)+' · '+v.rows.length+'件 ›</a>').join('')+'</nav>'
 }
 if(member)heading+=castRelationLinks(parts(c))+cardBrowser.memberLinks(x.name)
 else heading+=wardrobePosts.entry(x.name)+cardBrowser.linksFor(x.name)
 main.innerHTML=heading+xPosts(k,x.name)+tabFrame
 if(member){
  const changeCredit=(value,focus)=>{
   if(value==='idol')remember({castChoice:chosen})
   else if(asIdol&&!value)value=previous
   if(value)params.set('credit',value);else params.delete('credit')
   rememberQuery(params)
   const top=scrollY
   render();archive.decorate()
   window.scrollTo({top,behavior:'instant'})
   $(focus)?.focus({preventScroll:true})
  }
  for(const b of main.querySelectorAll('[data-credit]'))b.onclick=()=>{
   if(b.getAttribute('aria-pressed')==='true')return
   changeCredit(b.dataset.credit,'.profileCredits [aria-pressed=true]')
  }
  if($('#actorChoice'))$('#actorChoice').onchange=e=>changeCredit(e.target.value,'#actorChoice')
 }
 function rec(r){return '<article class="historyItem" data-track="'+esc(trackName(r))+'"><time>'+esc(r.day)+'</time>'+showTrack(r.name,r.source)+showLink(r.source[0])+(member?'':wearerLine([assigned.get(r)],wearer))+'</article>'}
 const wearers=new Map(),assigned=new Map()
 if(!member){
 for(const r of live)assigned.set(r,costumeAssignments(r.source).get(x.name))
 for(const [idol,casts] of db.people)for(const cast of [...parts(casts),idol]){
 const rows=live.filter(r=>assigned.get(r).names.includes(cast))
 if(rows.length)wearers.set(cast,{idol,rows})
 }
 }
 let wearer=wearers.has(history.state?.wearer)?history.state.wearer:''
 let trackQuery=history.state?.wearQuery||'',showQuery=history.state?.wearShow||''
 const filteredWear=()=>wearer?wearers.get(wearer).rows:x.rows
 const credits=new Map()
 function trackTerms(n){
  if(!credits.has(n))credits.set(n,[n,...(byTitle.get(n)?.aliases||[]),...(stageAliases.get(n)||[])].join('|'))
  return credits.get(n)
 }
 const matchesTrack=n=>matches({text:trackTerms(n)},trackQuery)
 function wearerOptions(){
  return '<label class="wearer">着用者で絞り込む<select id="wearer"><option value="">全員・着用者未特定を含む</option>'+[false,true].map(isIdol=>{
   const group=[...wearers].filter(([n])=>idolNames.has(n)===isIdol)
   if(!group.length)return ''
   return '<optgroup label="'+(isIdol?'アイドル名義':'キャスト名義')+'">'+group.map(([n,v])=>'<option value="'+esc(n)+'" '+(wearer===n?'selected':'')+'>'+esc(n+(isIdol?'（アイドル）':'（'+v.idol+'）')+'　'+v.rows.length+'件')+'</option>').join('')+'</optgroup>'
  }).join('')+'</select></label><p class="muted">'+(wearer?esc(wearer)+'の着用回に絞り、同じ衣装の人も表示しています。':'')+'5.5周年はユニット別の割り当て、ほかは歌唱者・衣装の記録から推定。アイドル名義はキャストと別に集計します。</p>'
 }
 function trackFilter(count,unit){
  return '<div class="trackFilter"><input type="search" id="profileQuery" aria-label="曲名で絞り込む" value="'+esc(trackQuery)+'" placeholder="曲名で絞り込む"><span id="matchedTracks" aria-live="polite">'+count+unit+'</span></div>'
 }
 function wearRecords(){
  const rows=filteredWear()
  return wearerOptions()+trackFilter(rows.length,'件')+compactList(rows,rec)+'<p id="noTracks" hidden>一致する着用記録がありません。</p>'
 }
 const songRows=()=>{
 const live=filteredWear().filter(r=>!isTalk(r.name))
 const tracks=tally(live.map(trackName))
 const choice=member?'':wearerOptions()
 if(!tracks.length)return choice+'<p>'+(!member&&filteredWear().length?'トークのみの着用です。「着用記録」で公演を確認できます。':'歌唱記録はありません。')+'</p>'
 const records=new Map()
 for(const r of live)bucket(records,trackName(r),r)
 return choice+trackFilter(tracks.length,'曲')+
 '<div class="profileTracks wearTracks">'+tracks.map(([n,num])=>{
 const shorts=records.get(n).filter(isShort).length, silent=records.get(n).filter(r=>noVocal(r.name)).length
 const historyLabel=member?'披露履歴':'着用履歴'
 const people=member?'':wearerLine(records.get(n).map(r=>assigned.get(r)),wearer)
 return '<article><div class="trackLine">'+link('song',n)+(shorts?'<small class="shortCount">うちショート '+shorts+'回'+(silent?'（歌唱なし '+silent+'回）':'')+'</small>':'')+'<b>'+num+'回</b><time>最終 '+esc(records.get(n)[0].day)+'</time><button type="button" data-worn="'+esc(n)+'" aria-haspopup="dialog" aria-label="'+esc(n)+'の'+historyLabel+'">履歴 ›</button></div>'+people+'</article>'
 }).join('')+'</div><p id="noTracks" hidden>一致する曲がありません。</p>'
 }
 const dialog=document.createElement('dialog')
 dialog.className='wearHistory'
 dialog.setAttribute('aria-labelledby','wearTitle')
 main.append(dialog)
 $('#tabBody').onclick=e=>{
 const pick=e.target.closest('[data-wearer]')
 if(pick&&wearers.has(pick.dataset.wearer)){
  wearer=wearer===pick.dataset.wearer?'':pick.dataset.wearer
  remember({wearer})
  const tab=$('#tabMenu [aria-pressed=true]')
  const target=tab.dataset.tab==='0'?$('#tabMenu [data-tab="1"]'):tab
  target.click()
  $('#wearer')?.focus({preventScroll:true})
  $('#wearer')?.scrollIntoView({block:'center'})
  return
 }
 const btn=e.target.closest('[data-worn]')
 if(!btn)return
 const song=btn.dataset.worn,cast=$('#wearer')?.value
 const rows=(cast?wearers.get(cast).rows:live).filter(r=>trackName(r)===song)
 const subject=member?(asIdol?x.name+'（アイドル名義）':parts(c).join('・'))+' ・ 披露履歴':(cast||'全員・着用者未特定を含む')+' ・ 着用履歴'
 dialog.innerHTML='<div class="wearHead"><h2 id="wearTitle">'+esc(song)+'</h2><form method="dialog"><button>閉じる</button></form><small>'+esc(subject)+' '+rows.length+'回</small></div>'+rows.map(r=>{
 const name=r.source[0],short=name.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'')
 const edition=renditionBase(vocalTitle(r.name))
 return '<a href="'+href('event',events.get(name))+'"><time>'+esc(r.day)+(performanceNote(r)?' ・ '+esc(performanceNote(r)):'')+'</time><span>'+esc(short)+'</span>'+(norm(edition)!==norm(song)?'<small>'+esc(edition)+'</small>':'')+(member?'':wearerLine([assigned.get(r)],cast,true))+'</a>'
 }).join('')
 dialog.dataset.song=song
 dialog.showModal()
 dialog.scrollTop=0
 }
 $('#tabBody').oninput=e=>{
 if(e.target.id==='wearer'){
  wearer=e.target.value;remember({wearer})
  $('#tabMenu [aria-pressed=true]').click()
  $('#wearer')?.focus({preventScroll:true})
  return
 }
 if(e.target.id==='showQuery'){
 showQuery=e.target.value;remember({wearShow:showQuery})
 let total=0
 for(const el of main.querySelectorAll('.showList article')){
 const show=events.get(shows[Number(el.dataset.index)])
   const common=[show.name,show.day,show.venue,show.venueSearch,show.family,...(show.topics||[])].join('|')
 let matched=0
 for(const a of el.querySelectorAll('.showSongs a')){
    a.hidden=(!member&&!matchesTrack(a.dataset.track))||!matches({text:common+'|'+a.textContent+'|'+trackTerms(a.dataset.track)},showQuery)
 if(!a.hidden)matched++
 }
 el.hidden=!matched
 if(matched)total++
 el.querySelector('.showHeading span').textContent=show.songCount?matched+'曲':'トークのみ'
 }
 $('#matchedShows').textContent=total+'公演'
 $('#noShows').hidden=total!==0
 return
 }
 if(e.target.id!=='profileQuery')return
 trackQuery=e.target.value;remember({wearQuery:trackQuery})
 if($('#showQuery')){$('#showQuery').dispatchEvent(new Event('input',{bubbles:true}));return}
 const records=!$('#tabBody .profileTracks')
 let total=0
 for(const el of main.querySelectorAll(records?'#tabBody .historyItem':'#tabBody .profileTracks article')){
 el.hidden=!matchesTrack(records?el.dataset.track:el.querySelector('.trackLine a').textContent)
 if(!el.hidden)total++
 }
 $('#matchedTracks').textContent=total+(records?'件':'曲')
 $('#noTracks').hidden=total!==0
 }
 function byShow(){
 if(!shows.length)return '<p>公演記録はありません。</p>'
 const grouped=new Map()
 for(const r of filteredWear())bucket(grouped,r.source[0],r)
 const filters=member?'':wearerOptions()+'<div class="trackFilter"><input type="search" id="profileQuery" aria-label="着用曲で絞り込む" value="'+esc(trackQuery)+'" placeholder="着用曲で絞り込む"></div>'
 return filters+'<div class="trackFilter"><input id="showQuery" type="search" aria-label="公演名・会場・曲名で検索" value="'+esc(showQuery)+'" placeholder="公演名・会場・曲名で検索"><span id="matchedShows">'+grouped.size+'公演</span></div><div class="showList">'+shows.map((name,i)=>{
 const show=events.get(name)
 if(!grouped.has(name))return ''
 const rows=grouped.get(name).sort((a,b)=>show.rows.indexOf(a.source)-show.rows.indexOf(b.source))
 const title=name.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'')
 const day=title.match(/\s+(DAY\s*\d+(?:\s*[昼夜]公演)?|[昼夜]公演|第[一二三四五六七八九十\d]+公演|\d+回目)$/i)
 const songs=rows.map(r=>'<a data-track="'+esc(trackName(r))+'" href="'+(isTalk(r.name)?href('event',show):url('song',trackName(r)))+'"><small>'+esc(setNumber(r.source))+'</small><span>'+esc(showTitle(r))+'</span>'+icon('next')+'</a>'+(member?'':wearerLine([assigned.get(r)],wearer))).join('')
 return '<article data-index="'+i+'"><div class="showHeading"><time>'+esc(show.day)+'</time>'+(day?'<b>'+esc(day[1])+'</b>':'')+'<span>'+(show.songCount?rows.length+'曲':'トークのみ')+'</span><a class="showFull" href="'+href('event',show)+'" aria-label="'+esc(name)+'の公演詳細"><strong>'+esc(day?title.slice(0,day.index):title)+'</strong>'+icon('next')+'</a><small>'+esc(show.venue||'会場未登録')+'</small></div><div class="showSongs">'+songs+'</div></article>'
 }).join('')+'</div><p id="noShows" hidden>一致する公演がありません。</p>'
 }
 const attendanceLinks=cls=>{
  if(!member)return ''
  const person=(name,label)=>'<a class="'+cls+'" href="'+toCast(name)+'">'+label+' →</a>'
  if(asIdol&&!performers.has(x.name))return ''
  return asIdol?person(x.name,'アイドル名義の公演履歴'):
   person(c,'キャスト参加履歴 '+crew.length+'件（欠席・予定を含む）')
 }
 const lead=live.filter(r=>isExercise(r.source))
 const exerciseNote=lead.length?' 283体操の準備運動も含みます。':''
 const explain=asIdol&&!live.length?'このアイドル名で登録された披露はありません。担当キャストの記録は「キャスト名義」で確認できます。':asIdol?'アイドル名が明記された記録です。同じステージに担当キャストも参加した場合、名義ごとに表示します。':notes[k]
 tabs(units,i=>{
  if(i===0){
   const metrics=[[tracks.length,'楽曲'],[shows.length,member?'披露公演':'着用公演'],[live.length,member?'披露記録':'着用記録']]
   if(member&&!asIdol)metrics.push([programs.length,'番組・ラジオ'])
   return '<div class="metrics">'+metrics.map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div>'+
    '<p class="muted">'+explain+(member?exerciseNote:'')+'</p>'+historyCards+
    (live.length?annual(live,member?'披露記録':'着用記録')+'<h2>よく披露された曲</h2>'+summaryBars(tracks.slice(0,5),'回')+
     '<h2>直近の'+(member?'披露':'着用')+'記録</h2>'+live.slice(0,3).map(rec).join(''):'<p>該当する記録はありません。</p>')+
    (member?(attendanceLinks('profileAtt')?'<p>'+attendanceLinks('profileAtt')+'</p>':'')+appearances+castRecords:'')
  }
  if(i===1)return asIdol&&!tracks.length?'<p>'+explain+'</p>':songRows()
  if(!member)return i===2?byShow():wearRecords()
  if(i===2)return attendanceLinks('jumpEvent')+(shows.length?'<h2>楽曲を披露した公演</h2>'+byShow():'<p>'+explain+'</p>')
  if(i===3)return (asIdol?'<p class="muted">番組の出演は担当キャストの記録です。</p>':'')+
   '<div class="quick">'+['radio','program'].map(t=>'<a href="#'+t+'?cast='+encodeURIComponent(c)+'">'+labels[t]+(t==='radio'?'本編 ':' ')+programs.filter(v=>v.kind===t&&!v.special).length+'件</a>').join('')+
   (specialCount?'<a href="#radio?tag=特別編&amp;cast='+encodeURIComponent(c)+'">シャニラジ特別編 '+specialCount+'件</a>':'')+'</div>'+
   compactList(programs,r=>row(r.day,'<a href="'+href(r.kind,r)+'">'+esc(r.name)+'</a>'))
 },member&&params.get('view')==='tracks'?1:0)
 // On return from an event, restore the particular history and its scroll position.
 if(history.state?.wornSong){
  const trigger=[...main.querySelectorAll('[data-worn]')].find(b=>b.dataset.worn===history.state.wornSong)
  if(trigger){
   trigger.click()
   dialog.scrollTop=history.state.wornScroll||0
  }
 }
 dialog.onclose=()=>{if(dialog.isConnected&&history.state?.wornSong)remember({wornSong:null,wornScroll:0})}
}
function rankingOrigin(x){
 const hash=window.history.state?.source?.hash||''
 if(hash.split('?')[0]!=='#rank')return ''
 const q=new URLSearchParams(hash.split('?')[1])
 const f=Object.fromEntries(q)
 f.rankSize=normalizeRankSize(f.rankSize)
 f.multi=Object.fromEntries(['rankKind','rankUnit','rankYear','person','family'].map(k=>[k,q.getAll(k)]))
 const item=ranked([x],f)[0]
 if(!item)return ''
 const fields=[f.rankSongs||'シャニマス楽曲のみ',...f.multi.rankKind,...f.multi.family,...f.multi.rankUnit,f.multi.person.join(f.logic?' ＋ ':' または '),...f.multi.rankYear.map(y=>y+'年'),f.rankSize,f.rankMembers,f.rankCover].filter(Boolean)
 const interval=item.suffix==='日'?' ・ '+f.sort+' '+item.score+'日':''
 return '<p class="rankingOrigin"><small>ランキングの条件</small><strong>'+esc(rankDay(f))+'まで　'+item.rows.length+'回</strong><span>最終 '+esc(item.last)+esc(interval)+'</span><span>'+esc(fields.join(' ／ '))+'</span></p>'
}
const jointBrandColors={'合同':'#db3879','シャイニーカラーズ':'#52bbed','765PRO ALLSTARS':'#f34f6d','シンデレラガールズ':'#2681c8','ミリオンライブ！':'#ffc30b','SideM':'#0fbe94','学園アイドルマスター':'#f39800'}
function jointAudioView(x,groups){
 const claimed=new Set()
 const opened=!!window.history.state?.otherBrands
 const castLine=names=>names.map(n=>'<span>'+esc(n)+'</span>').join('')
 function groupView(g){
  const label=g.brand==='合同'?(groups.length-1)+'ブランド合同版':g.brand
  const solos=Object.entries(g.solos||{})
  function listen(title,url){
   if(!url)return '<div class="editionLine"><span>'+esc(title)+'</span><small>CD収録</small></div>'
   const id=playerId(url)
   if(!id)return '<div class="editionLine"><span>'+esc(title)+'</span><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(label+' '+title)+' をApple Musicで見る">Apple Music ↗</a></div>'
   claimed.add(id)
   return player(url,title,x.name+'　'+label+'　'+title)
  }
  const heading='<div class="editionHeading"><h3>'+esc(label)+'</h3>'+outside(g.source,'CD情報')+'</div>'
  const names=g.credit?esc(g.credit):castLine(g.members)
  const recording=listen(g.credit?'合同音源':g.members.length+'人版',g.audio)
  const clips=(g.clips||[]).map(([t,v])=>listen(t,v)).join('')
  let soloRows=''
  if(solos.some(([,v])=>v)){
   soloRows='<div class="editionSolo">ソロ版'+outside(g.soloSource,'ソロ収録盤')+'</div>'+solos.map(([n,v])=>listen(n,v)).join('')
  }else if(solos.length){
   const twins=solos.some(([n])=>n==='双海亜美・真美')
   soloRows='<div class="editionSolo">ソロ版 '+solos.length+'音源'+(g.soloSource?outside(g.soloSource,'ソロ収録盤'):'<small>CD収録</small>')+'</div>'+
    '<div class="editionNames">'+(twins?'双海亜美・真美は2人で1音源':'上記の'+solos.length+'人がそれぞれ歌唱')+'</div>'
  }
  return '<section class="editionGroup" style="--edition:'+jointBrandColors[g.brand]+'">'+heading+'<div class="editionNames">'+names+'</div>'+recording+clips+soloRows+'</section>'
 }
 const views=groups.map(groupView)
 const supplements=groups.flatMap(g=>(g.supplements||[]).map(cd=>
  '<section class="editionGroup" style="--edition:'+jointBrandColors[g.brand]+'"><div class="editionHeading"><h3>'+esc(cd.label)+'</h3>'+outside(cd.source,'CD情報')+'</div><div class="editionSolo">'+esc(cd.detail)+'</div><div class="editionNames">'+castLine(cd.members)+'</div></section>')).join('')
 const more=x.media.filter(([,url])=>!claimed.has(playerId(url)))
 const extra=more.length?'<div class="editionClips">'+more.map(([t,v])=>player(v,t)).join('')+'</div>':''
 return '<div class="jointAudio"><div class="editionGrid">'+views.slice(0,2).join('')+'</div>'+
  '<button type="button" class="editionToggle" aria-controls="otherBrandAudio" aria-expanded="'+opened+'"><span>'+(opened?'他ブランドの音源を閉じる':'他ブランドの音源を見る')+'</span><small>'+(groups.length-2)+'ブランド</small></button>'+
  '<div id="otherBrandAudio" class="editionGrid"'+(opened?'':' hidden')+'>'+views.slice(2).join('')+supplements+'</div>'+extra+
  '<p>▶ はこのページで再生できます。Apple Musicは曲別ページを開きます。サブスク対象外の音源もあります。</p></div>'
}
// Keep games with a closed service visible. A missing entry is never a negative.
const jointGameList=[
 ['prism','シャニソン','Song for Prism'],
 ['enza','enza版','シャニマス'],
 ['deresute','デレステ','スターライトステージ'],
 ['theater','ミリシタ','シアターデイズ'],
 ['starlit','スタマス','スターリットシーズン'],
 ['tours','ツアマス','アイドルマスター TOURS'],
 ['gakuen','学マス','学園アイドルマスター'],
 ['stage','エムステ','SideM LIVE ON ST@GE!','2021-08-31'],
 ['growing','サイスタ','SideM GROWING STARS','2023-07-31'],
 ['poplinks','ポプマス','ポップリンクス','2022-07-21'],
 ['mobam','モバM','SideM（Mobage）','2023-01-05'],
 ['mobacg','モバマス','シンデレラガールズ（Mobage）','2023-03-30'],
 ['spot','デレスポ','スターライトスポット','2025-08-21']
]
const crossGameSongs=db.library.filter(s=>s.jointGames)
for(const [id,label] of [['all','他ゲーム収録（掲載分）'],...jointGameList.filter(([id])=>!['enza','prism'].includes(id))]){
 const titles=new Set(crossGameSongs.filter(s=>id==='all'||s.jointGames[id]).map(s=>s.title))
 if(titles.size)crossGameFilters.set(id==='all'?label:label+'収録',{id,label,titles})
}
function moreGameSongs(records){
 const links=[...crossGameFilters].filter(([,f])=>records[f.id]||f.id==='all').map(([label,f])=>
  '<a href="#song?'+esc(new URLSearchParams({game:label}))+'">'+esc(f.id==='all'?'他ゲーム全体':f.label)+' <b>'+f.titles.size+'曲</b> ›</a>')
 return '<nav class="gameRelated" aria-label="ゲームから楽曲を探す"><strong>ゲームから楽曲を探す</strong><div>'+links.join('')+'</div><small>このサイトで収録を確認した楽曲が対象です。</small></nav>'
}
function gameSongList(items,filter){
 // Preserve the requested song order, but do not split a short result into
 // a separate block for every album. Always distinguish the two dates.
 const rows=items.map(x=>{
  const rec=byTitle.get(x.editionPage||x.name).jointGames
  const entries=jointGameList.filter(([id])=>rec[id]&&(filter.id==='all'?!['prism','enza'].includes(id):id===filter.id))
  const detail=entries.map(([id,short])=>{
   const [kind,day]=rec[id]
   return '<span><b>'+esc(short)+'</b> '+esc(kind)+' <time datetime="'+esc(day)+'">'+esc(date(day))+'</time></span>'
  }).join('')||'<span>シリーズ外の収録あり ›</span>'
  const label=x.display||x.name
  const singers=listedSingers(x)
  return '<a class="gameSongHit" style="'+(x.unitStyle||'')+'" href="'+href('song',x)+'"><span><b>'+esc(label)+'</b>'+(singers?'<small>'+esc(singers)+'</small>':'')+'</span><span class="gameSongDates">'+detail+'</span>'+icon('next')+'</a>'
 })
 $('#results').className=''
 $('#results').innerHTML='<div class="gameSongList"><div class="gameSongHeading"><b>楽曲</b><b>収録ゲーム・実装日</b></div>'+rows.join('')+'</div>'
 $('#more').hidden=true
}
function externalGameSection(games){
 if(!games?.length)return ''
 const dated=(label,day,link,text)=>'<div class="outsideDate"><span>'+label+' <time datetime="'+esc(day)+'">'+esc(date(day))+'</time></span>'+outside(link,text)+'</div>'
 const items=games.map(g=>{
  const state=g.until?'<strong>プレイ終了</strong>':''
  const first=g.day?dated('追加',g.day,g.source,'追加情報'):'<p>追加日未確認</p>'
  const last=g.until?dated('終了',g.until,g.endSource,'終了告知'):
   g.listedOn?dated('掲載確認',g.listedOn,g.listing,g.edition==='PS4'?'配信ページ':'公式曲目'):outside(g.source,'収録情報')
  return '<li><div class="outsideTitle"><b>'+esc(g.title)+'</b><span>'+esc(g.edition)+'</span>'+state+'</div>'+
   (g.note?'<p>'+esc(g.note)+'</p>':'')+first+last+'</li>'
 }).join('')
 return '<section class="outsideGames" aria-label="シリーズ外のゲーム"><h3>シリーズ外のゲーム</h3><ul>'+items+'</ul></section>'
}
function jointGameView(x,compare){
 const initial=s=>s.recordings.map(r=>r.sortDate).filter(Boolean).sort()[0]||'9999'
 const songs=crossGameSongs.filter(s=>s.gameComparison).sort((a,b)=>initial(a).localeCompare(initial(b)))
 const current=byTitle.get(x.name)
 if(!current.gameComparison)compare=false
 const records=current.jointGames
 const confirmed=jointGameList.filter(([id])=>records[id])
 const gameLabel=([id,short,long,end])=>'<span title="'+esc(long)+'">'+esc(short)+'</span>'+(end?'<small title="'+esc(date(end))+' サービス終了">終了</small>':'')
 const badge=kind=>'<span class="gameType" data-kind="'+esc(kind)+'">'+esc(kind)+'</span>'
 const selector=current.gameComparison?'<div class="jointSwitch" role="group" aria-label="ゲーム実装の表示"><button data-compare="0" aria-pressed="'+!compare+'">この曲の実装</button><button data-compare="1" aria-pressed="'+compare+'">合同'+songs.length+'曲を比較</button></div>':''
 const caption='<p class="jointNote">「終了」はサービス終了済みの作品です。実装を確認できない場合は「未確認」としています。</p>'
 if(compare){
  const titles=songs.map(s=>{
   const text=s.title.split('（')[0]
   const name=esc(text).replace('なんどでも笑おう','なんど<wbr>でも<wbr>笑おう').replace('GR@TITUDE','GR@<wbr>TI<wbr class="narrowBreak">TUDE').replace('POPLINKS TUNE!!!!!','POP<wbr>LINKS TUNE<span class="gameFullPunct">!!!!!</span>').replace('VOY@GER','VOY@<wbr>GER').replace('→→→SP','<span class="arrows">→→→</span><wbr>SP')
   const link='<a href="'+url('song',s.title)+'?view=games"'+(s===current?' data-current-game':'')+' title="'+esc(s.title)+'" aria-label="'+esc(s.title)+'の実装状況"><span>'+name+'</span></a>'
   return '<th scope="col"'+(s===current?' class="chosen"':'')+'>'+link+'</th>'
  }).join('')
  const rows=jointGameList.map(game=>{
   const cells=songs.map(s=>{
    const entry=s.jointGames[game[0]]
    return '<td'+(s===current?' class="chosen"':'')+'>'+(entry?badge(entry[0]):'<span class="noRecord" aria-label="未確認">—</span>')+'</td>'
   }).join('')
   return '<tr><th scope="row">'+gameLabel(game)+'</th>'+cells+'</tr>'
  }).join('')
  return '<div class="jointGames">'+selector+'<p class="jointNote">曲名から実装日・収録内容へ。— は未確認です。</p>'+
   '<table class="jointMatrix" aria-label="ブランド合同曲のゲーム別実装"><thead><tr><th scope="col">ゲーム</th>'+titles+'</tr></thead><tbody>'+rows+'</tbody></table>'+caption+moreGameSongs(records)+'</div>'
 }
 const rows=confirmed.map(game=>{
  const [id,,long,end]=game,[kind,day,note,source]=records[id]
  const receipt=source?outside(source,'出典'):id==='prism'?'<a href="#prism?'+esc(new URLSearchParams({q:x.name,exact:'1',layout:'曲ごとの表'}))+'">実装一覧 ›</a>':''
  return '<tr><th scope="row">'+gameLabel(game)+'<span class="gameFull">'+esc(long)+'</span></th><td><div class="gameWhen">'+badge(kind)+'<time datetime="'+esc(day)+'">'+esc(date(day))+'</time>'+receipt+'</div><div class="gameNote">'+esc(note)+'</div>'+(end?'<div class="gameEnd">'+esc(date(end))+' サービス終了</div>':'')+'</td></tr>'
 }).join('')
 const unknown=jointGameList.filter(([id])=>!records[id])
 return '<div class="jointGames">'+selector+'<p class="gameTitle">'+esc(x.name)+'<small>アイマスシリーズ '+confirmed.length+'作品に収録</small></p>'+
  (rows?'<table class="jointBySong" aria-label="ゲーム別の実装日と内容"><thead><tr><th scope="col">ゲーム</th><th scope="col">実装日・内容</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+
  externalGameSection(current.externalGames)+
  (unknown.length?'<div class="noGameList"><b>実装未確認</b>'+unknown.map(game=>'<span>'+gameLabel(game)+'</span>').join('')+'</div>':'')+
  moreGameSongs(records)+'<p class="jointNote">譜面はリズムゲームで遊べる曲、選曲はライブに設定できる曲です。'+(records.enza?'enza版は楽曲試聴の追加日を表示しています。':'')+'</p>'+caption+'</div>'
}
function songView(x){
 const build=document.createElement('div')
 build.innerHTML=songBody(x)
 const media=build.querySelector('.media')
 if(media)media.remove()
 const joint=byTitle.get(x.name)?.jointAudio
 const history=covers.historyFor(x.name)
 const filtered=history.filter(covers.included),used=filtered.length
 const delta=history.length-used
 const credits=creditsFor(x)
 const reason=[x.originalTrack||relatedTracks.has(x)?'別バージョンを含む':'',delta?'設定で'+delta+'回除外':''].filter(Boolean)
 const rankTrack=x.originalTrack||x
 const rankLink='#rank?'+(rankTrack.category==='オリジナル'?'':'rankSongs=すべての楽曲&amp;')+'q='+encodeURIComponent(rankTrack.name)+'&amp;exact=1'
 const scope='<p class="scopeNote"><a href="#scope">'+(covers.scopeLabel()?'集計設定（変更中）':'集計設定')+'</a><span>'+(used?'全'+history.length+'回中 <a href="'+rankLink+'">'+used+'回を集計</a>':history.length?'全'+history.length+'回が集計対象外':'披露記録なし')+'</span>'+(reason.length?'<span>'+reason.join('・')+'</span>':'')+'</p>'
 // Only offer a matching destination, using the actual song rather than a keyword.
 const prismTitle=prismByTitle.has(x.name)?x.name:x.originalTrack?.name
 const links=[]
 if(prismByTitle.has(prismTitle))links.push('<a href="#prism?'+esc(new URLSearchParams({q:prismTitle,exact:'1',layout:'曲ごとの表'}))+'">'+(prismTitle===x.name?'シャニソン':'原曲のシャニソン')+'</a>')
 if(history.length)links.push('<a href="#covers?'+esc(new URLSearchParams({track:history[0].s}))+'">カバー・合同曲</a>')
 links.push(...livePicks.songLinks(rankTrack,history))
 const related=links.length?'<div class="quick songRelated">'+links.join('')+'</div>':''
 main.innerHTML='<a href="#song">← 楽曲一覧</a><h1>'+esc(x.name)+'</h1>'+rankingOrigin(x)+credits.original+'<div class="songMetrics">'+[[x.category==='外部'?'収録盤発売日':'発売日',x.day||'—'],['初披露',filtered.at(-1)?.day||'—'],['最終披露',filtered[0]?.day||'—'],['共通設定の披露回数',used+'回']].map(([t,v])=>'<div><small>'+t+'</small><b>'+esc(v)+'</b></div>').join('')+'</div>'+scope+liveCostumePoll.song(x.name)+tabFrame+related
 const view=new URLSearchParams(location.hash.split('?')[1]).get('view')
 const hasGames=!!byTitle.get(x.name)?.jointGames
 const names=['楽曲情報','披露履歴','音源・映像']
 if(hasGames)names.push('ゲーム実装')
 tabs(names,i=>{
 if(i===0)return credits.other+versionLinks(x)+build.innerHTML
 if(i===3&&hasGames)return jointGameView(x,!!window.history.state?.gameCompare)
 if(i===2&&joint)return jointAudioView(x,joint)+xPosts('song',x.name)
 if(i===2)return xPosts('song',x.name)+(media?'<section class="panel media"><div class="mediaHeading"><div class="mediaCount">全'+media.querySelectorAll('.clip').length+'件</div></div>'+[...media.querySelectorAll('.clip')].map(el=>el.outerHTML).join('')+'</section>':'YouTube動画は未登録です。')
 return covers.historyView(x.name,window.history.state?.vocal)
 },view==='audio'?2:hasGames&&view==='games'?3:0)
 if(hasGames)$('#tabMenu').addEventListener('click',e=>{
  if(e.target.closest('[data-tab]')&&$('#tabBody').getBoundingClientRect().top<$('#tabMenu').offsetHeight)
   $('#tabBody').scrollIntoView({block:'start',behavior:'instant'})
 })
 $('#tabBody').onclick=e=>{
 const comparison=e.target.closest('.jointSwitch [data-compare],[data-current-game]')
 if(comparison){
  e.preventDefault()
  const gameCompare=comparison.dataset.compare==='1'
  remember({gameCompare})
  $('#tabBody').innerHTML=jointGameView(x,gameCompare)
  $('.jointSwitch [aria-pressed=true]').focus({preventScroll:true})
  return
 }
 const toggle=e.target.closest('.editionToggle')
 if(toggle){
  const panel=$('#otherBrandAudio'),open=panel.hidden
  if(!open)panel.querySelector('[data-play][aria-expanded=true]')?.click()
  panel.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  toggle.querySelector('span').textContent=open?'他ブランドの音源を閉じる':'他ブランドの音源を見る'
  remember({otherBrands:open})
  if(open&&toggle.getBoundingClientRect().bottom>window.innerHeight-220)toggle.scrollIntoView({block:'start'})
  return
 }
 const disclosure=e.target.closest('.showMoreCast')
 if(disclosure){
  disclosure.setAttribute('aria-expanded',String(disclosure.getAttribute('aria-expanded')!=='true'))
  return
 }
 const btn=e.target.closest('[data-vocal]')
 if(btn){
  remember({vocal:btn.dataset.vocal})
  $('#tabBody').innerHTML=covers.historyView(x.name,btn.dataset.vocal)
  $('.vocalChoice [aria-pressed=true]')?.focus({preventScroll:true})
 }
 }
}

function rankNames(value){
 return unique(parts(value).map(n=>n.replace(/（先導）$/,'').replace(/^田中有紀その他$/,'田中有紀')))
}
const rankUnits=unique([...db.people.map(r=>r[2]),...db.live.flatMap(r=>parts(r[5]))]).filter(n=>!['その他','全員','全員歌唱','混合','ソロ','企画パフォーマンス','芹沢あさひその他'].includes(n)&&!db.people.some(r=>r[0]===n))
function rankDay(f){
 const date=(f.until||'').replaceAll('-','/')
 return /^\d{4}\/\d{2}\/\d{2}$/.test(date)&&date<=jpDay()?date:jpDay()
}
function rankFilterSummary(f,multi,update){
 const chips=$('#chips')
 const clear=(field,blocked=[])=>{
 const picker=multi.pickers.get(field)
 if(picker)picker.set(picker.values().filter(t=>!blocked.includes(t)))
 else $('#'+field).value=field==='until'?$('#until').max:''
 update()
 }
 const entries=['rankSongs','rankSize','rankMembers','rankCover','logic'].filter(id=>f[id])
 if(rankDay(f)!==jpDay())entries.push('until')
 for(const id of entries){
 const b=document.createElement('button')
 b.textContent=(id==='until'?rankDay(f)+'まで':id==='logic'?'全員（AND）':f[id])+' ×'
 b.onclick=()=>clear(id)
 chips.append(b)
 }
 if(chips.childElementCount)chips.insertAdjacentHTML('afterbegin','<strong>今回の条件</strong>')
 const warnings=$('#rankWarnings')
 warnings.replaceChildren()
 const conflicts=covers.conflicts(f)
 for(const issue of conflicts){
 const row=document.createElement('div')
 row.innerHTML='<p>共通設定で「'+esc(issue.blocked.join('・'))+'」を除外しているため、この条件の記録を集計できません。</p><div class="quick"><button>今回の指定を外す</button><button>共通設定を見直す</button></div>'
 row.querySelector('button').onclick=()=>clear(issue.field,issue.blocked)
 row.querySelector('button:last-child').onclick=()=>{
 const panel=$('.coverScope')
 panel.open=true
 const target=[...panel.querySelectorAll('input')].find(c=>c.value===issue.blocked[0])
 if(target){const group=target.closest('details');if(group)group.open=true;target.focus();target.scrollIntoView({block:'center'})}
 }
 warnings.append(row)
 }
 if(f.multi.tag?.length===1&&f.multi.tag[0]==='披露記録なし'){
 warnings.insertAdjacentHTML('beforeend','<div><p>ランキングは披露がある曲のみを集計します。</p><a href="#song?scope=その他の楽曲も表示&amp;performance=披露記録なし">共通設定で披露記録のない楽曲を見る →</a></div>')
 }
 warnings.hidden=!warnings.childElementCount
}
function ranked(items,f){
 const m=f.multi,mode=f.sort||'披露回数順',today=rankDay(f)
 const days=(a,b)=>(Date.parse(b.replaceAll('/','-'))-Date.parse(a.replaceAll('/','-')))/86400000
 const a=[]
 for(const x of items){
 if(x.name==='トークのみ')continue
 if(!f.rankSongs&&x.category!=='オリジナル')continue
 if(f.rankSongs==='未分類のみ'&&x.category!=='未分類')continue
 if(f.rankSongs==='ブランド合同曲のみ'&&x.category!=='ブランド合同')continue
 if(f.rankSongs==='他作品の楽曲のみ'&&x.category!=='外部')continue
 const rows=covers.ranking(x,f).filter(r=>(!m.rankKind?.length||singerMatch(events.get(r[0])?.kinds||['外部'],m.rankKind))&&r[1]&&r[1]<=today&&singerMatch(parts(r[4]),m.rankUnit||[])&&compareNames(rankNames(r[3]),m.person,f.logic)&&singerMatch([r[1].slice(0,4)],m.rankYear||[])&&(!m.family?.length||m.family.includes(family(r[0]))))
 if(!rows.length)continue
 const dates=rows.map(r=>r[1]).filter(d=>/^\d{4}\/\d{2}\/\d{2}$/.test(d)&&d<=today&&Number.isFinite(days(d,today))).sort()
 const last=dates.at(-1),shows=new Set(rows.map(r=>r[0])).size
 let score=rows.length,suffix='回',from='',to=''
 if(mode==='最終披露が新しい順'){if(!last)continue;score=Number(last.replaceAll('/',''));suffix='日付'}
 if(mode==='公演数順'){score=shows;suffix='公演'}
 if(mode==='最終披露から長い順'){if(!last)continue;from=last;to=today}
 if(mode==='直近2回の披露間隔が長い順'||mode==='過去最長の披露間隔順'){
 if(dates.length<2)continue
 from=dates.at(-2);to=last
 if(mode==='過去最長の披露間隔順')for(let i=1;i<dates.length;i++)if(days(dates[i-1],dates[i])>days(from,to)){from=dates[i-1];to=dates[i]}
 }
 if(from){score=days(from,to);suffix='日'}
 const rankFacts=[suffix==='回'?shows+'公演':rows.length+'回']
 if(suffix==='日付')rankFacts.push(shortDisc(rows.find(r=>r[1]===last)[0]))
 else if(from&&mode!=='最終披露から長い順')rankFacts.push(from+' → '+to)
 else if(last)rankFacts.push('最終 '+last)
 if(last&&mode!=='最終披露から長い順')rankFacts.push('最終から'+days(last,today)+'日')
 const shorts=rows.filter(r=>r[5]==='ショート').length
 if(shorts)rankFacts.push('うちショート '+shorts+'回')
 const medleys=rows.filter(r=>r[5]==='メドレー').length
 if(medleys)rankFacts.push('メドレー '+medleys+'回')
 a.push({...x,rows,score,suffix,rankFacts,from,to,shows,last})
 }
 const dir=mode==='披露回数が少ない順'?1:-1
 a.sort((a,b)=>dir*(a.score-b.score)||b.rows.length-a.rows.length||a.name.localeCompare(b.name,'ja'))
 const max=Math.max(1,...a.map(x=>x.score))
 let rank=0
 a.forEach((x,i)=>{if(!i||x.score!==a[i-1].score)rank=i+1;x.place=rank;x.tied=a[i-1]?.score===x.score||a[i+1]?.score===x.score;x.max=max})
 return a
}
const multiViews=['song','album','event','creator','links','costume','video','bonus']
const groupModes={radio:['放送年','ユニット'],event:['開催年','公演シリーズ'],album:['シリーズ'],program:['配信シリーズ','番組分類','放送年'],links:['動画の種類'],costume:['ユニット','衣装シリーズ'],prism:['シリーズ','ユニット']}
const externalSeries=[
 [/KIMCHIKURA/i,'KIMCHIKURA'],[/リスアニ|LISANI/i,'リスアニ'],[/Animelo Summer Live|ANISAMA|アニサマ/i,'アニサマ'],[/TOKYO IDOL FESTIVAL/i,'TIF'],
 [/ランティス祭り/,'ランティス祭り'],[/TGS\d/,'東京ゲームショウ'],[/SONGS OF TOKYO/i,'SONGS OF TOKYO'],[/xR ARTISTS SUPER FES/i,'xR ARTISTS SUPER FES'],[/CDTVライブ/,'CDTVライブ！ライブ！フェスティバル'],[/京 Premium Live/i,'京 Premium Live'],[/JOYNT POPS/,'JOYNT POPS'],[/KENPROCK/,'KENPROCK Festival'],[/BILIBILI MACRO LINK/i,'BILIBILI MACRO LINK'],[/ナガノアニエラ/,'ナガノアニエラフェスタ'],[/IDO ACG EXPO/,'IDO ACG EXPO'],[/ACG Matsuri/,'ACG Matsuri'],[/Lantis DAYZ/,'Lantis DAYZ'],[/Animethon/,'Animethon'],[/MUSIC ON THE RADIO/,'MUSIC ON THE RADIO'],[/Shiny Party/,'Shiny Party']
]
const seriesMatches=n=>externalSeries.filter(([re])=>re.test(n)).map(([,tag])=>tag)
function family(n){
 const ext=seriesMatches(n)
 if(ext.length)return ext.join(' × ')
 if(/Blu-ray/i.test(n))return 'Blu-ray記念・特典イベント'
 if(/開催直前スペシャル配信/.test(n))return '開催直前配信'
 const specific=[[/7th UNITLIVE TOUR/i,'7th 円環'],[/7th LIVE TOUR/i,'7th 螺旋'],[/liminal;marginal;eternal/,'liminal;marginal;eternal'],[/Performance Uka,/,'Uka'],[/M@STER EXPO LIVE SHOWCASE/,'M@STER EXPO'],[/M@STERS OF IDOL WORLD/i,'MOIW'],[/MUSIC SCENE/,'MUSIC SCENE'],[/SETSUNA BEAT/,'SETSUNA BEAT'],[/MUGEN BEAT/,'MUGEN BEAT'],[/Veil of Order/,'騎士団のヴェール'],[/S\/N-GUL4R1TY/,'S/N-GUL4R1TY'],[/WING COLLECTION/,'WING COLLECTION'],[/SE@SONAL WINTER/,'SE@SONAL WINTER'],[/我儘なまま/,'我儘なまま'],[/Master ShowPiece/,'Master ShowPiece'],[/SPARKLE SHOWDOWN/,'SPARKLE SHOWDOWN'],[/Over the prism/,'Over the prism'],[/異次元フェス .*歌合戦/,'異次元フェス']]
 const found=specific.find(([re])=>re.test(n))
 if(found)return found[1]
 const title=n.replace(/^THE IDOLM@STER SHINY COLORS\s*/i,'').replace(/\s*(?:Blu[- ]?ray.*|DAY\s*\d.*|第[一二三四五六七八九十\d]+公演.*|[昼夜]公演.*)$/i,'').trim()
 const shared=title.match(/^(IDOL WORLD SUPER FESTIVAL \d{4}|283 Production XXXX Performance .*?S\/N-GUL4R1TY|283 Production MUSICAL Performance .*?Veil of Order|.*?発売記念イベント)(?=\s|$)/i)
 if(shared&&!/発売記念/.test(shared[0]))return shared[0]
 const tour=title.match(/^(?:7th\s*(?:UNIT)?LIVE\s*TOUR|∞th\s*LIVE|10-1th\s*LIVE|THE IDOLM@STER M@STERS OF IDOL WORLD\s*!!!!!?\s*\d{4})/i)
 if(tour)return tour[0].replace(/\s+/g,' ')
 const record=title.match(/(?:BRILLI@NT WING|FR@GMENT WING|GR@DATE WING|L@YERED WING|PANOR@MA WING|COLORFUL FE@THERS|HOPEFUL FE@THERS|AXE8|CANVAS|ECHOES|Song for Prism)/i)
 return record?.[0]||title.match(/^(?:\d+(?:\.\d+)?(?:st|nd|rd|th)\s*(?:Anniversary\s*)?LIVE(?: TOUR)?)/i)?.[0]||title.replace(/\s*(?:第[一二三四五]回|[昼夜]の部)$/,'')||n
}
function showTopics(x){
 const n=x.name.replace(/^THE IDOLM@STER SHINY COLORS\s*/i,'')
 const tags=[],add=(test,t)=>{if(test)tags.push(t)}
 if(/SPARKLE SHOWDOWN/i.test(n))add(true,'対バン')
 if(x.kind==='キャストライブ'){
 add(/^(?:\d+(?:\.\d+)?(?:st|nd|rd|th)|∞th|10-1th)\s*(?:Anniversary\s*)?(?:UNIT)?LIVE/i.test(n),'周年')
 add(/\.5th/i.test(n),'ハーフ周年')
 add(/TOUR/i.test(n),'ツアー')
 add(/対バン/.test(n),'対バン')
 add(/SOLO/i.test(n),'ソロライブ')
 add(/UNIT\s*LIVE/i.test(n),'ユニットライブ')
 add(/感謝祭/.test(n),'感謝祭')
 add(/ORCHESTRA/i.test(n),'オーケストラ')
 add(/Over the prism/i.test(n),'アニメ')
 add(/PARTY/i.test(n),'パーティー')
 }
 if(x.kind==='外部'){
 tags.push(...seriesMatches(n))
 add(/近藤玲奈|いそべかりん|希水しお/.test(n),'キャスト個人イベント')
 add(x.rows.some(r=>performanceCredit(r)==='キャスト個人名義'),'キャスト個人名義')
 add(/KENPROCK/.test(n),'事務所イベント')
 add(/Shanghai|Beijing|SEOUL|ACG Matsuri/i.test(n),'海外公演')
 add(/公開録音|公開収録/.test(n),'公開収録')
 }
 if(x.kind==='合同'){
 add(/M@STERS OF IDOL WORLD/i.test(n),'MOIW')
 add(/異次元フェス/.test(n),'異次元フェス')
 add(/SPARKLE SHOWDOWN/.test(n),'SideM × シャニマス')
 add(/ORCHESTRA/i.test(n),'オーケストラ')
 }
 if(x.kind==='XR'){
 add(is283Performance(n),'283 Production LIVE Performance')
 add(/MUSICAL/i.test(n),'ミュージカル')
 add(/ORCHESTRA/i.test(n),'オーケストラ')
 }
 if(x.kind==='発売記念イベント')tags.push(family(x.name))
 add(/Blu-ray/i.test(n),'Blu-ray関連')
 add(/配信/.test(n),'配信イベント')
 return unique(tags)
}
for(const x of list.event){
 x.kind=x.tag.split('|')[0]
 x.family=family(x.name)
 x.topics=showTopics(x)
 x.kinds=[x.kind]
 if(x.topics.includes('オーケストラ')){
 x.text+=' '+norm('オケマス '+x.day.slice(0,4))
 if(/^THE IDOLM@STER (?:20th anniversary )?ORCHESTRA CONCERT/i.test(x.name)){
 x.kinds.push('合同')
 x.text+=' '+norm('合同オーケストラ 合同オケマス オケマス'+x.day.slice(0,4)+' '+x.rows.flatMap(r=>[r[2],r[3]]).join(' '))
 }
 }
 x.text+=' '+norm([x.day,x.kind,x.family,...x.topics].join(' '))
}
function rankGroup(x){
 if(x.kinds.includes('合同')||/M@STER EXPO|IDOL WORLD SUPER FESTIVAL|異次元フェス/.test(x.name))return '合同公演'
 if(x.kind==='外部')return '外部イベント'
 if(x.kind==='発売記念イベント')return '発売記念イベント'
 if(is283Performance(x.name))return '283 Production LIVE Performance'
 if(x.topics.includes('周年'))return '周年ライブ'
 return '単独ライブ・その他'
}
const rankGroups=new Map()
for(const group of ['周年ライブ','単独ライブ・その他','283 Production LIVE Performance','発売記念イベント','合同公演','外部イベント']){
 for(const x of list.event.filter(x=>x.rows.length&&rankGroup(x)===group).sort((a,b)=>b.day.localeCompare(a.day))){
 if(!rankGroups.has(x.family))rankGroups.set(x.family,group)
 }
}
function showTagLinks(x,compact=false){
 const links=[...x.kinds.map(t=>[t,'tag']),...x.topics.map(t=>[t,'topic'])]
 if(!x.topics.includes(x.family)&&list.event.some(y=>y!==x&&y.family===x.family))links.push([x.family,'family'])
 if(compact)links.shift()
 if(!links.length)return ''
 return '<div class="showLabels">'+links.map(([label,key])=>{
  const text=key==='family'&&label.length>18&&norm(x.name).includes(norm(label))?'同じシリーズを見る →':'#'+esc(label)
  return '<a href="#event?'+esc(new URLSearchParams({...label==='オーケストラ'?{}:{tag:x.kind},[key]:label}))+'" title="'+esc(label)+'">'+text+'</a>'
 }).join('')+'</div>'
}
function eventFilters(params,update,multi){
 const box=document.createElement('section')
 box.className='eventFilters'
 $('#eventTabs').after(box)
 const kinds=unique(['キャストライブ','外部','合同','XR','発売記念イベント','単独',...list.event.map(x=>x.kind)])
 let kind=params.get('tag')?.split('|')[0]||''
 const selected=new Set(params.getAll('topic'))
 let expanded=false
 const choice=(type,t,count,on)=>'<button style="'+(type==='kind'&&t?unitStyleForKind(t):'')+'" data-facet="'+type+'" value="'+esc(t)+'" aria-pressed="'+on+'">'+(type==='topic'?'#':'')+esc(t||'すべて')+' <small>'+count+'</small></button>'
 function paint(){
 const subset=list.event.filter(x=>!kind||x.kinds.includes(kind))
 const topics=unique(subset.flatMap(x=>x.topics))
 const count=t=>subset.filter(x=>x.topics.includes(t)).length
 const priority=['周年','ツアー','対バン','オーケストラ','ソロライブ','リスアニ','アニサマ','KIMCHIKURA','TIF']
 const score=t=>selected.has(t)?-2:priority.includes(t)?priority.indexOf(t):20
 topics.sort((a,b)=>score(a)-score(b)||count(b)-count(a))
 const shown=expanded?topics:topics.filter((t,i)=>i<4||selected.has(t))
 box.innerHTML='<label class="kindSelect">公演の種類<select>'+['',...kinds].map(t=>'<option value="'+esc(t)+'"'+(kind===t?' selected':'')+'>'+esc(t||'すべて')+'（'+list.event.filter(x=>!t||x.kinds.includes(t)).length+'）</option>').join('')+'</select></label><b>公演の種類</b><div>'+['',...kinds].map(t=>choice('kind',t,list.event.filter(x=>!t||x.kinds.includes(t)).length,kind===t)).join('')+'</div>'+
 (kind||selected.size?'<b>タグで絞る</b><div>'+shown.map(t=>choice('topic',t,count(t),selected.has(t))).join('')+(topics.length>4?'<button data-facet="expand" aria-expanded="'+expanded+'">'+(expanded?'閉じる':'ほか '+(topics.length-shown.length)+'件')+'</button>':'')+'</div>':'')
 box.querySelector('.kindSelect select').onchange=e=>{
  const button=[...box.querySelectorAll('[data-facet="kind"]')].find(btn=>btn.value===e.target.value)
  button?.click()
  box.querySelector('.kindSelect select').focus({preventScroll:true})
 }
 const picker=document.querySelector('[data-field="family"]')
 if(picker){
 const options=new Set(subset.map(x=>x.family))
 const search=picker.querySelector('input[type=search]')
 if(search)search.value=''
 for(const c of picker.querySelectorAll('input[type=checkbox]')){
 c.disabled=!options.has(c.value);c.parentElement.hidden=c.disabled
 }
 }
 }
 box.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.facet==='expand'){expanded=!expanded;paint();return}
 if(b.dataset.facet==='kind'){kind=b.value;selected.clear();expanded=false;multi.pickers.get('family')?.set([])}
 else if(selected.has(b.value))selected.delete(b.value);else selected.add(b.value)
 paint();update()
 box.querySelectorAll('button').forEach(el=>{if(el.dataset.facet===b.dataset.facet&&el.value===b.value)el.focus({preventScroll:true})})
 }
 paint()
 return {read(q){if(kind)q.set('tag',kind);for(const t of selected)q.append('topic',t)},accept(x){return (!kind||x.kinds.includes(kind))&&(!selected.size||x.topics.some(t=>selected.has(t)))}}
}

const shortDisc=s=>s.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'').replace(/^シャニマス初の対バンライブ 283PRODUCTION UNIT LIVE /,'')
const concertKey=n=>norm(shortDisc(n)).replace(/(?:day[12]|昼公演|夜公演)$/,'').replace(/[!〜~]/g,'')
const byConcertDay=(a,b)=>a.day.localeCompare(b.day)||a.name.localeCompare(b.name,'ja')
function bonusNote(b,e){
 const day=e.name.match(/DAY[12]/i)?.[0]
 const part=day&&b.content.includes('DAY1')&&b.content.includes('DAY2')?b.content.split('／').find(t=>t.includes(day)):''
 const series=!part&&/(DAY[12]|昼公演|夜公演)$/i.test(e.name)
 return [b.family?'ツアー共通特典':'',b.edition,part||[b.scope,b.content].join(' ・ '),series?'公演単位の情報（日程別の収録範囲は未確認）':''].filter(Boolean).join(' ／ ')
}
function discHasShow(d,x){
 if(!d.main||!/^キャストライブ/.test(x.tag)||!/DAY[12]/i.test(x.name))return false
 const key=n=>norm(n).replace(/^theidolm@stershinycolors/,'').replace(/[-"“”「」]/g,'')
 const product=key(d.title),name=key(x.name)
 if(product.includes('我儘なまま'))return /我儘なまま|5\.5thanniversarylive星が見上げた空/.test(name)
 if(!name.startsWith(product))return false
 if(d.main.includes('千秋楽'))return /day2夜公演/.test(name)
 return /DAY1・DAY2/.test(d.main)
}
function discDates(prefix,input){
 const day=date(input||'')
 if(!/^\d{4}\/\d{2}\/\d{2}$/.test(day))return ''
 const [y,m,d]=day.split('/')
 const variants=['/','-','.'].flatMap(sep=>[[y,m,d].join(sep),[y,+m,+d].join(sep)])
 return [prefix,...variants,y+m+d,y+'年'+Number(m)+'月'+Number(d)+'日'].join(' ')
}
for(const x of list.video){
 const disc=products[+x.id]
 x.releaseSearch=discDates('発売日',x.day)
 x.text+=norm(x.releaseSearch)
 const mainShows=list.event.filter(e=>discHasShow(disc,e))
 x.mainShows=mainShows
 x.videoShows=[]
 if(disc.announced){
  x.videoShows=list.event.filter(e=>concertKey(e.name)===concertKey(disc.title)).sort(byConcertDay)
  for(const e of x.videoShows)(e.announcements??=[]).push(x)
  x.info=disc.announced+' 発表 ・ 発売日・収録内容は未確認'
  x.text+=norm(' '+x.info+' '+x.videoShows.map(e=>e.name+' '+discDates('公演日',e.day)).join(' '))
  x.body='<h2>関連公演のセトリ</h2><p class="muted">収録される日程は未確認です。</p>'+x.videoShows.map(e=>row(e.day,showLink(e.name))).join('')
 }
 x.text+=norm(mainShows.map(e=>e.name).join(' '))
 x.text+=norm(' '+disc.bonus.map(b=>b.edition+' '+b.scope).join(' ')+' '+disc.main)
 if(mainShows.length)x.body=row('本編の公演・セトリ',mainShows.map(e=>showLink(e.name)).join('<br>'))+x.body
 for(const e of list.event){
 const bonus=disc.bonus.find(b=>concertKey(b.event)===concertKey(e.name))
 const type=mainShows.includes(e)?'本編':bonus?'特典':''
 if(!type)continue
 x.videoShows.push(e)
 e.products??=[]
 const note=bonus?bonusNote(bonus,e):''
 e.products.push({type,disc:x,note})
 x.text+=norm(' '+e.name+' '+type+' '+note+' '+discDates('公演日',e.day))
 }

}
function videoCSV(items,rows){
 if(rows){
  const header=['収録区分','公演名','公演日','収録内容','対象の版','収録商品','商品発売日']
  return archive.csv([header,...rows.map(r=>[videoKind(r),r.title,r.shows.map(s=>s.day).join(' ／ '),!r.announced&&!r.bonus&&r.shows.length?'本編':r.desc,r.edition,r.discs.map(v=>v.name).join(' ／ '),r.discs.map(v=>v.day).join(' ／ ')])],'Blu-ray・特典映像（公演別）')
 }
 const header=['商品名','発売日','発売状況','本編','本編の公演名','特典収録','通常版','初回・特装版']
 archive.csv([header,...items.map(x=>{
  const d=products[+x.id]
  return [x.name,x.day,x.tag,d.main,x.mainShows.map(e=>e.name).join(' ／ '),d.bonus.map(b=>[b.event,b.scope,b.content,b.edition].filter(Boolean).join(' ・ ')).join(' ／ '),d.regular,d.edition]
 })],'Blu-ray・特典映像（商品別）')
}
const videoKind=r=>r.announced?'発売決定':r.bonus?'特典':'本編'
function creatorCSV(items){
 const header=['作家名','参加曲数',...roles.map(r=>r+'（曲数）')]
 archive.csv([header,...items.map(x=>[x.name,x.rows.length,...roles.map(r=>x.rows.filter(s=>authors.get(x.id).works.get(s).has(r)).length)])],'作家一覧')
}
function groupedView(k,items,mode){
 const map=new Map()
 for(const x of items){
 const keys=mode==='配信シリーズ'?[x.programSeries]:mode==='開催年'||mode==='放送年'?[year(x)?year(x)+'年':'日付未登録']:mode==='公演シリーズ'?[family(x.name)]:mode==='出演者'?x.people:mode==='衣装シリーズ'?[x.line]:mode==='ユニット'?(k==='prism'?x.people:[x.unit||'ユニット指定なし']):mode==='収録商品'?[x.info]:mode==='シリーズ'?[k==='album'?seriesHeading(x.disc):x.series||x.tag]:tags(k,x)
 for(const t of unique(keys).length?unique(keys):['未分類'])bucket(map,t,x)
 }
 const entries=[...map]
 if(k==='links'&&mode==='動画の種類'){
  const kinds=unique(list.links.map(x=>x.tag)).filter(t=>t!=='ラジオ予告')
  kinds.splice(kinds.indexOf('ラジオ切り抜き')+1,0,'ラジオ予告')
  entries.sort(([a],[b])=>kinds.indexOf(a)-kinds.indexOf(b))
 }
 if(mode==='出演者'||mode==='ユニット')entries.sort((a,b)=>a[0].localeCompare(b[0],'ja'))
 const box=$('#results');box.className='collection'

 if(multiViews.includes(k))changeView(blocks)
 box.innerHTML='<select id="jump" aria-label="グループに移動"><option value="">'+mode+'を選んで移動</option>'+entries.map(([t],i)=>'<option value="s'+i+'">'+esc(t)+'</option>').join('')+'</select>'+
 entries.map(([t,rows],i)=>'<section class="bundle" id="s'+i+'"><h2>'+esc(t)+' <small>'+rows.length+(k==='costume'?'着':'件')+'</small></h2><div class="'+(['radio','program'].includes(k)?'airList':'grid')+'">'+rows.map(x=>resultCard(k,x)).join('')+'</div></section>').join('')
 $('#jump').onchange=e=>{if(e.target.value){document.getElementById(e.target.value).scrollIntoView();e.target.value=''}}
 if(k==='links'&&mode==='動画の種類'){
 const nav=document.createElement('div')
 nav.className='videoNav'
  nav.hidden=entries.length<2
 nav.innerHTML=entries.map(([name,items],i)=>'<button data-group="'+i+'">'+esc(name)+' <span>'+items.length+'</span></button>').join('')
 nav.onclick=e=>{const b=e.target.closest('button');if(b)document.getElementById('s'+b.dataset.group).scrollIntoView()}
 $('#jump').replaceWith(nav)
 }
 $('#more').hidden=true
}
function setupTools(k,select,controls,f){
 const tools=$('.tools')
 const promoted=[]
 const promote=id=>{
 const el=$('#'+id)
 if(!el)return
 const wrap=el.parentElement
 promoted.push(el);el.remove();if(wrap.tagName==='LABEL')wrap.remove()
 }
 if(groupModes[k]&&['album','costume','program'].includes(k))promote('groupBy')

 if(k==='video')promote('discMode')
 if(k==='articles'){promote('subject');promote('tag');promote('person');promote('year')}
 if(k==='rank'){promote('rankSongs');promote('rankKind');promote('rankUnit');promote('person');promote('rankYear')}
 if(k==='prism')promote('layout')

 if(k==='creator')promote('tag')
 if(promoted.length){
 const group=document.createElement('div');group.className='promoted'
 group.append(...promoted);tools.append(group)
 }
 if(!$('#options').querySelector('select,input'))$('#toggle').hidden=true
}

function concertVideos(title){
 const key=n=>concertKey(n).replace(/["“”]/g,'')
 return videos(db.links.filter(([kind,name])=>(kind==='公演ダイジェスト'&&name.split(';').some(n=>key(n)===key(title))||kind==='XR冒頭無料配信'&&name===title)).map(([kind,name,url,label])=>[label||kind,url]))
}

function xPosts(kind,name){
 const rows=db.xPosts?.[kind]?.[name]
 if(!rows?.length)return ''
 const group=(video,title)=>{
  const items=rows.filter(r=>r[3]===video)
  if(!items.length)return ''
  return '<div class="xGroup"><label>'+title+'（'+items.length+'件）<select aria-label="'+title+'">'+items.map(([id,handle,label],i)=>'<option value="'+id+'" data-handle="'+esc(handle)+'">'+(i+1)+'　'+esc(label)+'</option>').join('')+'</select></label><div><button type="button" data-xopen>投稿を表示</button> '+outside('https://x.com/'+items[0][1]+'/status/'+items[0][0],'Xで開く')+'</div></div>'
 }
 return '<section class="panel xPosts"><h2>Xの公式投稿</h2>'+group(true,'動画')+group(false,'告知・関連投稿')+'<small>「投稿を表示」を押すとXから読み込みます。</small></section>'
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.xGroup select'))return
 const opt=e.target.selectedOptions[0]
 e.target.closest('.xGroup').querySelector('a').href='https://x.com/'+opt.dataset.handle+'/status/'+opt.value
})
document.addEventListener('click',e=>{
 const direct=e.target.closest('[data-xclip]')
 const group=direct?.closest('.socialClip')||e.target.closest('[data-xopen]')?.closest('.xGroup')
 if(!group)return
 const opt=group.querySelector('select')?.selectedOptions[0]
 const id=direct?.dataset.xclip||opt?.value
 if(!/^\d{10,22}$/.test(id))return
 const title=opt?.textContent||direct.getAttribute('aria-label').replace(/の投稿を表示$/,'')
 const modal=document.createElement('dialog')
 modal.className='xViewer'
 modal.setAttribute('aria-label','Xの公式投稿')
 modal.innerHTML='<div><button autofocus>閉じる</button>'+outside(group.querySelector('a').href,'Xで開く')+'</div><strong>'+esc(title)+'</strong><iframe title="Xの公式投稿" allow="fullscreen" src="./x.html#'+id+'"></iframe>'
 modal.querySelector('button').onclick=()=>modal.close()
 const close=()=>modal.close()
 modal.onclose=()=>{window.removeEventListener('hashchange',close);modal.remove()}
 document.body.append(modal)
 modal.showModal()
 window.addEventListener('hashchange',close,{once:true})
})
function detail(k,x){
 if(k==='links'){
  const note=x.post?'<small>「投稿を表示」を押すとXから読み込みます。</small>':''
  const back=x.episode?'<a class="radioReturn" href="#radio/'+x.episode+'"><span>第'+x.episode+'回の本編 ・ '+esc(x.airDate)+' 放送</span><b>'+esc(x.episodeTitle||'シャニラジ')+' ›</b></a>':previewTargets(x,true)
  const caption=esc(unique([x.tag,x.videoNote]).join(' ・ ')).replace(/(\d{4}\/\d\d\/\d\d 公開)/g,'<span class="publishedOn">$1</span>')
  main.innerHTML='<a href="#links">← 動画視聴</a><h1>'+esc(x.name)+'</h1><p>'+caption+'</p>'+
   '<section class="panel clipDetail">'+watchButton(x,'ページ内で再生')+note+clipCorrection(x)+'</section>'+
   back
  return
 }
 if(k==='radio'||k==='program'){main.classList.remove('airCompact');main.innerHTML=broadcast(k,x,true)+xPosts(k,x.name);return}
 const day=k==='event'?[x.day,eventState(x.day,x.rows)].filter(Boolean).join(' ・ '):x.day
 let html='<a href="#'+k+'">← '+labels[k].replace(/一覧$/,'')+'一覧</a><h1>'+esc(x.name)+'</h1><p><b class="pill">'+esc(x.tag||labels[k])+'</b> '+esc(day)+'</p><p>'+(k==='event'?venueInfo(x):esc(x.info))+'</p><p>'+(k==='song'?'':esc(x.extra))+'</p>'
 if(['program','radio','live'].includes(k)&&x.people?.length>4){
 html=html.replace('<p>'+esc(x.info)+'</p>','')
 }
 if(k==='member'||k==='costume')return profileView(k,x,html)
 if(k==='song')return songView(x)

 const body=x.body
 if(body)html+='<section class="panel">'+body+'</section>'
 if(k==='album')html+=albumBody(x.disc)
 if(k==='creator'){
 html+=creatorSocial(x.id,x.name,true)
 html+='<div class="quick">'+['すべて',...x.roles].map(t=>'<button data-role="'+t+'">'+t+'</button>').join('')+'</div><div id="works"></div>'
 main.innerHTML=html
 const show=t=>{
 if(!x.roles.includes(t))t='すべて'
 remember({role:t})
 for(const el of main.querySelectorAll('[data-role]'))el.setAttribute('aria-pressed',String(t===el.dataset.role))
 const works=x.rows.filter(s=>t==='すべて'||authors.get(x.id).works.get(s).has(t))
 $('#works').innerHTML='<h2>'+esc(t)+' ・ '+works.length+'曲</h2>'+archiveTable(['楽曲','音源歌唱者','担当','収録盤発売日','披露回数'],works.map(s=>tdRow([link('song',s.name),audioCredit(s,true),esc([...authors.get(x.id).works.get(s)].join('・')),esc(s.day),covers.count(s.name)+'回'])).join(''),'creatorWorks')
 }
 main.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>show(b.dataset.role))
 if(x.roles.length>1)$('#works').before(Object.assign(document.createElement('section'),{innerHTML:summaryBars(roles.map(t=>[t,x.rows.filter(s=>authors.get(x.id).works.get(s).has(t)).length]),'曲')}))
 show(window.history.state?.role||window.history.state?.source?.role||'すべて');return
 }
 if(k==='event'){
 html+=showTagLinks(x)+eventContents(x)+liveMoments.links(x)
 }
 if(x.people?.length&&['radio','program','live'].includes(k)){
 const links=x.people.map(c=>cast.includes(c)?'<a href="#'+k+'?cast='+encodeURIComponent(c)+'">'+esc(c)+'</a>':'<span>'+esc(c)+'</span>').join('')
 html+=foldText('<div class="quick castLinks">'+links+'</div>','出演者 '+x.people.length+'名',x.people.length>4)
 }
 main.innerHTML=html
}
const year=x=>x.day.match(/^\d{4}/)?.[0]||''
const tagOf=(k,x)=>k==='song'?x.category:x.tag
const tags=(k,x)=>k==='creator'?x.roles:k==='program'?parts(x.tag):[tagOf(k,x)]
for(const [k,a] of Object.entries(list))if(k!=='rank')a.sort((x,y)=>y.day.localeCompare(x.day))
function browse(k,params){
 main.classList.remove('airCompact')
 if(k==='prism')prismData(params.get('version')==='バージョン別')
 const data=k==='costume'?cardBrowser.liveRows(browseRows(k),params):browseRows(k)
 const f=Object.fromEntries(params)
 if(k==='rank')f.rankSize=normalizeRankSize(f.rankSize)
 let exactTitle=(k==='rank'||k==='prism')&&f.exact==='1'?f.q:''
 if(!params.size&&personal.sort?.[k])f.sort=personal.sort[k]
 if(params.has('cast'))f.person=params.get('cast')
 if(f.sets==='1')f.sets='セトリあり'
 if(k==='video'&&f.tag==='発売日未登録'&&!data.some(x=>x.tag===f.tag))f.tag='発売決定'
 if(params.has('matrix'))f.layout=''
 if(k==='album')f.groupBy=''
 if(f.groupBy==null&&k==='costume')f.groupBy='衣装シリーズ'
 if(f.groupBy==null&&k==='links')f.groupBy='動画の種類'
 const select=(id,title,a)=>a.length?'<select id="'+id+'" aria-label="'+title+'"><option value="">'+title+'</option>'+a.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>':''
 const people=unique((k==='rank'?list.live:data).flatMap(x=>k==='rank'?rankNames(x.source[3]):x.people||[])).filter(n=>!['rank','live','song'].includes(k)||!['その他','ダンサー','デビ太郎','ALEV-1'].includes(n)).sort((a,b)=>personOrder(a)-personOrder(b)||a.localeCompare(b,'ja'))
 const choices=unique(data.flatMap(x=>tags(k,x)))
 if(k==='radio')choices.push('全配信')
 const years=unique(data.map(year)).sort().reverse()
 const sort=['名前順']

 if(k==='song')sort.splice(0,sort.length,...Object.keys(sortKeys).slice(1))
 if(k==='album')sort.splice(0,sort.length,'発売日が新しい順','発売日が古い順','名前順','公式サイト掲載順')
 if(k==='prism')sort.push('シリーズ順')
 if(years.length&&!['song','album'].includes(k))sort.push('古い順')
 if(k==='video')sort.push('公演日が新しい順','公演日が古い順')
 if(!['song','album'].includes(k)&&data.some(x=>x.rows.length))sort.push('記録件数順')
 if(k==='rank')sort.splice(0,sort.length,'最終披露が新しい順','最終披露から長い順','直近2回の披露間隔が長い順','過去最長の披露間隔順','公演数順','披露回数が少ない順')
 if(k==='articles')sort.splice(0,sort.length,'古い順','名前順')
 main.innerHTML='<h1>'+labels[k]+'</h1>'+(notes[k]?'<details class="listNote"><summary>一覧の見方</summary>'+esc(notes[k])+'</details>':'')+
 '<div class="tools"><input id="q" type="search" aria-label="検索" placeholder="'+esc(hint[k]+'で検索')+'">'+
 (groupModes[k]&&k!=='album'?select('groupBy','まとめない',groupModes[k]):'')+
 (['event','live','rank'].includes(k)?select('family','公演シリーズ',k==='rank'?[...rankGroups.keys()]:unique(list.event.map(x=>family(x.name)))):'')+
 (k==='articles'?select('subject','テーマ',unique(data.flatMap(x=>x.subjects)))+
   select('publisher','掲載元',unique(data.map(x=>x.info)).sort((a,b)=>a.localeCompare(b,'ja')))+
   select('articleAccess','閲覧状況',['記事を確認','メンテナンス表示']):'')+
 (k==='video'?select('discMode','公演別（本編・特典）',['本編のみ','特典のみ','商品別']):'')+
 (['links','radio'].includes(k)?select('radioVideo',k==='radio'?'切り抜き・予告の有無':'シャニラジの動画',['切り抜き・予告','切り抜き','ミニボイスドラマ','予告'])+
 select('clipSource',k==='radio'?'切り抜き・予告の掲載先':'動画の掲載先',['YouTube','X']):'')+
 (k==='rank'?select('rankSongs','シャニマス楽曲のみ',['すべての楽曲','ブランド合同曲のみ','他作品の楽曲のみ','未分類のみ'])+select('rankKind','公演の種類',['キャストライブ','XR','外部','合同','発売記念イベント','単独'])+select('rankUnit','歌唱ユニット',rankUnits)+select('rankYear','全期間',unique(list.live.map(year)).sort().reverse()):'')+
 (k==='album'?select('lantis','ランティス公式分類',[...db.lantisCategoryOrder,'公式分類未確認'])+select('discType','CDの種類',unique(data.map(x=>x.disc.type))):'')+
 (k==='song'?select('game','ゲーム実装',[...Object.keys(games),...crossGameFilters.keys()])+select('scope','登録曲のみ',['その他の楽曲も表示'])+select('performance','共通設定での披露状況',['披露あり','披露記録なし']):'')+
 (choices.length>1&&!['bonus','event'].includes(k)?select('tag',k==='creator'?'すべての担当':k==='album'?'サイト内分類':'すべての分類',k==='album'?albumCategories:choices):'')+
 (k==='member'?select('memberField','曲名も含む',['名前・所属のみ']):'')+
 (k==='event'?select('sets','公演の表示',['セトリあり','未開催','開催済み']):'')+
 (k==='song'?select('solo','歌唱形態',['ソロ曲のみ'])+select('role','制作担当',roles)+'<input id="author" type="search" placeholder="作家名" aria-label="作家名で検索">'+select('singer','音源歌唱者',unique(data.flatMap(x=>x.singers)))+select('albumFilter','収録アルバム・企画',list.album.map(x=>x.name)):'')+
 (k==='prism'?select('layout','シャニソンシリーズ × ユニット',['曲ごとの表','CDシリーズ × ユニット','カード一覧'])+select('format','映像・遊び方',[...model.prismFormats.map(r=>r[1]),'歌い分け'])+select('series','シリーズ',unique(data.map(x=>x.series)).sort((a,b)=>{const i=s=>couplingOrder.findIndex(t=>s.startsWith(t+" "));return i(a)-i(b)||(i(a)<0?0:a.localeCompare(b,"ja",{numeric:true}))}))+select('version','標準表示',['バージョン別']):'')+
 (['song','video','album'].includes(k)?select('withVideo','動画の有無',['動画あり']):'')+
 (k==='rank'?'':select('year','すべての年',years))+select('person',k==='live'?'歌唱者':'出演者',people)+
 (['program','radio','live'].includes(k)?select('second','共演者',people):'')+
 (k==='live'?select('dress','すべての衣装',unique(db.live.flatMap(r=>parts(r[4])))):'')+
 (['radio','program','live','rank','song','prism','event','articles'].includes(k)?select('logic','いずれか',['全員']):'')+
 (k==='radio'?select('radioUnit','ユニット回',unique([...db.people.map(r=>r[2]),...db.radio.map(r=>r[4])]).filter(n=>data.some(x=>x.unit===n)))+select('airRole','出演区分',['MC','ゲスト','ユニット回']):'')+
 (k==='program'?select('mode','配信状況',['アーカイブあり','開催予定','開催済み']):'')+
 select('sort',k==='album'?'シリーズ順':k==='song'?'アルバム順':k==='rank'?'披露回数順':k==='creator'?'参加曲数順':years.length?'新しい順':'登録順',sort)+'<button id="clear">解除</button></div>'+
 '<p id="status" aria-live="polite"></p><div id="stats"></div><div class="grid" id="results"></div><button id="more" hidden>さらに表示</button>'
 const controls=[...document.querySelectorAll('.tools input,.tools select')]
 if(k==='video'){
  const opts=$('#sort').options
  opts[0].textContent='発売日が新しい順'
  const older=[...opts].find(o=>o.value==='古い順')
  older.value='古い順';older.textContent='発売日が古い順'
 }
 const refreshChips=organize(k,controls)
 setupTools(k,select,controls,f)
 if(k==='rank'){
  const unknown=[...$('#rankSongs').options].find(o=>o.value==='未分類のみ')
  if(unknown)unknown.hidden=f.rankSongs!=='未分類のみ'&&!list.rank.some(x=>x.category==='未分類')
 const latest=jpDay().replaceAll('/','-')
 const box=document.createElement('div')
 box.className='rankDate'
 box.innerHTML='<label for="until">この日まで</label><input type="date" id="until" max="'+latest+'"><button type="button">今日に戻す</button><small>指定日の公演を含み、翌日以降は集計しません。</small>'
 $('#options').prepend(box)
 const input=box.querySelector('input')
 controls.push(input)
 if(!f.until||f.until>latest)f.until=latest
 const ruleBox=document.createElement('div')
 ruleBox.className='rankRules'
 ruleBox.innerHTML=select('rankSize','演奏尺を問わない',rankSizes)+select('rankMembers','人数を問わない',['原曲メンバー全員が参加'])+select('rankCover','カバーを含む',['カバーを除く','カバーのみ'])+'<small id="ruleNote"></small>'
 box.after(ruleBox)
 $('#stats').after(Object.assign(document.createElement('section'),{id:'rankWarnings',hidden:true}))
 controls.push(...ruleBox.querySelectorAll('select'))
 box.querySelector('button').onclick=()=>{input.value=jpDay().replaceAll('/','-');update()}
 }
 if(['live','program','radio','event'].includes(k)){
 const showStats=document.createElement('button');showStats.className='action';showStats.id='compare'
 showStats.textContent=k==='event'?'年別集計':'集計を見る';showStats.setAttribute('aria-expanded','false')
 $('#status').after(showStats);$('#stats').hidden=true
 if(k==='radio'&&list.radio.some(r=>r.clips?.length))showStats.insertAdjacentHTML('beforebegin','<a class="clipIndex" href="#links?radioVideo=切り抜き・予告">切り抜き・予告一覧 ›</a>')
 showStats.onclick=()=>{
 const panel=$('#stats')
 panel.hidden=!panel.hidden;showStats.setAttribute('aria-expanded',String(!panel.hidden))
 if(!panel.hidden)panel.querySelector('details')?.setAttribute('open','')
 }
 }
 const checks=k==='song'?setupSeries(params):[]
 if(k==='song'){
 checks.forEach(c=>c.onchange=update)
 $('.seriesPicker button').onclick=()=>{checks.forEach(c=>c.checked=false);update()}
 }
 {
 const save=document.createElement('button')
 save.className='action';save.textContent='CSV保存';save.onclick=()=>{
  if(k==='album')return albumCSV(current)
  if(k==='song')return songCSV(songPreview||current)
  if(k==='video')return videoCSV(current,videoRows)
  if(k==='creator')return creatorCSV(current)
  if(k==='articles')return articleCSV(current)
  if(k==='links')return archive.csv([['名称','動画公開日','分類','掲載先','動画のURL','シャニラジ回','放送日','詳細'],...current.map(x=>[x.name,x.day,x.tag,x.provider,x.archive,x.episode||'',x.airDate||'',x.videoNote])],labels[k])
  return k==='rank'?archive.csv([['順位','楽曲','披露回数','公演数','最終披露日','起点','終点','集計値','単位','並び順','集計基準日','共通設定','公演の種類','演奏尺','原曲メンバー','カバー'],...current.map(x=>[x.place,x.name,x.rows.length,x.shows,x.last||'',x.from,x.to,x.suffix==="日付"?x.last:x.score,x.suffix,$('#sort').value||'披露回数順',rankDay(f),covers.scopeLabel()||'標準',f.multi.rankKind.join('・')||'全公演',f.rankSize||'指定なし',f.rankMembers||'指定なし',f.rankCover||'指定なし'])],labels[k]):archive.csv([['名称','日付','分類','詳細'],...current.map(x=>[x.name,x.day,x.tag,x.info])],labels[k])
 }
 $('#status').after(save)
 }
 const actions={song:['solo','ソロ曲のみ'],album:['withVideo','音源・映像あり']}
 if(k==='event'){
 $('#sets').closest('label').hidden=true
 $('#groupBy').closest('label').firstChild.textContent='表示のまとまり'
 const tabs=document.createElement('div')
 tabs.className='quick';tabs.id='eventTabs'
 tabs.innerHTML=['すべて','セトリあり','開催予定','開催済み'].map((t,i)=>'<button data-scope="'+i+'">'+t+'</button>').join('')
 tabs.onclick=e=>{if(e.target.dataset.scope){$('#sets').selectedIndex=Number(e.target.dataset.scope);$('#sets').oninput()}}
 $('#status').before(tabs)
 }
 if(actions[k]){
 const [id,title]=actions[k]
 const btn=document.createElement('button')
 btn.className='action';btn.textContent=title
 btn.onclick=()=>{const el=$('#'+id);el.selectedIndex=el.selectedIndex?0:1;el.oninput()}
 $('#status').after(btn)
 }
 if(['program','radio'].includes(k)){
 const pair=document.createElement('div');pair.className='airTools'
 const view=document.createElement('button')
 view.type='button';view.className='action'
 const compact=()=>{view.textContent=main.classList.contains('airCompact')?'標準表示':'コンパクト'}
 view.onclick=()=>{main.classList.toggle('airCompact');compact()}
 compact();$('#status').after(view)
 const el=$('#person'),holder=el.parentElement
 pair.append(el);holder.remove()
 if(k==='radio'){
  const unit=$('#radioUnit'),wrap=unit.parentElement
  pair.append(unit);wrap.remove()
 }
 const second=$('#second')
 second.options[0].textContent='指定なし'
 const key=k==='radio'?'tag':'mode'
 const choice=$('#'+key)
 const filters=document.createElement('div')
 filters.className='airFilters'
 const options=k==='radio'?['','特別編','全配信','通常回','動画回','生配信']:['','開催予定','開催済み','アーカイブあり']
 // Keep old filter values usable in bookmarks and saved searches.
 const programLabels={'開催予定':'配信予定','開催済み':'配信済み','アーカイブあり':'配信先あり'}
 if(k==='program')for(const o of choice.options)if(o.value){
  const value=o.value
  o.setAttribute('value',value)
  o.textContent=programLabels[value]||value
 }
 if(k==='radio')filters.classList.add('radioRanges')
 filters.innerHTML=options.map(v=>'<button type="button" data-air="'+esc(v)+'">'+esc(programLabels[v]||v||(k==='radio'?'本編':'すべて'))+'</button>').join('')
 filters.onclick=e=>{const b=e.target.closest('button');if(b){choice.value=b.dataset.air;choice.oninput()}}
 choice.closest('label').hidden=true
 $('.bar').after(pair,filters)
 if(k==='radio')filters.insertAdjacentHTML('afterend','<p class="muted" id="radioNote" hidden></p>')
 if(k==='program'){
 const tagsBox=document.createElement('div')
 tagsBox.className='quick streamChoices'
 const pick=$('#tag')
 const topics=unique(['周年前夜祭・スタート','周年','ハーフ周年',...data.flatMap(x=>parts(x.tag))]).filter(t=>choices.includes(t))
 const categories=[['周年',['周年前夜祭・スタート','周年','ハーフ周年']],['作品',['シャニマス','シャニソン','シャニアニ','ブランド合同']],['イベント',['ライブ直前','直前特番','イベント直前','振り返り']],['その他',[]]]
 categories[3][1]=topics.filter(t=>!categories.some(([,ts])=>ts.includes(t)))
 tagsBox.innerHTML='<div class="topicTabs">'+categories.map(([title],i)=>'<button type="button" data-cat="'+i+'">'+title+'</button>').join('')+'</div>'+categories.map(([,ts],i)=>'<div data-topic-group="'+i+'">'+ts.filter(t=>topics.includes(t)).map(t=>'<button data-topic="'+esc(t)+'">#'+esc(t)+'</button>').join('')+'</div>').join('')
 const switchTopic=i=>{
 for(const node of tagsBox.querySelectorAll('[data-topic-group]'))node.hidden=Number(node.dataset.topicGroup)!==i
 for(const btn of tagsBox.querySelectorAll('[data-cat]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.cat)===i))
 }
 const locate=()=>switchTopic(Math.max(0,categories.findIndex(([,ts])=>ts.includes(pick.value))))
 pick.value=f.tag||''
 locate()
 tagsBox.onclick=e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.cat!==undefined){switchTopic(Number(b.dataset.cat));return}
 pick.value=pick.value===b.dataset.topic?'':b.dataset.topic;update()}
 $('#results').addEventListener('click',e=>{
 const a=e.target.closest('.streamTopic')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 const topic=a.textContent.slice(1)
 pick.value=pick.value===topic?'':topic
 locate();update()
 $('#status').scrollIntoView({block:'center'})
 })
 filters.after(tagsBox)
 }
 }
 if(k==='song'&&covers.scopeLabel())$('h1').insertAdjacentHTML('afterend','<a class="scopeNote" href="#scope">'+esc(covers.scopeLabel())+'</a>')
 if(k==='event')$('h1').insertAdjacentHTML('afterend','<div class="latest"><a href="#venue">'+icon('venue')+'会場から探す</a><a href="'+href('event',newestSet)+'?view=setlist">最新セトリ<span>　'+esc(newestSet.day)+'</span> →</a></div>')
 if(multiViews.includes(k)){
 viewPage=k;blocks=true
 try{blocks=localStorage.getItem('preview-'+k+'-view')!=='rows'}catch{}
 $('#stats').insertAdjacentHTML('beforebegin','<div class="viewChoice" role="group" aria-label="表示形式"><button id="blocks">▦ ブロック</button><button id="rows">☰ 一覧</button></div>')
 $('#blocks').onclick=()=>changeView(true)
 $('#rows').onclick=()=>changeView(false)
 }
 const together=new Set(['radio','program'].includes(k)?params.getAll('together').filter(n=>people.includes(n)):[])
 let current=[],shown=0,videoRows=null,songPreview=null
 let matrixColumn=params.get('column')||'',showBlanks=params.get('blanks')==='1'
 function more(){
 const split=k==='event'&&!f.sort&&!f.sets
 const day=jpDay()
 const scheduled=split&&!f.q&&current.length===data.length?current.filter(x=>x.day>day).length:0
 const preview=scheduled>2&&scheduled<current.length
 const items=preview?current.slice(scheduled):current
 const next=items.slice(shown,k==='album'?items.length:shown+48)
 if(split){
 if(preview&&!shown){
  const dates=current.slice(0,2).map(x=>'<a class="nextEvent card" style="'+unitStyleForKind(x.kind,x.name)+'" href="'+href(k,x)+'"><small><time>'+esc(x.day)+'</time> '+esc(x.kind)+'</small><b>'+esc(x.name.replace(/^THE IDOLM@STER SHINY COLORS /,''))+'</b><span>'+esc(x.venue)+'</span>'+icon('next')+'</a>')
  $('#results').innerHTML='<h2 class="eventSplit"><span>直近の開催予定</span><button type="button" id="allScheduled">予定をすべて見る（'+scheduled+'件）›</button></h2><div class="nextDates">'+dates.join('')+'</div>'
  $('#allScheduled').onclick=()=>{
   const tab=$('#eventTabs button[data-scope="2"]')
   tab.click();tab.focus({preventScroll:true});tab.scrollIntoView({block:'nearest'})
  }
 }
 $('#results').insertAdjacentHTML('beforeend',next.map((x,i)=>{
 const prev=items[shown+i-1],future=x.day>day
 return ((!prev||(prev.day>day)!==future)?'<h2 class="eventSplit">'+(future?'開催予定':'開催済み')+'</h2>':'')+resultCard(k,x)
 }).join(''))
 }else if(k==='album'&&!f.sort){
 const groups=new Map()
 for(const x of next)bucket(groups,seriesHeading(x.disc)||'その他',x)
 if(groups.size){
  const jumps=[]
  const sections=[...groups].map(([series,albums],i)=>{
   const id='albumSeries'+i
   const quantity=albums.length+(albums.every(x=>x.disc.project)?'企画':albums.some(x=>x.disc.type==='配信リリース')?'件':'枚')
   jumps.push('<option value="'+id+'">'+esc(series)+'（'+quantity+'）</option>')
   return '<section class="albumSeries" id="'+id+'"><h2 class="albumHeading">'+esc(series)+'<small>'+quantity+'</small></h2>'+albums.map(x=>itemCard(k,x,true)).join('')+'</section>'
  })
  $('#results').innerHTML=seriesMenu(jumps)+sections.join('')
  bindSeriesMenu()
 }
 }else $('#results').insertAdjacentHTML('beforeend',next.map(x=>resultCard(k,x)).join(''))
 shown+=next.length
 $('#more').dataset.shown=shown
 $('#more').hidden=shown>=items.length
 $('#more').textContent=(preview?'開催済みを':'')+'さらに表示（残り '+(items.length-shown)+' 件）'
 }
 function update(){
 main.querySelector('.textRecords')?.redraw?.()
 if(k==='costume')main.querySelector('.crMatches')?.redraw?.()
 videoRows=songPreview=null
 if($('#person')&&$('#second')&&$('#person').value&&$('#person').value===$('#second').value)$('#second').value=''
 for(const el of controls)f[el.id]=el.value
 if(k==='event'&&f.sets==='未開催'&&!f.sort)$('#sort').options[0].textContent='開催が近い順'
 else if(k==='event')$('#sort').options[0].textContent=f.sets?'新しい順':'予定 → 開催済み'
 const query=new URLSearchParams()
 if(k==='rank'){
 const input=$('#until')
 if(input.value>input.max)input.value=input.max
 f.until=input.value
 }
 for(const el of controls)if(el.value&&!(el.id==='until'&&el.value===el.max))query.set(el.id,el.value)
 if(exactTitle!==f.q)exactTitle=''
 if(exactTitle)query.set('exact','1')
 multi.read(f,query)
 for(const n of together)query.append('together',n)
 if(k==='prism'&&matrixColumn&&(!f.layout||f.layout==='CDシリーズ × ユニット')){
  query.set('column',matrixColumn)
  if(showBlanks)query.set('blanks','1')
 }
 if(facets){f.tag='';facets.read(query)}
 const m=f.multi
 if(k==='song'&&$('#logic'))$('#logic').closest('label').hidden=!f.logic&&!['person','singer'].some(key=>m[key]?.length>1)
 if(k==='album')f.groupBy=''
 if(k==='song'){
 f.seriesList=checks.filter(c=>c.checked).map(c=>c.value)
 f.seriesList.forEach(n=>query.append('cd',n))
 }
 if(k==='costume')cardBrowser.wearQuery(params,query)
 if(!f.groupBy&&['links','costume'].includes(k))query.set('groupBy','')
 rememberQuery(query)
 if(k==='prism'){const cards=f.layout==='カード一覧';$('#groupBy').closest('label').hidden=!cards;$('#sort').hidden=!cards&&f.layout!=='曲ごとの表'}
 if(k==='prism'&&f.version!==($('#version').dataset.previous||'')){
 $('#version').dataset.previous=f.version
 prismData(!!f.version);data.splice(0,data.length,...list.prism);list.prism=data
 }
 for(const btn of document.querySelectorAll('#eventTabs button'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.scope)===$('#sets').selectedIndex))
 const today=jpDay()
 const candidates=k==='prism'&&!f.version&&!exactTitle?prismKeywordRows(f.q):data
 current=candidates.filter(x=>
 (!facets||facets.accept(x))&&
 (!m.radioUnit?.length||m.radioUnit.includes(x.unit))&&
 (!f.airRole||(f.airRole==='ユニット回'?!!x.unit:airRoleMatch(x,f.airRole,m.person,f.logic)))&&
 (!m.singer?.length||compareNames(x.singers,m.singer,f.logic))&&
 (!m.tag?.length||singerMatch(tags(k,x),m.tag))&&
 (!m.subject?.length||singerMatch(x.subjects,m.subject))&&
 (!f.publisher||x.info===f.publisher)&&
 (!f.articleAccess||x.verified===(f.articleAccess==='記事を確認'))&&
 videoFilter(k,x,f)&&
 (!m.year?.length||m.year.includes(year(x)))&&
 (!m.series?.length||m.series.includes(x.series))&&
 (k==='rank'||(!m.person?.length||compareNames(x.people,m.person,f.logic))&&(!m.family?.length||m.family.includes(family(k==='live'?x.source[0]:x.name))))&&
 (!m.dress?.length||singerMatch(parts(x.source[4]),m.dress))&&
 (!m.albumFilter?.length||[...(discsBySong.get(x.name)?.values()||[])].some(a=>m.albumFilter.includes(a.name)))&&
 (!m.format?.length||m.format.some(t=>t==='歌い分け'?x.vocals:x.types.includes(t)))&&
 (!f.lantis||(f.lantis==='公式分類未確認'?!x.disc.lantisCategories.length:x.disc.lantisCategories.includes(f.lantis)))&&(!f.discType||x.disc.type===f.discType)&&
 (k!=='song'||!f.performance||x.tag===f.performance)&&
 (!f.solo||x.solo)&&(!f.sets||(f.sets==='未開催'?x.day>today:f.sets==='セトリあり'?x.songCount:x.day&&x.day<=today))&&
 (!f.withVideo||x.hasPreview||x.media?.length)&&
 (!f.singer||x.singers.includes(f.singer))&&
 (!f.albumFilter||[...(discsBySong.get(x.name)?.values()||[])].some(a=>a.name===f.albumFilter))&&
 (k!=='song'||!(f.role||f.author)||filterSongCredits(x,f.role,f.author))&&
 (!f.format||(f.format==='歌い分け'?x.vocals:x.types.includes(f.format)))&&(!f.series||x.series===f.series)&&(k==='radio'||!f.tag||tags(k,x).includes(f.tag))&&(!f.year||year(x)===f.year)&&
 (!f.person||x.people.includes(f.person))&&(!f.second||x.people.includes(f.second))&&(!together.size||[...together].every(n=>x.people.includes(n)))&&
 (!f.dress||parts(x.source[4]).includes(f.dress))&&(!f.mode||(f.mode==='生配信のみ'?x.stream:f.mode==='開催予定'?x.day.slice(0,10)>today:f.mode==='開催済み'?x.day&&x.day.slice(0,10)<=today:x.archive))&&
 (exactTitle?(k==='prism'?x.song:x.name)===exactTitle:k==='member'&&f.memberField?profileMatch(x,f.q):matches(x,f.q,k)))
 if(k==='radio'){
  const matchesTag=(x,tag)=>tag==='全配信'||(tag?tag===x.tag:!x.special)
  const total=current.length
  const extras=current.filter(x=>x.special).length
  const autoExtra=!f.tag&&f.q?.trim()&&extras&&extras===total
  f.radioView=autoExtra?'特別編':f.tag
  for(const b of main.querySelectorAll('.radioRanges button')){
   const tag=b.dataset.air
   const label=tag||'本編'
   const count=current.filter(x=>matchesTag(x,tag)).length
   b.textContent=label+' '+count
   b.disabled=!count&&total>0&&tag!==f.radioView
  }
  current=current.filter(x=>matchesTag(x,f.radioView))
  const note=$('#radioNote')
  note.hidden=true;note.innerHTML=''
  if(f.radioView==='特別編'||f.radioView==='全配信'){
   note.hidden=false
   note.innerHTML=(autoExtra?'特別編に一致しました。':'')+(current.some(x=>x.id.startsWith('P'))?'<a href="#radio/189">PANOR@MA WING 01 は本編 第189回 ›</a>':'')
   note.hidden=!note.innerHTML
  }
  if(!current.length&&total){
   note.hidden=false
   const which=extras===total?'特別編':!extras?'':'全配信'
   note.innerHTML='<button type="button">この条件に合う'+(which==='全配信'?'配信':which||'本編')+' '+total+'件を見る ›</button>'
   note.firstElementChild.onclick=()=>main.querySelector('.radioRanges button[data-air="'+which+'"]').click()
  }
 }
 refreshChips();multi.chips()
 if(exactTitle){
  const chip=document.createElement('button')
  chip.textContent='曲名完全一致 ×'
  chip.onclick=()=>{exactTitle='';update()}
  $('#chips').append(chip)
 }
 for(const n of together){
  const chip=document.createElement('button')
  chip.textContent='共演 '+n+' ×'
  chip.onclick=()=>{together.delete(n);update()}
  $('#chips').append(chip)
 }
 if($('#logic')&&(m.person?.length>1||m.singer?.length>1))$('#chips').insertAdjacentHTML('afterbegin','<strong>'+(f.logic?'全員（AND）':'いずれか（OR）')+'</strong>')
 if(k==='radio'||k==='program'){
 for(const btn of main.querySelectorAll('[data-topic]'))btn.setAttribute('aria-pressed',String(btn.dataset.topic===f.tag))
 for(const btn of main.querySelectorAll('[data-air]'))btn.setAttribute('aria-pressed',String(btn.dataset.air===(k==='radio'?f.radioView:f.mode)))
 }
 let otherSongs=[]
 if(k==='song'){
 if(!f.scope&&!f.game&&!f.seriesList.length&&(f.q?.trim()||m.tag?.length||m.singer?.length||m.albumFilter?.length||f.author||f.singer||f.albumFilter||f.tag)){
  otherSongs=current.filter(x=>!regMap.has(x.name))
 }
 current=orderSongs(current,f)
 const voices=m.singer?.length?m.singer:f.singer?[f.singer]:[]
 if(voices.length)current=current.map(x=>({...x,selectedVoices:voices.filter(n=>x.singers.includes(n))}))
 if(f.q?.trim()||f.role||f.author){
 if(!f.sort&&f.q?.trim())current.sort((a,b)=>songPriority(a,f.q)-songPriority(b,f.q))
 current=current.map(x=>({...x,match:searchReason(x,f.q),versionHit:matchingVersions(x,f.q,f.role,f.author)}))
 }
 for(const el of checks.filter(c=>c.checked)){
 const chip=document.createElement('button');chip.textContent=el.value+' ×';chip.onclick=()=>{el.checked=false;update()};$('#chips').append(chip)
 }
 }
 if(k==='album')orderDiscs(current,f)
 if(k==='rank'){
 current=ranked(current,f)
 const notes=['共通の集計設定の範囲で絞り込みます。']
 if(f.rankSize==='フルのみ')notes.push('尺の記載がない曲はフルに含め、ショートとメドレーは除きます。')
 if(f.rankMembers)notes.push('原曲の全員を特定でき、全員の参加を確認できる記録のみ。')
 if(f.rankCover==='カバーを除く')notes.push('カバー・合同歌唱・判定保留を除きます。')
 $('#ruleNote').textContent=notes.join(' ')
 const n=['rankSize','rankMembers','rankCover','rankSongs','logic'].filter(id=>f[id]).length+Object.values(m).filter(v=>v.length).length+Number(rankDay(f)!==jpDay())
 $('#toggle').lastChild.textContent='詳細条件'+(n?' '+n:'')
 rankFilterSummary(f,multi,update)
 }
 if(k==='creator'&&f.q?.trim())current=current.map(x=>({...x,creditHit:creditMatch(x,f.q)}))
 if(k==='creator'&&f.tag&&!f.sort)current.sort((a,b)=>b.rows.filter(s=>authors.get(b.id).works.get(s).has(f.tag)).length-a.rows.filter(s=>authors.get(a.id).works.get(s).has(f.tag)).length)


 if(f.sort==='シリーズ順'&&k==='prism')current.sort((a,b)=>model.comparePrismSeries(a.series,b.series))
 if(k==='links'&&!f.sort)current.sort((a,b)=>b.day.localeCompare(a.day))
 if(f.sort==='名前順'&&k!=='album')current.sort((a,b)=>a.name.localeCompare(b.name,'ja'))
 if(f.sort==='古い順'||f.sets==='未開催'&&!f.sort)current.sort((a,b)=>(a.day||'9999').localeCompare(b.day||'9999'))
 const byShow=k==='video'&&f.sort.startsWith('公演日が')
 const compareShows=(a,b)=>{
  const desc=f.sort==='公演日が新しい順'
  const day=shows=>shows.map(e=>e.day).filter(Boolean).sort().at(desc?-1:0)
  const left=day(a),right=day(b)
  if(!left||!right)return left?-1:right?1:0
  return (desc?-1:1)*left.localeCompare(right)
 }
 if(byShow&&f.discMode==='商品別')current.sort((a,b)=>compareShows(a.videoShows,b.videoShows))
 if(k==='event'&&!f.sort&&!f.sets)current.sort((a,b)=>a.day>today&&b.day>today?a.day.localeCompare(b.day):b.day.localeCompare(a.day))
 if(f.sort==='記録件数順')current.sort((a,b)=>b.rows.length-a.rows.length)
 $('#status').textContent=current.length.toLocaleString()+' / '+data.length.toLocaleString()+' 件'
 $('#stats').innerHTML=k==='articles'?'<p class="articleCheck">'+articleCheckDay+' にリンクを確認'+
  (current.some(x=>!x.verified)?current.some(x=>x.verified)?'　<a href="'+esc(mediaFilterHref(k,'articleAccess','記事を確認'))+'">読めた記事だけ表示</a>':'　掲載先は確認時にメンテナンス中でした':'')+'</p>':''
 if(k==='rank'){
  const total=current.reduce((n,x)=>n+x.rows.length,0).toLocaleString('ja-JP')
  const hint=f.sort==='最終披露から長い順'?'最終披露から基準日までの日数です。':f.sort?.includes('間隔')?'条件内で2回以上披露した曲が対象です。同日の披露は0日です。':''
  $('#status').textContent=(f.rankSongs||'シャニマス楽曲のみ')+' ・ '+current.length+'曲'
  $('#stats').innerHTML='<div class="rankSummary"><span>基準日 <b>'+esc(rankDay(f))+'</b></span><span>披露合計 <b>'+total+'回</b></span></div>'+(hint?'<p class="muted">'+hint+'</p>':'')
 }
 if(k==='prism')$('#status').textContent=current.length+'枠 ／ 全'+data.length+'枠（予定・未実装を含む）'
 if(['program','radio','live'].includes(k)){
 const counts=cast.filter(c=>!m.person?.includes(c)&&c!==f.second&&!together.has(c)).map(c=>[c,current.filter(x=>parts(c).some(n=>x.people.includes(n))).length]).filter(r=>r[1]).sort((a,b)=>b[1]-a[1])
 $('#stats').innerHTML=(counts.length?'<section class="analysis"><div class="flatTitle">'+ (m.person?.length?'共演':'出演')+'件数を比較</div>'+summaryBars(counts,'件','data-cast')+'</section>':'')+annual(current,k==='live'?'歌唱記録':'放送・出演記録')
 }
 if(k==='event')$('#stats').innerHTML=annual(current,'公演数（予定を含む）')
 if(k==='video'&&f.discMode!=='商品別'){
 const rows=new Map()
 const put=(title,desc,edition,v,bonus,shows,announced=false)=>{
 const key=JSON.stringify([title,desc,edition,bonus,announced])
 if(!rows.has(key))rows.set(key,{title,desc,edition,bonus,announced,shows:shows.slice().sort(byConcertDay),discs:[]})
 rows.get(key).discs.push(v)
 }
 for(const v of current){
 const d=products[+v.id]
 if(!f.discMode&&d.announced)put(d.title,v.info,'',v,false,v.videoShows,true)
 if(f.discMode!=='特典のみ'&&d.main){
 for(const e of v.mainShows)put(e.name,e.day,'',v,false,[e])
 if(!v.mainShows.length)put(d.title,d.main,'',v,false,[])
 }
 if(f.discMode!=='本編のみ')for(const b of d.bonus){
 put(b.event,[b.scope,b.content].filter(Boolean).join(' ・ '),(b.family?'ツアー共通特典 ／ ':'')+b.edition,v,true,list.event.filter(e=>concertKey(b.event)===concertKey(e.name)))
 }
 }
 const direct=[],related=[]
 for(const r of rows.values()){
  const performance=[videoKind(r),r.title,r.desc,r.edition,...r.shows.map(e=>e.name+' '+discDates('公演日',e.day))]
  const merchandise=r.discs.map(v=>{
   const d=products[+v.id]
   // An edition may list several different bonus shows. The individual
   // bonus above already carries its own content and edition.
   return [v.name,v.tag,v.releaseSearch,d.bonus.length?'':d.edition,d.regular].join(' ')
  })
  const hit=fields=>matches({text:norm(fields.join(' '))},f.q)
  if(!f.q||hit(performance))direct.push(r)
  else if(hit(performance.concat(merchandise)))related.push(r)
 }
 for(const group of [direct,related]){
  if(byShow)group.sort((a,b)=>compareShows(a.shows,b.shows))
  if(f.sort==='名前順')group.sort((a,b)=>shortDisc(a.title).localeCompare(shortDisc(b.title),'ja',{numeric:true}))
 }
 const displayed=videoRows=direct.concat(related)
 const pending=displayed.filter(r=>r.announced).length
 $('#status').textContent='本編 '+displayed.filter(r=>!r.announced&&!r.bonus).length+'件 ／ 特典 '+displayed.filter(r=>r.bonus).length+'件'+(pending?' ／ 発売決定 '+pending+'件':'')
 $('#results').className='discIndex'
 const discRow=r=>{
  const description=!r.announced&&!r.bonus&&r.shows.length?'公演日 '+r.desc:r.desc
  const dates=r.shows.map(e=>'<a href="'+href('event',e)+'">'+esc((r.bonus||r.announced?e.day+' ':'')+(e.name.match(/(?:DAY[12](?: [昼夜]公演)?|[昼夜]公演)$/i)?.[0]||'公演'))+' セトリ ›</a>').join('')
  if(r.announced)return '<article class="discPending"><div><span class="discBonus">発売決定</span><h3><a href="'+href('video',r.discs[0])+'">'+esc(shortDisc(r.title))+' ›</a></h3><p>'+esc(description)+'</p></div><div><small>関連公演（収録日程は未確認）</small><div class="discDates">'+dates+'</div></div></article>'
  const products=r.discs.map(v=>'<a href="'+href('video',v)+'">'+esc(shortDisc(v.name))+' ›</a>'+(v.day?'<small>発売日 '+esc(v.day)+'</small>':'')).join('')
  return '<article><div><span class="'+(r.bonus?'discBonus':'discMain')+'">'+(r.bonus?'特典':'本編')+'</span><h3>'+esc(shortDisc(r.title))+'</h3><p>'+esc(description)+'</p><div class="discDates">'+dates+'</div></div><div><small>収録商品</small>'+products+(r.edition?'<p>'+esc(r.edition)+'</p>':'')+'</div></article>'
 }
 const title=(text,count)=>'<h2 class="discSection">'+text+' ・ '+count+'件</h2>'
 $('#results').innerHTML=(direct.length&&f.q?title('公演・収録内容に一致',direct.length):'')+direct.map(discRow).join('')+
  (related.length?title(direct.length?'同じ商品に収録':'商品情報に一致',related.length):'')+related.map(discRow).join('')||emptySearch(f.q)
 $('#more').hidden=true;return
 }

 if(k==='program'){
  $('#status').textContent=current.length+'件 ／ 全'+data.length+'件'
  $('#stats').innerHTML=programReport('番組の掲載漏れ','#program')
  if(f.mode==='アーカイブあり')$('#stats').innerHTML+='<p class="streamNote">公式の配信先を登録した回です。公開期間が終了した動画も含みます。</p>'
 }
 if(k==='radio'){
  const [prefix,max,unit]=f.radioView==='特別編'?['特別編',radioSpecials.length,'本']:f.radioView==='全配信'?['全配信',data.length,'件']:['本編',list.radio.length,'回']
  $('#status').textContent=prefix+' '+current.length+' ／ '+max+unit
 }
 if(k==='song'){
 const native=current.filter(x=>x.nativeRow)
 const base=unique(native.map(x=>x.name)).length
 const extra=current.length-native.length
 $('#status').textContent=extra&&!base?'その他の楽曲 '+extra+'曲':base+'曲'+(native.length>base?'（別版を含めて'+native.length+'枠）':'')+(extra?' ＋ その他 '+extra+'曲':'')
 if(otherSongs.length){
  const all=new URLSearchParams(query)
  all.set('scope','その他の楽曲も表示')
  if(current.length||otherSongs.length>3){
   const text=current.length?'ほかに '+otherSongs.length+'曲が一致':'その他の楽曲に '+otherSongs.length+'曲が一致'
   $('#stats').innerHTML='<a class="moreSongs" href="#song?'+esc(all.toString())+'">'+text+'　範囲を広げて表示 ›</a>'
  }
  if(!current.length){
   $('#status').textContent='その他の楽曲 '+Math.min(otherSongs.length,3)+'曲'+(otherSongs.length>3?'を抜粋':'')
   if(f.q?.trim())otherSongs.sort((a,b)=>songPriority(a,f.q)-songPriority(b,f.q))
   $('#results').className='grid'
   changeView(blocks)
   songPreview=otherSongs.slice(0,3)
   $('#results').innerHTML=songPreview.map(x=>resultCard(k,x)).join('')
   $('#more').hidden=true
   return
  }
 }
 }
 if(k==='song'&&f.q?.trim())current.sort((a,b)=>Number(songPriority(a,f.q)!==0)-Number(songPriority(b,f.q)!==0))
 if(k==='song'&&crossGameFilters.has(f.game)&&current.length&&!current.some(x=>x.versionHit)){
  gameSongList(current,crossGameFilters.get(f.game));return
 }
 if(k==='song'&&!f.q?.trim()&&(!f.sort||f.sort==='シャニソンシリーズ順')&&current.length&&!current.some(x=>x.versionHit)){seriesView(current);return}
 if(f.groupBy&&(k==='prism'?f.layout==='カード一覧':!f.layout)&&current.length){groupedView(k,current,f.groupBy);return}
 if($('#compare'))$('#compare').disabled=!$('#stats').innerHTML

 if(current.length&&k==='prism'&&f.layout==='曲ごとの表'){$('#results').className='';$('#results').innerHTML='<p class="matrixExplanation tableHint">表を横にスクロールすると、映像・歌い分け・音源公開日も確認できます。</p>'+implementationTable(f.sort==='シリーズ順'?axeOrder(current):current);$('#more').hidden=true;return}
 const table=k==='prism'&&(!f.layout||f.layout==='CDシリーズ × ユニット')
 $('#results').className=table?'':k==='member'?'profiles':k==='program'||k==='radio'?'airList':'grid'
 if(multiViews.includes(k))changeView(blocks)
 if(table&&current.length){
  $('#results').innerHTML=matrix([...current].sort((a,b)=>Number(a.id)-Number(b.id)),!f.layout,matrixColumn,showBlanks,!!f.q)
  const change=(value,blanks,source)=>{
   matrixColumn=value;showBlanks=!!value&&blanks
   update()
   const focus=source==='shortcut'?[...main.querySelectorAll('.unitShortcuts button')].find(el=>el.dataset.unitCol===value):source==='blanks'?$('#emptyBands'):null
   ;(focus||$('.matrixFocus select'))?.focus({preventScroll:true})
  }
  $('.matrixFocus select').onchange=e=>change(e.target.value,showBlanks)
  if($('#emptyBands'))$('#emptyBands').onchange=e=>change(matrixColumn,e.target.checked,'blanks')
  for(const btn of main.querySelectorAll('[data-unit-col]'))btn.onclick=()=>change(btn.dataset.unitCol,showBlanks,'shortcut')
  if($('.matrixNav select'))$('.matrixNav select').onchange=e=>{
   if(e.target.value)$('#section'+e.target.value).scrollIntoView()
   e.target.selectedIndex=0
  }
  for(const btn of main.querySelectorAll('[data-jump]'))btn.onclick=()=>$('#section'+btn.dataset.jump).scrollIntoView()
  $('#more').hidden=true
  return
 }
 $('#results').innerHTML=current.length||(k==='rank'&&!$('#rankWarnings').hidden)?'':emptySearch(f.q)
 shown=0;more()
 }
 for(const el of controls){el.value=f[el.id]||'';if(el.tagName==='SELECT'&&el.selectedIndex<0)el.selectedIndex=0;el.oninput=update}
 if(k==='rank')$('#until').onchange=e=>{if(!e.target.value)e.target.value=e.target.max;update()}
 const multi=attachChoices(k,params,controls,update)
 const logic=$('#logic')
 if(logic){
 const box=multi.pickers.get('person')?.box
 if(k==='song'){
  logic.closest('label').firstChild.textContent='複数の歌唱名義'
  logic.setAttribute('aria-label','音源・公演それぞれの名義を複数選んだ場合')
  logic.options[0].textContent='いずれか（OR）'
  logic.options[1].value='全員';logic.options[1].textContent='全員（AND）'
 }else if(box){
 const holder=logic.closest('label')
 box.querySelector('.pickList').prepend(logic)
 logic.setAttribute('aria-label','複数の名前を選んだ場合')
 logic.options[0].textContent='いずれか（OR）'
 logic.options[1].value='全員';logic.options[1].textContent='全員（AND）'
 holder?.remove()
 }
 }
 $('#sort').addEventListener('change',()=>{personal.sort??={};personal.sort[k]=$('#sort').value;persist()})
 $('#q').addEventListener('change',e=>noteSearch(e.target.value))
 const facets=k==='event'?eventFilters(params,update,multi):null
 $('#stats').onclick=e=>{
  const b=e.target.closest('[data-cast]')
  if(!b)return
  if(k==='radio'||k==='program'){location.hash=mediaFilterHref(k,'person',b.dataset.cast);return}
  const picker=multi.pickers.get('person')
  if(picker)picker.set(parts(b.dataset.cast));else $('#person').value=b.dataset.cast
  update()
 }
 $('#more').onclick=more
 $('#clear').onclick=()=>{
  const order=$('#sort').value
  window.history.replaceState(null,'','#'+k+(order?'?'+new URLSearchParams({sort:order}):''))
  start()
 }
 update()
}
// Resolve an old bookmark only if the catalog yields a single destination.
// A size annotation doesn't identify a new recording. Keep names like
// Migratory Echoes (アンティーカ Ver.) intact when removing it.
function oldItem(k,id){
 if(k==='links'&&/^\d+$/.test(id))return list.links.find(x=>x.legacy===Number(id))
 if(k==='song'){
  const key=norm(id).replace(/\(歌唱(?:無し|なし)\)$/,'')
   .replace(/\((?:short|full|ショート|フル|medley|メドレー)(?:size|サイズ)?(?:ver\.?)?\)$/,'')
  const alias=songAliases.get(id)
  return (alias&&songMap.get(alias))||canonicalSongs.get(key)
 }
 const name=kanaKey(id)
 if(!name)return
 if(k==='radio'){
  const number=name.match(/^#?第?(\d{1,5})回?$/)
  if(number)return list.radio.find(x=>Number(x.id)===Number(number[1]))
 }
 if(k==='creator')return list.creator.find(x=>x.id===model.creatorKey(id))
 if(k==='costume'&&id==='スターリー・フューチャース')return list.costume.find(x=>x.name==='スターリー・フューチャーズ')
 const results=(k==='radio'?radioCatalog:list[k]).filter(x=>kanaKey(x.name)===name||
  k==='album'&&(albumExact(x,name)||x.disc.legacyIds?.includes(id))||
  k==='member'&&x.personKeys.includes(name)||
  k==='venue'&&x.aliases.some(n=>kanaKey(n)===name))
 if(results.length===1)return results[0]
}
function missingItem(k,id){
 const label=labels[k]||(k==='covers'?'カバー・合同曲':'項目')
 const term=Array.from(id).slice(0,100).join('')
 const lookup=term&&!/^[\da-f]{18,}$/i.test(term)?'?q='+encodeURIComponent(term):''
 main.innerHTML='<a href="#'+k+'">← '+esc(label)+'へ</a><section class="panel missingItem">'+
  '<h1>この項目は見つかりません</h1><p>名前が変わったか、掲載が終了した可能性があります。</p>'+
  '<div class="quick"><a href="#search'+lookup+'">'+(lookup?'この名前で再検索':'横断検索を開く')+'</a></div></section>'
}
function render(){
 main.classList.remove('airCompact')
 const [path,args]=location.hash.slice(1).split('?')
 const [key,...segments]=path.split('/')
 const id=segments.join('/')
 let canonicalPath=path,decoded=id
 if(id)try{decoded=decodeURIComponent(id);canonicalPath=key+'/'+encodeURIComponent(decoded)}catch{}
 const params=new URLSearchParams(args)
 if(key==='song'&&id){
  // Old bookmarks still contain the setlist spelling.
  const title=decoded
  if(isTalk(title)){
   window.history.replaceState(window.history.state,'','#event?'+new URLSearchParams({q:title}))
   return render()
  }
 }
 if(key==='bonus'){
 const q=db.bonus[Number(id)]?.[0]||params.get('q')||''
 window.history.replaceState(null,'','#video?'+new URLSearchParams({q,discMode:'特典のみ'}));return render()
 }
 if(key==='shows'||key==='external'){
 window.history.replaceState(null,'','#program')
 return render()
 }
 const k=key||new URLSearchParams(location.search).get('page')||'home'
 // Direct links and hash navigation use the same initialization path.
 const searching=k==='search'&&params.get('q')
 if(searching||k==='attendance')indexAttendance()
 if(searching||k==='links'||k==='radio')indexVideoLinks()
 if(searching||['member','costume','rank'].includes(k)||id&&['song','event'].includes(k))indexHistories()
 if(searching||['song','venue','scope','rank','covers','guestShow'].includes(k)||id&&['event','member','creator','costume'].includes(k))covers??=coverArchive()
 dialog.close();document.querySelectorAll('nav a,footer a').forEach(a=>{
  const active=a.hash==='#'+k
  a.classList.toggle('active',active)
  if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 })
 window.scrollTo(0,0)
 main.style.cssText=Object.hasOwn(colors,k)?colors[k]:''
 main.dataset.page=k
 if(Object.hasOwn(labels,k))recentPages(k)
 if(k==='scope'){
 main.innerHTML='<h1>集計設定</h1><p>楽曲一覧・楽曲詳細・ランキングと、会場ごとの披露楽曲に共通で使います。</p>'+covers.scope()+'<div class="quick"><a href="#rank">ランキングを見る</a><a href="#song">楽曲を見る</a><a href="#venue">会場一覧を見る</a></div>'
 $('.coverScope').open=true;covers.bind();return
 }
 if(['quiz','planner','memories','orderquiz','recall','duolive','bestlive','coverwish'].includes(k)){
   indexHistories()
   covers??=coverArchive()
   if(k==='bestlive'||k==='coverwish')return livePicks.open(k,params)
   if(k==='memories')return liveMoments.open(params)
   if(k==='recall')return recallGame.open(params)
   if(k==='duolive')return duoLive.open()
   if(k==='orderquiz')return orderQuiz.open(params)
   return k==='quiz'?liveQuiz.open():livePlanner.open()
 }
 if(k==='cards')return cardBrowser.open(params)
 if(k==='costume'&&!id&&params.get('wear')==='posts')return wardrobePosts.open(params)
 if(k==='costume'&&!id&&['none','cycle'].includes(params.get('wear')))return cardBrowser.outfits(params)
 if(k==='relationship')return showCastRelations(params)
 if(k==='mine')return account()
 if(k==='works')return works.page(params)
 if(k==='guidebook')return guide()
 if(k==='sources')return provenance()
 if(k==='report')return feedback(params)
 if(archive.view(k,params))return
 if(k==='attendance')return attendance(params,decoded)
 if(k==='search'){const q=params.get('q')||'';search(q);mountTextRecords(main,k,q,params.get('official')==='1');return}
 if(!Object.hasOwn(labels,k))return home()
 let x=id&&(k==='radio'?radioCatalog:list[k]).find(v=>href(k,v)==='#'+canonicalPath)
 if(id&&['song','event','album','member','creator','costume','venue','program','radio','links','video'].includes(k)){
  if(!x)x=oldItem(k,decoded)
  if(!x)return missingItem(k,decoded)
  const resolved=href(k,x)
  if(resolved!=='#'+path)window.history.replaceState(window.history.state,'',resolved+(args?'?'+args:''))
 }
 if(k==='venue'){
  if(x){venueDetail(x,params);setupBack()}
  else venueIndex(params)
  return
 }
 if(x){detail(k,x);if(k==='album')albumTrackSearch(x.disc);if(x.unitStyle)main.style.cssText+=';'+x.unitStyle;const head=document.createElement('section');head.className='detailHead';const title=$('h1');title.before(head);head.append(title);while(head.nextElementSibling?.matches(k==='song'?'p,.songMetrics,.moreText':'p'))head.append(head.nextElementSibling)
 if(k==='event'){
 head.classList.add('eventHeading')
 head.style.cssText=unitStyleForKind(x.tag,x.name)
 const tags=head.nextElementSibling
 if(tags?.matches('.showLabels')){
 head.querySelector('.pill')?.remove()
 head.append(tags)
 }
 }
 setupBack();return}
 if(k==='costume'&&liveCostumePoll.show(params))return
 browse(k,params)
 if(k==='costume')$('h1').insertAdjacentHTML('afterend',cardBrowser.wardrobeTabs(false)+wardrobePosts.entry()+cardBrowser.liveOptions(params))
 if(k==='costume'){liveCostumePoll.mount();if($('.crEntry'))$('.ccNotice')?.remove()}
 mountTextRecords(main,k,params.get('q')||'',params.get('official')==='1')
 $('h1').insertAdjacentHTML('afterbegin','<i class="pageIcon">'+icon(k)+'</i>')
}
function setupBack(){
 const a=$('main>a'),state=window.history.state
 if(state?.mode&&$('#setmode'))document.querySelector('[data-mode="'+state.mode+'"]')?.click()
 const source=state?.source
 if(!a||!source)return
 const trackList=main.dataset.page==='venue'&&source.hash.split('?')[0]===location.hash.split('?')[0]
 a.textContent='← '+(trackList?'披露楽曲':source.title)+'に戻る'
 a.href=source.hash
 a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();window.history.back()}}
}
let pending
main.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.ctrlKey||e.metaKey||e.defaultPrevented||a.hash===location.hash)return
 const state={top:scrollY,expandedRoster:[...document.querySelectorAll('.roster')].map(el=>!el.querySelector('.action')),showCount:document.querySelectorAll('.shows .record:not([hidden])').length,count:Number($('#more')?.dataset.shown||0),opened:[...document.querySelectorAll('main details')].map(el=>el.open&&!el.classList.contains('pickMany'))}
 state.filtersOpen=$('#toggle')?.getAttribute('aria-expanded')==='true'
 const worn=a.closest('dialog.wearHistory')
 state.wornSong=worn?.dataset.song||null
 state.wornScroll=worn?.scrollTop||0
 state.linkTop=a.getBoundingClientRect().top
 // Save the occurrence as several table cells can point to the same song.
 state.link=a.hash
 state.occurrence=[...main.querySelectorAll('a[href^="#"]')].filter(el=>el.hash===a.hash).indexOf(a)
 state.scrollAreas=[...main.querySelectorAll('.prismCross,.dataScroll')].map(el=>[el.scrollLeft,el.scrollTop])
 remember(state)
 pending={role:main.dataset.page==='creator'?$('#tag')?.value:'',hash:location.hash||'#home',title:$('main h1')?.textContent||'前のページ',dest:a.hash}
})
window.history.scrollRestoration='manual'
function start(){
 if(loadSection(start))return
 if(pending?.dest===location.hash&&!window.history.state)remember({source:pending})
 pending=null
 render()
 archive.decorate()
 analyticsView()
 const state=window.history.state
 if(state?.filtersOpen&&$('#toggle')?.getAttribute('aria-expanded')==='false')$('#toggle').click()
 if(state?.opened)document.querySelectorAll('main details').forEach((el,i)=>{if(state.opened[i]!=null){el.open=state.opened[i]}})

 if(state?.top==null&&setlistEntry()){
  $('#eventSongs')?.scrollIntoView({block:'start',behavior:'instant'})
 }
 if(state?.top!=null){
 const more=$('#more')
 // Restore paged results by loaded item count, independent of each view's markup.
 for(let n=0;n<100&&more&&!more.hidden&&Number(more.dataset.shown)<state.count;n++)more.click()
 if(state.scrollAreas)main.querySelectorAll('.prismCross,.dataScroll').forEach((el,i)=>{
  const pos=state.scrollAreas[i]
  if(pos)el.scrollTo({left:pos[0],top:pos[1],behavior:'instant'})
 })
 window.scrollTo({top:state.top,behavior:'instant'})
 if(state.link){
  const a=[...main.querySelectorAll('a[href^="#"]')].filter(el=>el.hash===state.link)[state.occurrence]
  if(a?.getClientRects().length){
   // A reflow (including screen rotation) can change the height of earlier rows.
   if(Number.isFinite(state.linkTop)&&state.linkTop>=0&&state.linkTop<innerHeight){
    const dy=a.getBoundingClientRect().top-state.linkTop
    if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'})
   }
   a.focus({preventScroll:true})
  }
 }
 }
}
window.onhashchange=start
const backTop=document.createElement('button')
backTop.textContent='↑'
backTop.className='backTop'
backTop.setAttribute('aria-label','ページ上部へ戻る')
backTop.hidden=true
backTop.onclick=()=>window.scrollTo(0,0)
document.body.append(backTop)
window.addEventListener('scroll',()=>{backTop.hidden=scrollY<innerHeight*1.25},{passive:true})

// Personal preferences never leave this browser.
const localKey='shiny-colors-live-db.preferences.v1'
let personal={}
try{
 const saved=JSON.parse(localStorage.getItem(localKey))
 if(saved&&typeof saved==='object'&&!Array.isArray(saved)){
  personal=saved
  delete personal.youtube
  // A stale item must not prevent the other saved conditions from opening.
  for(const k of ['filters','recent','queries']){
   if(Array.isArray(saved[k]))personal[k]=saved[k].filter(x=>typeof x?.name==='string'&&typeof x.path==='string'&&x.path.startsWith('#'))
  }
  if(!personal.sort||typeof personal.sort!=='object'||Array.isArray(personal.sort))delete personal.sort
 }
}catch{}
const savedList=k=>Array.isArray(personal[k])?personal[k]:[]
function persist(quiet=false){
 try{localStorage.setItem(localKey,JSON.stringify(personal));return true}
 catch{if(!quiet)flash('この端末に保存できないため、今回だけ反映します');return false}
}
function flash(text){
 let box=$('#notice')
 if(!box){box=document.createElement('div');box.id='notice';box.setAttribute('role','status');document.body.append(box)}
 box.textContent=text;box.hidden=false;clearTimeout(box.timer);box.timer=setTimeout(()=>box.hidden=true,2700)
}
function collect(k,name,path,cap=60){
 if(!path?.startsWith('#')||!name)return
 personal[k]=[{name,path},...savedList(k).filter(x=>x.path!==path)].slice(0,cap)
 return persist(k!=='filters')
}
function noteSearch(term){
 if(personal.private||!term?.trim())return
 const q=term.trim().slice(0,160)
 collect('queries',q,'#search?q='+encodeURIComponent(q),12)
}
function userLinks(k,limit=60){
 return savedList(k).filter(x=>typeof x.path==='string'&&x.path.startsWith('#')&&[...Object.keys(labels),'covers','guestShow','search','home'].includes(x.path.slice(1).split(/[/?]/)[0])).slice(0,limit).map(x=>{
  const name=esc(x.name)
  if(k!=='recent')return '<a href="'+esc(x.path)+'">'+name+'</a>'
  const page=x.path.slice(1).split(/[/?]/)[0]
  const title=name.replace(/^THE IDOLM@STER SHINY COLORS\s+/i,'').replace(/^参加履歴　/,'')
  return '<a href="'+esc(x.path)+'"><small>'+esc(labels[page]||'詳細')+'</small><span>'+title+'</span></a>'
 }).join('')
}
function account(){

 main.innerHTML='<a href="#home">← ホーム</a><h1>マイページ</h1><p class="muted">このブラウザだけに保存します。端末間の同期はありません。</p>'+


 [['filters','保存した検索条件'],['recent','最近見た項目'],['queries','検索履歴']].map(([k,t])=>'<section class="libraryShelf"><h2>'+t+'</h2>'+savedList(k).map((x,i)=>x.path.startsWith('#')?'<div><a href="'+esc(x.path)+'">'+esc(x.name)+'</a><button data-remove="'+k+'" data-index="'+i+'" aria-label="'+esc(x.name)+'を削除">削除</button></div>':'').join('')+(!savedList(k).length?'<p>まだありません</p>':'')+'</section>').join('')+
 '<label class="privacy"><input id="noHistory" type="checkbox" '+(personal.private?'checked':'')+'>閲覧・検索履歴を残さない</label><p class="pkPrivacy">履歴をオフにすると、ベストライブ盤とカバー希望リストは一時編集になります。オンに戻すと、以前の下書きを再び使えます。</p><div class="quick"><button id="eraseHistory">閲覧・検索履歴を消す</button><button id="resetSort">並び順の記憶を解除</button></div>'

 $('#noHistory').onchange=e=>{personal.private=e.target.checked;persist()}
 $('#eraseHistory').onclick=()=>{personal.queries=[];personal.recent=[];try{sessionStorage.removeItem('preview-recent')}catch{}persist();account()}
 $('#resetSort').onclick=()=>{personal.sort={};if(persist())flash('並び順を初期化しました')}
 main.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{savedList(b.dataset.remove).splice(+b.dataset.index,1);persist();account()})
}
function guide(){
 main.innerHTML='<a href="#home">← ホーム</a><h1>初めての方へ</h1><div class="helpGrid">'+[
 ['曲を探す','楽曲名や略称で検索。原曲歌唱の名義を押すと、その名義の音源を一覧にできます。','song','楽曲一覧'],
 ['ライブで誰が歌った？','公演の「出演者」「衣装」で曲ごとの情報を表示します。公式投稿やレポートは「映像・記事」から開けます。','event','公演'],
 ['誰が出演した？','参加履歴でキャスト別・アイドル別・公演別を選択。開催前の記録は予定で、参加実績には含めません。','attendance','参加履歴'],
 ['共演回を探す','出演者を複数選択し「全員」を選ぶと共演回、「いずれか」で各人の出演回をまとめて検索できます。','radio','シャニラジ'],
 ['キーワードと絞り込み','「せきねひとみ」「シャニラジ 414」「2026年12月20日」でも検索できます。空白で区切ると全語一致。いずれかの語で探す場合は OR を挟みます。例　放クラ OR アルスト。同じ分類内の複数選択は原則いずれかに一致。分類をまたぐとすべての条件に一致します。','search','横断検索'],
 ['フルだけを集計する','楽曲ランキングの詳細条件で「フルのみ」を選びます。尺の記載がない演奏はフルとして扱い、ショートとメドレーは除きます。','rank?rankSize=フルのみ','フルのみのランキング'],
 ['登録数の違い','楽曲は登録曲が基本です。別尺をまとめ、ライブ限定曲は範囲を広げて探せます。実装表には別版や予定枠、ランキングには対象内で披露された曲を含みます。','prism','シャニソン実装'],
 ['披露回数と公演数','同じ公演で2回歌えば2回・1公演です。楽曲詳細には外部カバーを含む全履歴、順位には集計設定の対象だけを使用。トークのみは曲数に含めません。','rank','集計設定と順位'],
 ['キャスト個人名義','本人名義での歌唱は初期集計から外し、楽曲の披露履歴とキャストの参考記録に残しています。役としての歌唱か不明な回は「名義未確認」と表示し、アイドルの歌唱記録から分けています。','scope','出演名義の設定'],
 ['会場から探す','公演一覧の実会場を旧称も含めてまとめています。昼夜やDAY別はそれぞれ1公演です。開催予定は開催回数に含めません。披露楽曲は共通の集計設定に従い、歌唱なし・トークのみを除きます。','venue','会場一覧'],
 ['歌唱区分','原曲メンバーのみは原曲メンバーの一部も含みます。合同歌唱は他ブランドなどとの共演、外部カバーは外部の出演者による歌唱です。判定保留は登録情報から確定できない記録です。','covers','カバー・合同歌唱'],
 ['続きから見る','一覧で検索条件を保存できます。並び順はページごとに記憶します。','mine','マイページ']
 ].map(([h,t,k,n])=>'<section><h2>'+h+'</h2><p>'+t+'</p><a href="#'+k+'">'+n+' →</a></section>').join('')+'</div><a href="#sources">サイト情報・出典・誤り報告 →</a>'
}
function provenance(){
 const refs=[
 ['アイドルマスター ポータル','https://idolmaster-official.jp/','公演概要・出演者・公式発表'],
 ['ランティス','https://shinycolors.lantis.jp/','CD・収録曲・発売記念イベント'],
 ['アイドルマスター楽曲メモ（music765plus）','https://music765plus.com/オープンデータ','配布データから一部の公演・曲順・歌唱者を抽出し、当サイトの分類に合わせて整理しています。'],
 ['アイマスDB','https://imas-db.jp/','楽曲・CD・イベント情報'],
 ['HISTORY OF IM@S WORLD','https://imas-history.com/','年表・活動記録']]
 main.innerHTML='<a href="#home">← ホーム</a><h1>サイト情報・出典</h1><section class="panel"><h2>SHINY COLORS LIVE DATABASE</h2><p>ファンが運営する非公式の記録サイトです。株式会社バンダイナムコエンターテインメントおよび関係各社とは関係ありません。</p><p>作品名・登場人物名・楽曲などの権利は各権利者に帰属します。動画は外部サイトへのリンクやYouTubeの埋め込みでご案内しています。</p><p>更新日　'+esc(db.asOf.slice(0,10))+'</p></section>'+
 '<section class="panel"><h2>参考にしているサイト</h2>'+refs.map(([name,url,t])=>'<p>'+outside(url,name)+'<br><small>'+t+'</small></p>').join('')+'<p>公演と楽曲の分類は当サイト独自のものです。掲載情報には未確認の項目もあります。内容に違いがある場合は公式発表をご確認ください。</p><a href="#guidebook">集計ルールと使い方 →</a></section>'+
 '<section class="panel"><h2>資料と出典の扱い</h2><p><a href="#works">漫画・書籍・アニメ</a>では出版社の商品ページやWeb連載、アニメの公式サイトや各話の告知、公式4コマの掲載元にリンクしています。公開範囲や販売状況は各掲載先でご確認ください。</p><p>4コマの登場人物は、公式投稿や作品のほか、'+outside('https://shinycolors.wiki/wiki/4Koma_Manga','ShinyColors Wiki の4コマ一覧')+'も参考に、日本語名で整理しています。</p><p><a href="#articles">インタビュー資料</a>には掲載元と原文へのリンクを記載しています。見出しは内容を短くまとめたものです。掲載日とリンクを確認した日は別に表示しています。閲覧状況は掲載元で変わる場合があります。</p><p>資料のCSVにも掲載元と原文URLを収録しています。記事やデータを再利用する際は、各掲載元の利用条件をご確認ください。</p>'+outside('https://info.imas-db.jp/about/reffer/','アイマスDBの引用・転載・転用について')+'</section>'+
 '<section class="panel"><h2>セトリとクイズのデータ</h2><p>セトリの下書きやクイズの成績は、このブラウザ内で扱います。共有用のリンクは機能の入口です。下書きやメモはリンクに含まれません。投稿や共有の前に、画像と本文に載せる内容をご確認ください。</p><p>他ブランドの楽曲名・読み・歌唱者は'+outside('https://api.fujiwarahaji.me/doc/','ふじわらはじめ')+'（'+outside('https://creativecommons.org/licenses/by-nc/4.0/deed.ja','CC BY-NC 4.0')+'）から抽出し、分類や表記を編集・補足しました。キャストと色の情報は'+outside('https://imas-db.jp/','アイマスDB')+'も参照しています。</p></section><section class="panel"><h2>アクセス解析・保存データ</h2><p>公開版では、許可した場合のみGoogle Analyticsを使ってページの種類ごとの利用状況を集計します。GoogleがCookieや端末情報を処理します。広告目的には使用しません。サイト内検索語や選択した人物名は計測項目に含めません。</p><p>閲覧履歴と保存した検索条件はブラウザ内に保存され、マイページで管理できます。</p>'+outside('https://policies.google.com/technologies/partner-sites?hl=ja','Googleによるデータの使用')+'<p id="gaSettings"></p></section>'+
 '<section class="panel"><h2>YouTubeの再生</h2><p>再生を押すとYouTubeの標準プレーヤーが開きます。視聴にはYouTubeのアカウントやCookieの設定が適用される場合があります。</p><p>Premiumで広告が出る場合は、このサイトと同じブラウザで契約中のアカウントにログインしているか、YouTubeのCookieがブロックされていないかをご確認ください。</p><div>'+outside('https://support.google.com/youtube/answer/7437519?hl=ja','広告が出る場合のYouTubeヘルプ')+'</div></section>'+
 '<section class="panel"><h2>お問い合わせ</h2><p><a href="#report">記録の誤りを報告する →</a></p><p>掲載内容や権利についてのご連絡は運営者までお願いします。</p>'+outside('https://x.com/seinarish','X　@seinarish')+'</section>'
}
function programReport(title,from){
 return '<p class="streamNote">掲載漏れの番組がありましたら、<a href="#report?'+esc(new URLSearchParams({title,from}).toString())+'">こちらから番組名・出演者をお知らせください</a>。放送日や公式URLも分かる範囲でお願いします。</p>'
}
function feedback(p){
 const path=(p.get('from')||'').split('?')[0]
 const from=/^#[a-zA-Z]+(?:\/[^\s#]+)?$/.test(path)?'https://seinarish.github.io/shiny-colors-live-db/'+path:''
 const contact=outside('https://x.com/seinarish','運営者のX（@seinarish）')
 main.innerHTML='<div class="issuePage"><h1>誤りの報告</h1>'+
 '<p>報告文を確認してから、GitHubかXで運営者にご連絡ください。訂正は運営者が内容を確認してから行います。</p>'+
 '<form class="issueForm"><label>対象ページ・項目<input name="page" value="'+esc(p.get('title')||'')+'" placeholder="例：公演名や曲名" required></label>'+
 '<label>誤りと正しい内容<textarea rows="4" name="body" placeholder="例：3曲目の歌唱者に〇〇さんが抜けています。" required></textarea></label>'+
 '<label>参考情報・URL（任意）<input name="source" placeholder="例：公式の公演レポートのURL"></label>'+
 '<p>個人情報は記入しないでください。ここでは送信されません。</p><button>報告文を確認する</button></form>'+
 '<section id="issueOut" tabindex="-1" hidden></section><p class="issueContact">掲載内容や権利に関するお問い合わせは '+contact+' へ。</p></div>'
 const form=$('.issueForm'),out=$('#issueOut')
 form.oninput=e=>{e.target.setCustomValidity('');out.hidden=true;out.replaceChildren()}
 form.onsubmit=e=>{
 e.preventDefault()
 for(const field of form.querySelectorAll('[required]')){
  if(!field.value.trim()){field.setCustomValidity('内容を入力してください');field.reportValidity();return}
 }
 const get=name=>form.elements.namedItem(name).value.trim()
 const text=['【対象】'+get('page'),from,'\n【訂正内容】\n'+get('body'),get('source')&&'\n【参考】\n'+get('source')].filter(Boolean).join('\n')
 const endpoint='https://github.com/seinarish/shiny-colors-live-db/issues/new'
 const draft=endpoint+'?'+new URLSearchParams({title:'訂正依頼　'+Array.from(get('page')).slice(0,100).join(''),body:text})
 const prefill=draft.length<=6000
 out.innerHTML='<h2>報告文の確認</h2><textarea aria-label="報告文" readonly rows="6">'+esc(text)+'</textarea>'+
 '<div class="quick"><button type="button">コピー</button><a download="訂正依頼.txt" href="data:text/plain;charset=utf-8,'+encodeURIComponent(text)+'">テキスト保存</a></div>'+
 '<h3>GitHubで報告する</h3><p>ログインが必要です。'+(prefill?'次のリンクで報告文がGitHubに渡ります。':'長い報告文はコピーして投稿画面に貼り付けてください。')+'<strong>GitHubで投稿を確定すると、内容とアカウント名が公開されます。</strong></p>'+
 '<div class="issueSend">'+outside(prefill?draft:endpoint,'GitHubの投稿画面を開く')+'</div>'+
 '<h3>Xで連絡する</h3><p>報告文をコピーして '+contact+' へお送りください。</p>'
 out.querySelector('button').onclick=async()=>{try{await navigator.clipboard.writeText(text);flash('コピーしました')}catch{out.querySelector('textarea').select();flash('選択した文をコピーしてください')}}
 out.hidden=false;out.focus({preventScroll:true});out.scrollIntoView({block:'start'})
 }
}

function mobileTools(){
 const k=main.dataset.page
 if(!$('#results'))return
 const tools=main.querySelector('.tools')
 if(!tools)return
 const row=document.createElement('div')
 row.className='listHeader'
 const opt=document.createElement('details')
 opt.className='listOps'
 opt.innerHTML='<summary>表示・保存</summary><div></div>'
 const status=$('#status')
 if(!status)return
 const area=opt.querySelector('div')
 for(const node of [...main.querySelectorAll(':scope > .action,:scope > .viewChoice,:scope > .saveTools,:scope > .listNote')]){
 if(node.id==='compare'||node.id==='attView')continue
 if(node.classList.contains('saveTools')){
  const actions=document.createElement('div')
  actions.className='saveActions'
  actions.append(...node.querySelectorAll(':scope > :not(summary)'))
  area.append(actions);node.remove()
 }else area.append(node)
 }
 if(k==='attendance'){
 const extra=document.createElement('details')
 extra.innerHTML='<summary>参加状況・開催年・日付順・発売記念</summary>'
 const dates=$('.attDates')
 dates.before(extra);extra.append(dates)
 dates.prepend($('#state'))
 if($('#state').value||$('#attYear').value||$('#attOrder').value||!$('#attRelease').checked)extra.open=true
 }
 if(k==='rank'){
 const group=tools.querySelector('.promoted')
 if(group&&$('#rankSongs'))$('#rankSongs').setAttribute('aria-label','集計する楽曲')
 if(group){
 group.classList.add('rankPick')
 $('#options').prepend(group)
 $('#toggle').hidden=false
  }
 }
 const buttons=[...main.querySelectorAll(':scope > .action')]
 if(area.childElementCount||buttons.length){
 status.before(row);row.append(status,...buttons)
 if(area.childElementCount)row.append(opt)
 }
}
function addPersonalTools(){
 if(['cards','quiz','planner','relationship','memories','orderquiz','recall','duolive','bestlive','coverwish'].includes(main.dataset.page)||main.querySelector('.ccPage'))return
 const k=main.dataset.page
 const path=location.hash.split('?')[0]||'#home'
 let title=main.querySelector('h1')?.textContent.trim()||'ホーム'
 if(k==='attendance'&&main.querySelector(':scope > h2')&&!$('.missingItem')){
  title+='　'+main.querySelector(':scope > h2').textContent
  if(!personal.private)collect('recent',title,location.hash,20)
 }
 if(path.includes('/')&&Object.hasOwn(list,k)&&!$('.missingItem')){
 if(!personal.private)collect('recent',title,path,20)

 }
 if($('#results')||$('#finder')||k==='search'&&$('.global input').value){
 const tools=document.createElement('details')
 tools.className='saveTools'
 tools.innerHTML='<summary>条件を保存・共有</summary><div class="quick"><button>この条件を保存</button><button>リンクをコピー</button><a href="#mine">保存済み</a></div><small>リンクにはこの端末の共通集計設定は含まれません。</small>'
 const parent=$('#status')||$('#finder')||main.querySelector('form')
 parent?.after(tools)
 tools.querySelector('button').onclick=()=>{
 const p=new URLSearchParams(location.hash.split('?')[1])
 const desc=[...p.values()].filter(Boolean).join('・')
 const name=prompt('保存名',title+(desc?'　'+desc:''))
 if(!name?.trim())return
 if(collect('filters',name.trim(),location.hash))flash('マイページに保存しました')
 }
 tools.querySelectorAll('button')[1].onclick=async()=>{try{await navigator.clipboard.writeText(location.href);flash('リンクをコピーしました')}catch{prompt('リンクをコピー',location.href)}}
 }
 if(!['report','mine'].includes(k)){
 main.insertAdjacentHTML('beforeend','<div class="pageHelp"><a href="#guidebook">使い方・集計ルール</a><a href="#sources">サイト情報・出典</a><a id="flagIssue" href="#report">誤り報告</a></div>')
 $('#flagIssue').href='#report?'+new URLSearchParams({from:path,title})
 }
}
const kanaKey=s=>norm(String(s)).replace(/[’‘]/g,"'").replace(/〜/g,'~').replace(/礒部花凛/g,'礒部花凜').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
const synonyms=[['放クラ','放課後クライマックスガールズ'],['イルミネ','イルミネーションスターズ'],['アンティーカ','l’antica','lantica'],['アルスト','アルストロメリア'],['ストレイ','ストレイライト'],['ノクチル','noctchill'],['シーズ','shhis'],['コメティック','cometik'],['シャニラジ','シャイニーカラーズはばたきラジオステーション'],['ヒカリのディスティネーション','ヒカリのdestination'],['ゲットオーバー','GET OVER','GETOVER'],['イミテーションゴースト','Imitation Ghost'],['アニサマ','Animelo Summer Live','ANISAMA'],['リスアニ','LISANI'],['セツナビート','SETSUNA BEAT'],['ムゲンビート','MUGEN BEAT'],['シンギュラリティ','S/N-GUL4R1TY','singularity'],['スティルブルー','Still blue'],
 ['リフラクションズ','REFRAC7IONS','REFRACTIONS','PJ:REFRAC7IONS','プロジェクトリフラクションズ'],
 ['AXE8','アクシーズ','ReLightAXE8','リライトアクシーズ','プロジェクトリライトアクシーズ'],
 ['I’m a Cutie Finder','アイキュー','アイムアキューティーファインダー'],
 ['Fumage','フュマージュ','フマージュ','ヒュマージュ'],
 ['Sonic Heart (and Signal)','ソニハ','ソニックハート','ソニック・ハート・アンド・シグナル'],
 ['Σ Desire','シグマ','シグマディザイア','シグマ・ディザイア'],
 ['ザ・ふたりトラベラー','ふたりトラベラー','ザふたりトラベラー'],
 ['彼岸流','ひがんりゅう'],
 ['No 1 feel alone','ノフィロ','ノーワンフィールアローン','ノーワン・フィール・アローン'],
 ['オーケストラ','オケマス','ORCHESTRA'],['上海','Shanghai'],
 ['Song for Prism','ソングフォープリズム','SFP'],
 ['BRILLI@NT WING','ブリリアントウィング','BRILLIANT WING'],
 ['FR@GMENT WING','フラグメントウィング','FRAGMENT WING'],
 ['GR@DATE WING','グラデートウィング','GRADATE WING'],
 ['L@YERED WING','レイヤードウィング','LAYERED WING'],
 ['PANOR@MA WING','パノラマウィング','PANORAMA WING'],
 ['CANVAS','キャンバス'],['ECHOES','エコーズ'],
 ['STARLIT SEASON','スターリットシーズン','スタマス']
].map(a=>a.map(kanaKey))
// Keep the series and volume together. Otherwise e.g. "WING 01" also
// matches WING releases whose dates contain 01, including all of 2018.
const numberedDiscs=new Map()
const sharedReleaseEvents=unique(list.event.map(x=>kanaKey(x.name)).filter(n=>n.includes('発売記念')&&/\d{2}[~/]\d{2}/.test(n)))
for(const disc of db.discs){
 const number=disc.shortTitle.match(/^(.+?)\s+(\d{2})(?:\s|$)/)
 if(!number)continue
 const [,label,no]=number,prefix=kanaKey(label),series=kanaKey(disc.series)
 const code=disc.readings?.find(v=>/^[a-z]{2}\d{2}$/i.test(v))?.slice(0,2)
 // Legacy series names must keep the issue number together as well (Synse-Side 02).
 const alternate=(disc.aliases||[]).map(kanaKey).filter(n=>n.length>no.length&&n.endsWith(no))
 const words=unique([prefix,series,...alternate.map(n=>n.slice(0,-no.length)),...(synonyms.find(group=>group.includes(series))||[]),code&&kanaKey(code),series.includes('円環')?'円環':''])
 const terms=unique([prefix+no,series+no,...alternate,...(disc.readings||[]).map(kanaKey)])
 // Some releases share one event, e.g. CANVAS 01〜04 or GR@DATE WING 02/03.
 for(const name of sharedReleaseEvents){
  if(!name.includes(prefix))continue
  const range=name.split(prefix)[1].match(/^(\d{2})([~/])(\d{2})/)
  if(range&&(range[2]==='/'?[range[1],range[3]].includes(no):range[1]<=no&&no<=range[3]))terms.push(prefix+range[0])
 }
 const aliases=unique(terms)
 for(const n of words)for(const suffix of [no,String(Number(no))])numberedDiscs.set(n+suffix,aliases)
 for(const r of disc.readings||[])numberedDiscs.set(kanaKey(r),aliases)
}
const volumeTerms=new Set(numberedDiscs.values())
function queryWords(group){
 const phrase=kanaKey(group)
 if(numberedDiscs.has(phrase)||synonyms.some(a=>a.includes(phrase))||nicknames.has(phrase))return [phrase]
 const words=group.trim().split(/\s+/),out=[]
 for(let i=0;i<words.length;){
  let end=Math.min(i+5,words.length)
  while(end>i+1&&!numberedDiscs.has(kanaKey(words.slice(i,end).join(''))))end--
  out.push(words.slice(i,end).join(''))
  i=end
 }
 return out
}
const personAliases=db.people.flatMap(([n,c,u])=>[[kanaKey(n),parts(c).map(kanaKey)],...parts(c).map(p=>[kanaKey(p),[kanaKey(n)]])])
const nicknames=new Map(personAliases)
// A writer can appear both with and without an affiliation in the credits.
// Match the displayed name against the same writer without adding the
// affiliation to individual recordings that did not credit one.
for(const [id,author] of authors){
 const full=kanaKey(author.name),bare=kanaKey(id)
 if(full!==bare)nicknames.set(full,unique([bare,...(nicknames.get(full)||[])]))
}
nicknames.set('しゃにそん',[kanaKey('Song for Prism')])
// Public names only. Keep these in step with the local member catalog.
const nameReadings={
    櫻木真乃: 'さくらぎまの', 関根瞳: 'せきねひとみ', 風野灯織: 'かざのひおり', 近藤玲奈: 'こんどうれいな',
    八宮めぐる: 'はちみやめぐる', 峯田茉優: 'みねだまゆ', 月岡恋鐘: 'つきおかこがね', 礒部花凜: 'いそべかりん',
    田中摩美々: 'たなかまみみ', 菅沼千紗: 'すがぬまちさ', 白瀬咲耶: 'しらせさくや', 八巻アンナ: 'やまきあんな',
    三峰結華: 'みつみねゆいか', 成海瑠奈: 'なるみるな', 希水しお: 'きすいしお', 幽谷霧子: 'ゆうこくきりこ',
    結名美月: 'ゆいなみづき', 小宮果穂: 'こみやかほ', 河野ひより: 'こうのひより', 園田智代子: 'そのだちよこ',
    白石晴香: 'しらいしはるか', 西城樹里: 'さいじょうじゅり', 永井真里子: 'ながいまりこ', 杜野凛世: 'もりのりんぜ',
    丸岡和佳奈: 'まるおかわかな', 有栖川夏葉: 'ありすがわなつは', 涼本あきほ: 'すずもとあきほ',
    大崎甘奈: 'おおさきあまな', 黒木ほの香: 'くろきほのか', 大崎甜花: 'おおさきてんか', 前川涼子: 'まえかわりょうこ',
    桑山千雪: 'くわやまちゆき', 芝崎典子: 'しばさきのりこ', 芹沢あさひ: 'せりざわあさひ', 田中有紀: 'たなかゆき',
    黛冬優子: 'まゆずみふゆこ', 幸村恵理: 'ゆきむらえり', 和泉愛依: 'いずみめい', 北原沙弥香: 'きたはらさやか',
    浅倉透: 'あさくらとおる', 和久井優: 'わくいゆう', 樋口円香: 'ひぐちまどか', 土屋李央: 'つちやりお',
    福丸小糸: 'ふくまるこいと', 田嶌紗蘭: 'たじまさらん', 市川雛菜: 'いちかわひなな', 岡咲美保: 'おかさきみほ',
    七草にちか: 'ななくさにちか', 紫月杏朱彩: 'しづきあずさ', 緋田美琴: 'あけたみこと', 山根綺: 'やまねあや',
    斑鳩ルカ: 'いかるがるか', 川口莉奈: 'かわぐちりな', 鈴木羽那: 'すずきはな', 三川華月: 'みかわはるな',
    郁田はるき: 'いくたはるき', 小澤麗那: 'おざわれな'
  }
for(const [name,reading] of Object.entries(nameReadings)){
 const key=kanaKey(name)
 nicknames.set(reading,unique([key,...(nicknames.get(key)||[])]))
}
const articleCastNames=new Map()
for(const [,names] of db.people)for(const n of parts(names)){
 articleCastNames.set(kanaKey(n),n)
 if(nameReadings[n])articleCastNames.set(kanaKey(nameReadings[n]),n)
}
for(const x of list.articles){
 x.text+=norm(x.people.map(n=>nameReadings[n]).filter(Boolean).join(' '))
 if(x.text.includes('高山祐介')||x.name.includes('勝股と高山'))x.text+=norm('高山P 高山祐介 たかやまゆうすけ')
}
for(const x of list.album){
 x.text+=norm(x.rows.flatMap(t=>parts(t.singer).map(n=>nameReadings[n])).filter(Boolean).join(' '))
}
const keywordCache=new Map()
// Restrict anniversary aliases to title tokens, keeping 5th distinct from 5.5th.
function anniversaryAliases(token){
 if(token==='半周年')return Array.from({length:10},(_,i)=>[i+'.5周年',i+'.5th']).flat()
 token=token.replace(/^しゃにます(?=\d)/,'')
 token=token.replace(/^(\d+)(?:周年半|半周年|・5周年)$/, '$1.5周年')
 const m=token.match(/^(\d+(?:\.5)?)(?:周年|st|nd|rd|th)(?:らいぶ|live)?$/)
 if(!m)return []
 const num=m[1],suffix=num.includes('.')||/1\d$/.test(num)?'th':({'1':'st','2':'nd','3':'rd'}[num.slice(-1)]||'th')
 const ordinal=num+suffix
 const special=num==='8'?['∞thlive']:num==='9'?['10-1thlive']:[]
 return [num+'周年',ordinal+'live',ordinal+'unitlive',ordinal+'anniversary',ordinal+'らいぶ',...special]
}
function compileQuery(q){
 if(keywordCache.has(q))return keywordCache.get(q)
 const key=q.normalize('NFKC').trim()
  .replace(/(\d+)\s+(colors\b)/gi,'$1$2')
  .replace(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})日?(?!\d)/g,(_,y,m,d)=>date(y+'/'+m+'/'+d))
  .replace(/(シャニラジ|しゃにらじ|シャイニーカラーズはばたきラジオステーション)\s*#?\s*第?\s*(\d{1,3})(?!\d)\s*回?/g,(_,title,id)=>title+' 第'+Number(id)+'回 ')
  .replace(/(^|\s)#/g,'$1').trim()
 const terms=key.split(/\s+OR\s+|[|｜]/i).map(group=>{
  const words=queryWords(group)
 return words.filter(Boolean).map(w=>{
 const token=kanaKey(w)
  if(numberedDiscs.has(token))return numberedDiscs.get(token)
  // A search for the official concert title must not match an unrelated
  // outfit named 隠匿シンギュラリティ. The phonetic query can still find both.
  const aliases=token==='s/n-gul4r1ty'||token==='singularity'?['s/n-gul4r1ty']:synonyms.find(a=>a.includes(token))||[]
  return unique([token,...anniversaryAliases(token),...(nicknames.get(token)||[]),...aliases])
 })}).filter(a=>a.length)
 if(keywordCache.size>100)keywordCache.clear()
 keywordCache.set(q,terms);return terms
}
function matchWords(x,q,k){
 if(!q?.trim())return true
 if(k==='works')q=q.normalize('NFKC').replace(/第?\d+(?:\.\d+)?[話巻期]/g,' $& ')
 if(x.eventKeys){
  const word=kanaKey(q).replace(/[?？]$/,'')
  if(word==='しんぎゅらりてぃ'||concertHints.some(([,hints])=>hints.includes(word)))return x.eventKeys.includes('|'+word+'|')
 }
 const a=compileQuery(q)
 const text=x.kanaSearch??kanaKey(x.text||'')
 return !a.length||a.some(group=>group.every(words=>words.some(w=>{
   // A joint release event links to all of its volumes, but its setlist
   // does not make every song a track of each volume.
   if(volumeTerms.has(words)&&(k==='song'||k==='rank'||k==='prism')){
    const entry=k==='prism'?songMap.get(x.song):x
    return kanaKey(entry?.discSearch||'').includes(w)
   }
  if(k==='works'&&/^(?:第?\d+(?:\.\d+)?[話巻期]|\d+)$/.test(w)){
   const [,n,suffix]=w.match(/^第?(\d+(?:\.\d+)?)([話巻期]?)$/)
   if(suffix)return x.indices[suffix]===Number(n)
   if(n.length<4)return x.indices['話']===Number(n)||x.indices['巻']===Number(n)
  }
  if(k==='radio'){
   const number=w.match(/^第?(\d{1,3})回?$/)
   if(number)return Number(number[1])===Number(x.id)
  }
  if(k==='articles'){
   if(/^\d{4}年?$/.test(w))return year(x)===w.slice(0,4)
   // A character mentioned in a technology article is not a cast interview.
   const actor=articleCastNames.get(words[0])
   if(actor)return x.people.includes(actor)
  }
  // Short concert initials must match a whole alias, not adjacent words.
  if(/^(sb|mb|md|うか|uka|lme)$/.test(w)&&(x.eventKeys||k==='event'||text.includes('||')))return (x.eventKeys||text).includes('|'+w+'|')
  // A show credit alone does not make a song part of the project.
  if(x.searchHints&&/^(?:りふらく(?:しょんず?)?|(?:pj:)?refrac[7t]ions|ぷろじぇくとりふらくしょんず)$/.test(w))return x.searchHints.includes('りふらく')
  // Numeric anniversary terms may only start on a number boundary.
  if(!/^\d+(\.5)?(?:周年|st|nd|rd|th)/.test(w))return text.includes(w)
  for(let i=text.indexOf(w);i>=0;i=text.indexOf(w,i+1)){
   if(!i||!/[.0-9]/.test(text[i-1]))return true
  }
  return false
 })))
}
function emptySearch(q){
 return '<section class="emptySearch"><h2>一致する記録がありません</h2><p>曲名の一部やキャスト名で探すか、絞り込みを減らしてください。</p><div class="quick">'+(q?'<a href="#search?q='+encodeURIComponent(q)+'">全体から探す</a>':'')+'<a href="#'+esc(main.dataset.page)+'">条件を解除</a><a href="#guidebook">検索のコツ</a></div></section>'
}
function jpDay(){return dayFormat.format(new Date())}
function attendanceTotal(rows){
 if(attDay(rows[0])>jpDay()){
 const n=rows.filter(r=>['出演予定','参加','一部楽曲参加','サプライズ披露','トークのみ参加'].includes(r.status)).length
 return '<span class="futureCount">出演予定 '+n+'人</span>'
 }
 const n=rows.filter(r=>['参加','一部楽曲参加','トークのみ参加','サプライズ披露','ダンス出演'].includes(r.status)).length
 return n+'人参加 / '+rows.length+'枠'
}
function compareNames(names,selected,mode){
 return !selected?.length||(mode==='全員'?selected.every(n=>names.includes(n)):selected.some(n=>names.includes(n)))
}

let covers
buildVenues()
const works=buildWorkIndex()
const archive=installArchive()
const todayJP=jpDay()
function shownStatus(r){return attDay(r)>todayJP&&['参加','一部楽曲参加','トークのみ参加','サプライズ披露','ダンス出演'].includes(r.status)?'出演予定':r.status}
for(const rs of rosters.values())for(const r of rs)r.status=shownStatus(r)
// A roster may exist before the setlist or include guests who did not sing.
// Preserve cast and idol billing separately, using only positive statuses.
for(const x of list.event){
 const roster=(linkedShows.get(x.name)||[]).flatMap(r=>rosters.get(r.key)||[])
 const participants=roster.filter(r=>participating.includes(r.status))
 x.people=unique([...x.people,...participants.map(r=>r.person)])
 if(x.kind==='発売記念イベント'){
  const units=unique(x.people.map(n=>db.people[personOrder(n)]?.[2]))
  const keys=releaseKeywords(x.name,units)
  x.eventKeys+='|'+keys
  x.text+='|'+keys+'|'
 }
 x.text+=norm(' '+x.people.join(' '))
}
// Index release-event names as joined terms too (e.g. えこーずりりいべ).
function releaseKeywords(name,units){
 const labels=['りりいべ','りりーべ','りりーすいべんと','発売記念イベント','はつばいきねんいべんと']
 const series=[
  ['ECHOES','えこーず EC'],['CANVAS','きゃんばす CA'],['BRILLI@NT WING','ぶりりあんとうぃんぐ BW'],
  ['FR@GMENT WING','ふらぐめんとうぃんぐ FW'],['GR@DATE WING','ぐらでーとうぃんぐ GW'],
  ['L@YERED WING','れいやーどうぃんぐ LW'],['PANOR@MA WING','ぱのらまうぃんぐ PW'],
  ['Song for Prism','しゃにそん そんぐふぉーぷりずむ'],['WING COLLECTION','うぃんぐこれくしょん'],
  ['SE@SONAL WINTER','しーずなるうぃんたー'],['COLORFUL FE@THERS','からふるふぇざーず']
 ]
 const aliases={'イルミネーションスターズ':'いるみね illuminationstars','アンティーカ':'あんてぃーか lantica l’antica',
 '放課後クライマックスガールズ':'放クラ ほうくら ほうかごくらいまっくすがーるず','アルストロメリア':'あるすと',
 'ストレイライト':'すとれい straylight','ノクチル':'noctchill','シーズ':'shhis','コメティック':'cometik'}
 const names=units.flatMap(u=>[u,...(aliases[u]||'').split(' ')])
 for(const [title,keys] of series)if(name.includes(title))names.push(title,...keys.split(' '))
 return kanaKey([...labels,...names,...names.flatMap(n=>labels.map(l=>n+l))].join('|'))
}
function addUnitKeywords(items){
 for(const x of items){
 const units=unique((x.people||[]).flatMap(n=>{const u=db.people[personOrder(n)]?.[2];return u?[u]:[]}))
 x.text+=norm(' '+units.join(' '))
 }
}
addUnitKeywords(radioCatalog)
addUnitKeywords(list.program)
const originalDecorate=archive.decorate
archive.decorate=()=>{
 originalDecorate();addPersonalTools();mobileTools()
 const k=main.dataset.page,site='SHINY COLORS LIVE DATABASE'

 const name=labels[k]||({cards:'カード一覧',recall:'全曲チャレンジ',duolive:'自分の対バンライブ',relationship:'キャストの関係性',quiz:'2択・4択クイズ',planner:'理想のセトリ',memories:'自分のライブ年表',orderquiz:'順番クイズ',bestlive:'ベストライブ盤',coverwish:'カバー希望リスト',scope:'集計設定',mine:'マイページ',guidebook:'使い方',sources:'サイト情報・出典',report:'誤り報告',search:'横断検索',covers:'カバー・合同曲'})[k]
 const title=location.hash.split('?')[0].includes('/')&&labels[k]?main.querySelector('h1')?.textContent.trim():''
 document.title=[title,name,site].filter(Boolean).join('｜')
}
// The measurement frame never receives the actual URL, query or detail ID.
function initMetrics(){
 document.body.replaceChildren()
 document.body.style.minHeight='300vh'
 const id='G-6T9FW1XCPF'
window.dataLayer=[]
function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})
gtag('js',new Date())
gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_referrer:'',page_location:'https://seinarish.github.io/shiny-colors-live-db/'})
window.recordSection=(key)=>gtag('event','page_view',{page_title:'SHINY COLORS LIVE DATABASE / '+key,page_location:'https://seinarish.github.io/shiny-colors-live-db/'+key,page_referrer:''})
const script=document.createElement('script')
script.src='https://www.googletagmanager.com/gtag/js?id='+id
document.head.append(script)
}
let gaFrame,gaLast='',gaPermission=''
const publicHost=location.origin==='https://seinarish.github.io'&&location.pathname.startsWith('/shiny-colors-live-db/')
try{gaPermission=localStorage.getItem('sc-pages-analytics')||''}catch{}
window.gaOptedIn=()=>gaPermission==='yes'
function analyticsView(){
 const settings=$('#gaSettings')
 if(!publicHost){if(settings)settings.textContent='プレビューでは計測していません。';return}
 const controls=()=>'<button data-ga="yes">許可する</button><button data-ga="no">許可しない</button>'
 if(settings)settings.innerHTML='現在の設定　'+(gaPermission==='yes'?'許可':'オフ')+'<br>'+controls()
 if(gaPermission!=='yes')return
 const page=main.dataset.page
 const key=Object.hasOwn(labels,page)||['home','sources','search','mine','guidebook','report','covers','guestShow','planner','quiz','orderquiz','recall','duolive','cards','memories','coverwish','bestlive','relationship'].includes(page)?page:'home'
 const section=key+(location.hash.split('?')[0].includes('/')?'/detail':'')
 if(gaLast===section)return
 gaLast=section
 if(!gaFrame){
 gaFrame=document.createElement('iframe')
 gaFrame.style.cssText='position:fixed;width:1px;height:1px;bottom:0;left:0;opacity:0;pointer-events:none;border:0';gaFrame.tabIndex=-1;gaFrame.setAttribute('aria-hidden','true');gaFrame.title='アクセス解析';gaFrame.referrerPolicy='no-referrer'
 gaFrame.onload=()=>gaFrame?.contentWindow.recordSection?.(gaLast)
 gaFrame.src='?metrics'
 document.body.append(gaFrame)
 }else gaFrame.contentWindow.recordSection?.(section)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ga]')
 if(!b||!publicHost)return
 gaPermission=b.dataset.ga
 try{localStorage.setItem('sc-pages-analytics',gaPermission)}catch{}
 if(gaPermission==='no'){gaFrame?.remove();gaFrame=null;gaLast=''}
 if($('#gaSettings'))provenance()
 analyticsView()
})
// Unworn candidates belong to the official poll, never to the live history index.
const liveCostumePoll=(()=>{
  const poll={"source":"https://forms.cloud.microsoft/r/R0gA0uLWp7","opens":"2026-12-23T21:03:00+09:00","untilExclusive":"2027-01-04T00:00:00+09:00","units":{"イルミネーションスターズ":["シリウスリークラウン","トゥインクリーチアフル","エクスプロアセラータ","プレゼントフロムエストレア","パステリーオリオン★★★","ライツオブザライツ"],"アンティーカ":["フェイスオブトレジャー","ラ・ロッソグリム","ミュゼオフォルマーリナーシタ","クロックドオルアンルーレ","キアロスクーロカテゴリコ"],"放課後クライマックスガールズ":["愛羅武紅蘭偉魔空珠","デコデコクリアスプラッシュ","エキサイティーンコレクション","ウィーアーブレイクスーラー！","コズミックスアスリー","ヒロイックシーフV"],"アルストロメリア":["ドルミールアテンタ","デヴォーティングリンネ","エタニティポンポーネ","レプラシャートファエンツァ","オデオンダンツァーチュチュ","メルティングメロウ"],"ストレイライト":["エナジーデシデラータ","魑魅魍魎シムスティーム","インターダスプロール","アイスブレイキンシェイクス"],"ノクチル":["アクアリオディーパー","パンチュールピッカウト","ミズアカリプロフォンド","フェアウェル・グッバイ"],"シーズ":["ポルティエレオルディーネ","エクラタンエクロジオン","イグナイトファンダマイズ","アフターラヴィアージョ"],"コメティック":["エクステンデッドクロース","シナジェティクスオービット","オールオアナッシングバット","スタグネイトクリーンアップ"]},"enza":{"アクアリオディーパー":6,"イグナイトファンダマイズ":7,"インターダスプロール":9,"ウィーアーブレイクスーラー！":10,"エキサイティーンコレクション":9,"エクステンデッドクロース":3,"エクスプロアセラータ":9,"エクラタンエクロジオン":6,"エタニティポンポーネ":9,"エナジーデシデラータ":7,"オデオンダンツァーチュチュ":11,"キアロスクーロカテゴリコ":11,"クロックドオルアンルーレ":10,"コズミックスアスリー":11,"シリウスリークラウン":2,"デコデコクリアスプラッシュ":3,"デヴォーティングリンネ":3,"トゥインクリーチアフル":3,"ドルミールアテンタ":2,"パステリーオリオン★★★":11,"パンチュールピッカウト":7,"フェイスオブトレジャー":2,"プレゼントフロムエストレア":10,"ポルティエレオルディーネ":5,"ミズアカリプロフォンド":8,"ミュゼオフォルマーリナーシタ":9,"ラ・ロッソグリム":3,"レプラシャートファエンツァ":10,"愛羅武紅蘭偉魔空珠":2,"魑魅魍魎シムスティーム":8}};
  const opens=Date.parse(poll.opens),end=Date.parse(poll.untilExclusive);
  // The local preview adds its own wardrobe and ballot to the same built app.
  const active=()=>Date.now()>=opens&&Date.now()<end&&typeof cardBrowser==='undefined';
  const path='#costume?wear=cycle&only=poll';
  const groups=Object.entries(poll.units);
  // Reviewed unit outfits. The cycle belongs to the song, not to card release order.
  const tracks={
    'トゥインクリーチアフル':'We can go now!', 'ライツオブザライツ':'Shower of light',
    'ラ・ロッソグリム':'NEO THEORY FANTASY', 'デコデコクリアスプラッシュ':'ビーチブレイバー',
    'ヒロイックシーフV':'快盗Vを見逃すな', 'デヴォーティングリンネ':'Bloomy!',
    'メルティングメロウ':'mellow mellow', 'アイスブレイキンシェイクス':'Real Mind Shakes',
    'フェアウェル・グッバイ':'グッバイ', 'アフターラヴィアージョ':'After Run',
    'シナジェティクスオービット':'くだらないや', 'オールオアナッシングバット':'Heads or Tails？',
    'スタグネイトクリーンアップ':'Clean.Clean up'
  };
  const rows=groups.flatMap(([unit,names])=>names.map(name=>{
    const track=tracks[name];
    const song=byTitle.get(track);
    const cycles=new Set();
    for(const rec of song?.recordings||[]){
      if(!rec.singers?.includes(unit))continue;
      const m=rec.metadata?.['シャニソン周期']?.trim().match(/^(新曲|既存)曲?\s*(\d+)\s*[週周]目$/);
      if(m)cycles.add('シャニソン '+(m[1]==='既存'?'既存曲':'新曲')+m[2]+'周目');
    }
    const prism=cycles.size===1?[...cycles][0]:'';
    const enza=poll.enza[name]?'enza版 '+poll.enza[name]+'周目':'';
    return {unit,name,track,prism,enza,text:[unit,name,track,prism,enza,'シャニマスライブ衣装リクエスト 投票対象 アンケート'].join(' ')};
  }));
  const badge='<span class="crBadge">投票対象</span>';
  const item=(r,withUnit=false)=>{
    const cycle=[r.enza,r.prism].filter(Boolean).join(' ／ ');
    return '<li><div>'+(withUnit?'<small>'+esc(r.unit)+'</small>':'')+
      '<span class="crName">'+esc(r.name)+'</span><small>'+esc(cycle)+'</small>'+
      (r.track?'<a href="'+url('song',r.track)+'">'+esc(r.track)+' ›</a>':'')+'</div>'+badge+'</li>';
  };
  const until='<time datetime="2027-01-03T23:59:00+09:00">1月3日(日) 23:59まで</time>';
  const more='<a href="'+path+'">投票対象の全'+rows.length+'着を見る ›</a>';

  function show(params){
    if(!active()||params.get('only')!=='poll')return false;
    main.innerHTML='<a href="#costume">← 衣装一覧へ</a><div class="crPage">'+
      '<h1><i class="pageIcon">'+icon('costume')+'</i>ライブ衣装リクエスト</h1>'+
      '<div class="crHead"><div><strong>投票対象 '+rows.length+'着</strong>'+until+
      '<p>ライブ未着用の衣装から、公式アンケートで各ユニット1着ずつ選べます。</p></div>'+
      '<div class="crLinks">'+outside('https://idolmaster-official.jp/news/01_20666','公式で衣装を見る')+outside(poll.source,'公式アンケート')+'</div></div>'+
      '<div class="crFilters"><label>ユニット<select><option value="">すべて</option>'+
      groups.map(([u])=>'<option>'+esc(u)+'</option>').join('')+'</select></label><span aria-live="polite"></span></div>'+
      '<p class="crNote">enza版はユニット別の衣装、シャニソンは対応曲の実装を基準に周回を表示します。</p>'+
      '<div class="crUnits">'+groups.map(([u])=>
        '<section style="'+unitStyle([u])+'"><h2>'+esc(u)+'</h2><ul>'+
        rows.filter(r=>r.unit===u).map(r=>item(r)).join('')+'</ul></section>').join('')+'</div></div>';
    const filter=main.querySelector('.crFilters select');
    const update=()=>{
      const unit=filter.value;
      main.querySelectorAll('.crUnits section').forEach((el,i)=>{el.hidden=!!unit&&groups[i][0]!==unit});
      main.querySelector('.crFilters span').textContent=unit?poll.units[unit].length+'着':groups.length+'ユニット・'+rows.length+'着';
      const p=new URLSearchParams(path.split('?')[1]);
      if(unit)p.set('unit',unit);
      rememberQuery(p);
    };
    if(Object.hasOwn(poll.units,params.get('unit')))filter.value=params.get('unit');
    filter.onchange=update;
    update();
    return true;
  }

  function hits(q){
    if(!active()||!q?.trim())return [];
    return rows.filter(r=>matches(r,q,'costume'));
  }
  function preview(found){
    const subset=found.length>6?found.slice(0,3):found;
    return '<ul class="crPreview">'+subset.map(r=>item(r,true)).join('')+'</ul><div class="crMore">'+more+'</div>';
  }
  function song(title){
    if(!active())return '';
    const r=rows.find(row=>row.track===title);
    return r?'<a class="crSong" href="'+path+'&amp;unit='+encodeURIComponent(r.unit)+'">'+
      '<span>ライブ衣装リクエスト</span><b>'+esc(r.name)+'</b>'+badge+icon('next')+'</a>':'';
  }
  function search(sections,q){
    const found=hits(q);
    if(!found.length)return;
    const title='ライブ衣装リクエスト '+found.length+'着';
    sections.push({
      priority:found.some(r=>kanaKey(r.name)===kanaKey(q))?5:0,
      jump:'<button data-hit="costumePoll">'+title+'</button>',
      body:'<section class="searchGroup" id="hit-costumePoll"><h2 class="flatTitle" tabindex="-1">'+title+'</h2>'+preview(found)+'</section>'
    });
  }
  function mount(){
    if(!active())return;
    main.querySelector('h1').insertAdjacentHTML('afterend','<a class="crEntry" href="'+path+'">'+
      '<strong>ライブ衣装リクエスト</strong><span>投票対象 '+rows.length+'着</span>'+until+icon('next')+'</a>');
    const panel=document.createElement('section');
    panel.className='crMatches';
    main.querySelector('#results').before(panel);
    panel.redraw=()=>{
      const found=hits(main.querySelector('#q').value);
      panel.innerHTML=found.length?'<h2>ライブ衣装リクエスト '+found.length+'着</h2>'+preview(found):'';
    };
    panel.redraw();
  }
  // Also expire in an open tab, including after suspension / back-forward cache.
  function expire(){
    if(Date.now()<end)return;
    document.removeEventListener('visibilitychange',expire);
    window.removeEventListener('pageshow',expire);
    if(main.querySelector('.crPage,.crEntry,.crSong,#hit-costumePoll'))start();
  }
  if(Date.now()>=opens&&Date.now()<end){
    setTimeout(expire,end-Date.now());
    document.addEventListener('visibilitychange',expire);
    window.addEventListener('pageshow',expire);
  }
  return {show,mount,search,song};
})();

function discoverHome(){
 const groups=[
  ['カードと出演者',[
   ['cards','カード一覧','カード名や衣装で探す'],
   ['relationship','キャストの関係性','2人の共演を調べる']
  ]],
  ['クイズに挑戦',[
   ['quiz','2択・4択クイズ','今日の5問から始める'],
   ['orderquiz','順番クイズ','セトリの曲順を当てる'],
   ['recall','全曲チャレンジ','思い出した曲名で埋める']
  ]],
  ['自分で作る',[
   ['planner','理想のセトリ','曲順と歌唱者を決める'],
   ['duolive','自分の対バンライブ','2組で7曲のセトリを作る'],
   ['bestlive','ベストライブ盤','好きな披露を集める'],
   ['coverwish','カバー希望リスト','曲と歌い手を選ぶ'],
   ['memories','自分のライブ年表','思い出の公演を日付順に']
  ]]
 ]
 return '<div class="discover">'+groups.map(([title,items])=>'<section><h2>'+title+'</h2><div>'+
    items.map(([key,label,caption])=>'<a href="#'+key+'" style="'+colors[key]+'"><span>'+icon(key)+'</span><div><b>'+label+'</b><small>'+caption+'</small></div>'+icon('next')+'</a>').join('')+
    '</div></section>').join('')+'</div>'
}

// A pair always uses individual cast names, including before and after a recast.
const relLink = (first,second='',view='') => {
  const q=new URLSearchParams({first})
  if(second)q.set('second',second)
  if(view)q.set('view',view)
  return '#relationship?'+q
}
function castRelationLinks(names){
  return '<div class="relLinks">'+names.filter(n=>["関根瞳", "近藤玲奈", "峯田茉優", "礒部花凜", "菅沼千紗", "八巻アンナ", "成海瑠奈", "希水しお", "結名美月", "河野ひより", "白石晴香", "永井真里子", "丸岡和佳奈", "涼本あきほ", "黒木ほの香", "前川涼子", "芝崎典子", "田中有紀", "幸村恵理", "北原沙弥香", "和久井優", "土屋李央", "田嶌紗蘭", "岡咲美保", "紫月杏朱彩", "山根綺", "川口莉奈", "三川華月", "小澤麗那"].includes(n)).map(n=>
    '<a href="'+relLink(n)+'">'+esc(n)+'の共演を見る '+icon('next')+'</a>'+
    '<a href="'+relLink(n,'','profile')+'">'+esc(n)+'のプロフィール '+icon('next')+'</a>').join('')+'</div>'
}
// A date alone is not a link. In particular a festival and a different live
// can share a date, and a broadcast can also be listed as a performance.
const sectionFiles={"activities.js": "activities.js?v=5372d53457db", "partners.js": "partners.js?v=fdd358337fa4", "cards.js": "cards.js?v=b49fb30a6e59"};
// Only public assets from the current build can become script URLs.
const sectionLoads=new Map()
let loadTicket=0
function loadSection(resume){
 const ticket=++loadTicket
 const [name,id]=location.hash.slice(1).split('?')[0].split('/')
 const page=name||new URLSearchParams(location.search).get('page')
 // Only the staged image edition needs the card library before these routes.
 const needsArt=sectionFiles.illustrated&&(page==='member'||page==='relationship'||
   page==='quiz'&&new URLSearchParams(location.hash.split('?')[1]).get('mode')==='cards')
 const file=needsArt&&sectionLoads.get('cards.js')!==true?'cards.js':
   (page==='cards'||page==='costume'||page==='member'&&id||
   page==='search'&&new URLSearchParams(location.hash.split('?')[1]).get('q'))?'cards.js':
   page==='relationship'?'partners.js':
   ['quiz','orderquiz','recall','duolive','memories','planner','bestlive','coverwish'].includes(page)||
   (id&&['event','song'].includes(page))?'activities.js':''
 if(!file||sectionLoads.get(file)===true)return false
 dialog.close()
 main.dataset.page=page
 main.innerHTML='<p role="status" class="pendingPage">読み込み中…</p>'
 if(!sectionLoads.has(file)){
   const script=document.createElement('script')
   script.src=sectionFiles[file]
   const ready=new Promise((resolve,reject)=>{
     script.onload=()=>{sectionLoads.set(file,true);resolve()}
     script.onerror=()=>{script.remove();sectionLoads.delete(file);reject()}
   })
   sectionLoads.set(file,ready)
   document.head.append(script)
 }
 sectionLoads.get(file).then(()=>{
   if(ticket===loadTicket)resume()
 },()=>{
   if(ticket!==loadTicket)return
   main.innerHTML='<section class="panel"><h1>読み込めませんでした</h1><p>通信状況を確認して、もう一度お試しください。</p><button id="retrySection">再読み込み</button>　<a href="#home">ホームに戻る</a></section>'
   $('#retrySection').onclick=resume
 })
 return true
}

if(location.search==='?metrics'&&window.parent!==window){
 if(publicHost&&window.frameElement?.title==='アクセス解析'&&window.parent.gaOptedIn?.())initMetrics()
}else start()





;
// Read the public metadata as JSON only. Never send search, account or local data.
function mountOfficialListings(homeRoot) {
  const anchor = homeRoot.querySelector('.homeCards + .routes');
  if (!anchor) return;
  const feedUrl = 'https://raw.githubusercontent.com/seinarish/shiny-colors-live-db/official-feed/feed.json';
  const baseline = {"sources":{"music":{"checked":"2026-12-30","items":[{"date":"2026-12-21","title":"「THE IDOLM@STER SHINY COLORS SOLO COLLECTION -shiny, the first REFRAC7IONS ” Still blue “-」事後物販決定！","url":"https://shinycolors.lantis.jp/extra/261221_1/"},{"date":"2026-12-20","title":"「THE IDOLM@STER SHINY COLORS Monad / EN」INDEX・ジャケットデザイン・店舗特典デザイン解禁！","url":"https://shinycolors.lantis.jp/extra/261220_1/"},{"date":"2026-12-18","title":"「THE IDOLM@STER SHINY COLORS Song for Prism」PJ:REFRAC7IONS ジャケットアイテムコレクション通販実施決定！","url":"https://shinycolors.lantis.jp/goods/261218_1/"},{"date":"2026-12-14","title":"「シャニマス MONTHLY RECOMMEND PLAYLIST」公開！","url":"https://shinycolors.lantis.jp/extra/261214_1/"},{"date":"2026-12-10","title":"「THE IDOLM@STER SHINY COLORS ニューシングル」特典内容決定！","url":"https://shinycolors.lantis.jp/extra/261210_1/"},{"date":"2026-12-03","title":"「shiny, the first REFRAC7IONS“ Still blue ”」CD/Blu-ray物販特典情報、特典デザインが解禁！","url":"https://shinycolors.lantis.jp/extra/261203_2/"},{"date":"2026-10-23","title":"「THE IDOLM@STER SHINY COLORS Song for Prism Tokyo自由系*ガール / My time」発売記念イベント 会場物販のお知らせ","url":"https://shinycolors.lantis.jp/goods/261023_3/"},{"date":"2026-10-23","title":"「THE IDOLM@STER SHINY COLORS Song for Prism Ring Ring Ringの魔法 / 街角メランコリー」発売記念イベント 会場物販のお知らせ","url":"https://shinycolors.lantis.jp/goods/261023_2/"},{"date":"2026-06-23","title":"「THE IDOLM@STER SHINY COLORS Song for Prism Tokyo自由系*ガール / My time」発売記念イベントの開催が決定！ ※2026/8/31更新","url":"https://shinycolors.lantis.jp/event/260623_1/"},{"date":"2026-05-15","title":"「THE IDOLM@STER SHINY COLORS Song for Prism 散花-sanka- / 紅花-benibana-」発売記念イベントの開催が決定！","url":"https://shinycolors.lantis.jp/event/260515_1/"},{"date":"2026-04-29","title":"「THE IDOLM@STER SHINY COLORS Song for Prism Ring Ring Ringの魔法 / 街角メランコリー」発売記念イベントの開催が決定！","url":"https://shinycolors.lantis.jp/event/260429_1/"},{"date":"2026-03-12","title":"「THE IDOLM@STER SHINY COLORS Song for Prism SUPER DUPER DREAMER / BEAST MODE」発売記念イベントの開催が決定！","url":"https://shinycolors.lantis.jp/event/260312_1/"},{"date":"2026-02-13","title":"「THE IDOLM@STER SHINY COLORS Song for Prism ボーダーレス・ノンストレス / Oh Yeah!!」発売記念イベントの開催が決定！","url":"https://shinycolors.lantis.jp/event/260213_1/"}]},"radio":{"checked":"2026-12-30","items":[{"date":"2026-12-22","title":"【シャニラジHBTK】はばたきラジオステーション #414【アイドルマスター】","url":"https://www.youtube.com/watch?v=EvRIXxHV7Xg"},{"date":"2026-12-15","title":"【シャニラジHBTK】はばたきラジオステーション #413【アイドルマスター】","url":"https://www.youtube.com/watch?v=HslbcwRvst8"},{"date":"2026-12-08","title":"【シャニラジHBTK】はばたきラジオステーション #412【アイドルマスター】","url":"https://www.youtube.com/watch?v=2-LEH7fzwjE"},{"date":"2026-12-01","title":"【シャニラジHBTK】はばたきラジオステーション #411【アイドルマスター】","url":"https://www.youtube.com/watch?v=FAMTxPOU4v8"},{"date":"2026-11-24","title":"【シャニラジHBTK】はばたきラジオステーション #410【アイドルマスター】","url":"https://www.youtube.com/watch?v=J_ClG0QRp_I"},{"date":"2026-11-17","title":"【シャニラジHBTK】はばたきラジオステーション #409【アイドルマスター】","url":"https://www.youtube.com/watch?v=0fmge01_TRI"},{"date":"2026-11-10","title":"【シャニラジHBTK】はばたきラジオステーション #408【アイドルマスター】","url":"https://www.youtube.com/watch?v=36we1xtb4nw"},{"date":"2026-11-03","title":"【シャニラジHBTK】はばたきラジオステーション #407【アイドルマスター】","url":"https://www.youtube.com/watch?v=CBpekE3F17o"},{"date":"2026-10-27","title":"【シャニラジHBTK】はばたきラジオステーション #406【アイドルマスター】","url":"https://www.youtube.com/watch?v=UA6Blm4r9-Q"},{"date":"2026-10-20","title":"【シャニラジHBTK】はばたきラジオステーション #405【アイドルマスター】","url":"https://www.youtube.com/watch?v=TibZkKBRuWU"},{"date":"2026-10-13","title":"【シャニラジHBTK】はばたきラジオステーション #404【アイドルマスター】","url":"https://www.youtube.com/watch?v=n-_Imd8yquE"},{"date":"2026-10-06","title":"【シャニラジHBTK】はばたきラジオステーション #403【アイドルマスター】","url":"https://www.youtube.com/watch?v=QuLflVdUmkI"},{"date":"2026-09-29","title":"【シャニラジHBTK】はばたきラジオステーション #402【アイドルマスター】","url":"https://www.youtube.com/watch?v=P2hO-LWQu74"},{"date":"2026-09-22","title":"【シャニラジHBTK】はばたきラジオステーション #401【アイドルマスター】","url":"https://www.youtube.com/watch?v=1RqeeY17FxU"},{"date":"2026-09-15","title":"【シャニラジHBTK】はばたきラジオステーション #400【アイドルマスター】","url":"https://www.youtube.com/watch?v=eXXOivnydwk"}]},"releases":{"checked":"2026-12-30","items":[{"date":"2027-01-27","title":"THE IDOLM@STER SHINY COLORS Monad / EN","url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24871/"},{"date":"2026-12-23","title":"THE IDOLM@STER SHINY COLORS Song for Prism OVERLAY OF HOPES / 泡沫に染まる","url":"https://shinycolors.lantis.jp/releaseinfo/laca-25318/"},{"date":"2026-12-19","title":"THE IDOLM@STER SHINY COLORS SOLO COLLECTION -shiny, the first REFRAC7IONS ” Still blue “","url":"https://shinycolors.lantis.jp/releaseinfo/lacz-10388_9/"},{"date":"2026-09-26","title":"THE IDOLM@STER SHINY COLORS SOLO COLLECTION 283 PRODUCTION Solo Live Collection -Master ShowPiece-","url":"https://shinycolors.lantis.jp/releaseinfo/lacz-10374/"},{"date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Sol-","url":"https://shinycolors.lantis.jp/releaseinfo/laca-25303/"},{"date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Luna-","url":"https://shinycolors.lantis.jp/releaseinfo/laca-25302/"},{"date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Stella-","url":"https://shinycolors.lantis.jp/releaseinfo/laca-25301/"},{"date":"2026-07-01","title":"THE IDOLM@STER SHINY COLORS Song for Prism Tokyo自由系*ガール / My time","url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24827/"},{"date":"2026-06-03","title":"THE IDOLM@STER SHINY COLORS Song for Prism 散花-sanka- / 紅花-benibana-","url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24826/"},{"date":"2026-04-29","title":"THE IDOLM@STER SHINY COLORS Song for Prism Ring Ring Ringの魔法 / 街角メランコリー","url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24825/"}]},"sunday":{"checked":"2026-12-30","items":[{"date":"2026-12-19","title":"事務的光空記録 第25話 Let Down①","url":"https://www.sunday-webry.com/episode/12207421984673939271"},{"date":"2026-10-03","title":"事務的光空記録 おまけ漫画","url":"https://www.sunday-webry.com/episode/12207421984322829217"},{"date":"2026-02-14","title":"事務的光空記録 バレンタイン特別編","url":"https://www.sunday-webry.com/episode/12207421983383915324"},{"date":"2025-12-27","title":"事務的光空記録 Extra page #6","url":"https://www.sunday-webry.com/episode/2551460909968392623"},{"date":"2025-11-29","title":"事務的光空記録 休載イラスト","url":"https://www.sunday-webry.com/episode/2551460909870414295"},{"date":"2025-11-15","title":"事務的光空記録 第17話 Resonance+④","url":"https://www.sunday-webry.com/episode/2551460909818602083"},{"date":"2025-10-25","title":"事務的光空記録 第17話 Resonance+③","url":"https://www.sunday-webry.com/episode/2551460909740504719"},{"date":"2025-10-11","title":"事務的光空記録 第17話 Resonance+②","url":"https://www.sunday-webry.com/episode/2551460909687388974"},{"date":"2025-09-27","title":"事務的光空記録 第17話 Resonance+①","url":"https://www.sunday-webry.com/episode/2551460909633655289"},{"date":"2025-09-13","title":"事務的光空記録 第16.5話 Vapour Trail (後編)","url":"https://www.sunday-webry.com/episode/2551460909575708726"},{"date":"2025-08-30","title":"事務的光空記録 第16.5話 Vapour Trail (前編)","url":"https://www.sunday-webry.com/episode/2551460909518424174"},{"date":"2025-08-09","title":"事務的光空記録 Extra page #5","url":"https://www.sunday-webry.com/episode/2550912966077127920"},{"date":"2025-07-19","title":"事務的光空記録 第16話 Kids (後編)","url":"https://www.sunday-webry.com/episode/2550912965988100129"},{"date":"2025-07-05","title":"事務的光空記録 第16話 Kids (前編)","url":"https://www.sunday-webry.com/episode/2550912965928182217"},{"date":"2025-06-21","title":"事務的光空記録 第15話 Come and Get Your Love (後編)","url":"https://www.sunday-webry.com/episode/2550912965863115654"},{"date":"2025-06-07","title":"事務的光空記録 第15話 Come and Get Your Love (前編)","url":"https://www.sunday-webry.com/episode/2550912965799942200"},{"date":"2025-05-24","title":"事務的光空記録 特別編 【deco;re:memorie】-another","url":"https://www.sunday-webry.com/episode/2550912965740232675"},{"date":"2025-05-10","title":"事務的光空記録 第14話 Light My Fire (後編)","url":"https://www.sunday-webry.com/episode/2550912965675914973"},{"date":"2025-04-12","title":"事務的光空記録 第14話 Light My Fire (前編)","url":"https://www.sunday-webry.com/episode/2550912965547635962"},{"date":"2025-03-29","title":"事務的光空記録 第13話 Only If for a Night (後編)","url":"https://www.sunday-webry.com/episode/2550912965485468113"},{"date":"2025-03-15","title":"事務的光空記録 第13話 Only If for a Night (前編)","url":"https://www.sunday-webry.com/episode/2550912965420124776"},{"date":"2025-02-15","title":"事務的光空記録 第12話 Somebody To Love (後編)","url":"https://www.sunday-webry.com/episode/2550912965289483877"},{"date":"2025-02-01","title":"事務的光空記録 第12話 Somebody To Love (前編)","url":"https://www.sunday-webry.com/episode/2550912965223937204"},{"date":"2025-01-18","title":"事務的光空記録 第11話 Champagne Supernova (後編)","url":"https://www.sunday-webry.com/episode/2550912965158068606"},{"date":"2024-12-28","title":"事務的光空記録 Extra page #4","url":"https://www.sunday-webry.com/episode/2550912965069058108"},{"date":"2024-12-14","title":"事務的光空記録 第11話 Champagne Supernova (前編)","url":"https://www.sunday-webry.com/episode/2550912965011422593"},{"date":"2024-11-30","title":"事務的光空記録 第10話 Girls Just Want to Have Fun. (後編)","url":"https://www.sunday-webry.com/episode/2550912964953145223"},{"date":"2024-11-16","title":"事務的光空記録 第10話 Girls Just Want to Have Fun. (前編)","url":"https://www.sunday-webry.com/episode/2550912964893591920"},{"date":"2024-11-02","title":"事務的光空記録 Extra page #3","url":"https://www.sunday-webry.com/episode/2550912964832659281"},{"date":"2024-10-19","title":"事務的光空記録 第9.5話 Island in the Sun","url":"https://www.sunday-webry.com/episode/2550912964773394965"},{"date":"2024-09-28","title":"事務的光空記録 第9話 This Must Be The Place (後編)","url":"https://www.sunday-webry.com/episode/2550912964680963091"},{"date":"2024-09-14","title":"事務的光空記録 第9話 This Must Be The Place (中編)","url":"https://www.sunday-webry.com/episode/2550912964620047891"},{"date":"2024-08-24","title":"事務的光空記録 第9話 This Must Be The Place (前編)","url":"https://www.sunday-webry.com/episode/2550912964523682900"},{"date":"2024-07-27","title":"事務的光空記録 第8話 Ballet Mécanique (後編)","url":"https://www.sunday-webry.com/episode/2550689798888538347"},{"date":"2024-07-13","title":"事務的光空記録 第8話 Ballet Mécanique (中編)","url":"https://www.sunday-webry.com/episode/2550689798827793440"},{"date":"2024-07-06","title":"事務的光空記録 Extra page #2","url":"https://www.sunday-webry.com/episode/2550689798793910959"},{"date":"2024-06-29","title":"事務的光空記録 次にくるマンガ大賞PR","url":"https://www.sunday-webry.com/episode/2550689798768001187"},{"date":"2024-06-22","title":"事務的光空記録 第8話 Ballet Mécanique (前編)","url":"https://www.sunday-webry.com/episode/2550689798733464255"},{"date":"2024-06-08","title":"事務的光空記録 第7話 Anthems for a Sixteen Year-Old Girl. (後編)","url":"https://www.sunday-webry.com/episode/2550689798677166388"},{"date":"2024-05-25","title":"事務的光空記録 第7話 Anthems for a Sixteen Year-Old Girl. (前編)","url":"https://www.sunday-webry.com/episode/2550689798615944046"}]},"video":{"checked":"2026-12-30","items":[{"date":"2026-12-26","title":"【まったりHBTK】#414 よりミニボイスドラマ「サプライズ」【アイドルマスター】","url":"https://www.youtube.com/watch?v=kMBgo0CpV_k"},{"date":"2026-12-25","title":"【まったりHBTK】あなたの脳内に～～✨📻️毎週火曜23時 📢｜出演は幸村恵理さん！前川涼子さん！【アイドルマスター】","url":"https://www.youtube.com/watch?v=4GNw55Hv5G8"}]},"walker":{"checked":"2026-12-30","items":[{"date":"2026-12-29","title":"コヒーレントライト 第30話 見上げた空【後編】","url":"https://comic-walker.com/detail/KC_005662_S/episodes/KC_0056620004100041_E?co=true&episodeType=latest"},{"date":"2026-12-08","title":"コヒーレントライト 第30話 見上げた空【前編】","url":"https://comic-walker.com/detail/KC_005662_S/episodes/KC_0056620004100011_E?co=true&episodeType=latest"},{"date":"2026-08-25","title":"コヒーレントライト コミックス第5巻発売記念イラスト","url":"https://comic-walker.com/detail/KC_005662_S/episodes/KC_0056620003700011_E?co=true&episodeType=latest"},{"date":"2026-05-26","title":"コヒーレントライト 特別イラスト","url":"https://comic-walker.com/detail/KC_005662_S/episodes/KC_0056620003400011_E?co=true&episodeType=latest"},{"date":"2024-09-30","title":"コヒーレントライト 第1話 Straylight","url":"https://comic-walker.com/detail/KC_005662_S/episodes/KC_0056620000100011_E?co=true&episodeType=latest"}]}},"version":1};
  const sources = {
    music: ['音楽ニュース', /^https:\/\/shinycolors\.lantis\.jp\/(?:event|extra|goods)\/\d{6}_\d+\/$/],
    radio: ['シャニラジ本編', /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/],
    video: ['公式動画', /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/],
    sunday: ['サンデーうぇぶり', /^https:\/\/www\.sunday-webry\.com\/episode\/\d{18,20}$/],
    walker: ['カドコミ', /^https:\/\/comic-walker\.com\/detail\/KC_005662_S\/episodes\/KC_005662\d{10}_E\?co=true&episodeType=latest$/],
    releases: ['発売情報', /^https:\/\/shinycolors\.lantis\.jp\/releaseinfo\/[A-Za-z0-9_-]+\/$/]
  };
  const group = k => ['walker','sunday'].includes(k) ? 'comics' : k==='radio' ? 'video' : k;
  const localDay = () => new Date(Date.now()+32400000).toISOString().slice(0,10);
  const day = s => typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
  const cache=mountOfficialListings, storeKey='shiny-colors-live-db.listings.v1';
  const episode=/^【シャニラジHBTK】はばたきラジオステーション\s*#([1-9][0-9]{0,5})【アイドルマスター】$/;
  // Trust only the three public fields. One failed source leaves its peers intact.
  function merge(base,data) {
    const next={version:1,sources:{...base.sources}}, kept=[];
    const now=Date.parse(localDay());
    for(const k of Object.keys(sources)){
      const s=data?.version===1 && data.sources?.[k];
      const urls=new Set(), numbers=new Set();
      const good=s && day(s.checked) && s.checked>=base.sources[k].checked &&
        Date.parse(s.checked)<=now+86400000 && Array.isArray(s.items) && s.items.length>0 &&
        s.items.length<=40 && s.items.every(x=>{
          if(!x || !day(x.date) || x.date<'2017-01-01' || Date.parse(x.date)>now+86400000*(k==='releases'?730:2) ||
             typeof x.url!=='string'||x.url.length>250||/[\r\n]/.test(x.url)||!sources[k][1].test(x.url)||urls.has(x.url)||
             typeof x.title!=='string'||!x.title.trim()||x.title.length>300||
             /[<>\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?:\/\//i.test(x.title))return false;
          if(k==='radio'){
            const no=episode.exec(x.title)?.[1];
            if(!no||numbers.has(no))return false;
            numbers.add(no);
          }
          urls.add(x.url);
          return true;
        });
      if(good)next.sources[k]={checked:s.checked,items:s.items.map(({title,url,date})=>({title,url,date}))};
      else kept.push(k);
    }
    return {next,kept};
  }
  if(!cache.last){
    cache.last=baseline;
    try{
      const saved=localStorage.getItem(storeKey);
      if(saved && saved.length<=500000)cache.last=merge(baseline,JSON.parse(saved)).next;
    }catch{} // Storage is optional, including in private browsing.
  }
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const box=make('details','officialNews'), top=make('summary');
  const preview=make('span','onPreview'), dateText=make('time','onDate');
  const label=make('span','onOpen','一覧');
  top.append(make('strong','','公式の新着'),dateText,preview,label);
  const tabs=make('div','onTabs'), list=make('div','onList');
  const note=make('p','onNote'), more=make('button','onMore','さらに表示');
  more.type='button';
  const records=make('a','trRaw','収録曲・公演・シャニラジの公式データを検索 →');
  records.href='#search?official=1';
  box.append(top,tabs,list,more,note,records);
  anchor.after(box);
  let feed=cache.last, type='all', limit=6, fallback=false, kept=[];
  for(const [k,title] of [['all','すべて'],['music','音楽ニュース'],['releases','発売情報'],['video','公式動画'],['comics','連載']]){
    const button=make('button','',title);
    button.type='button';
    button.dataset.filter=k;
    button.onclick=()=>{type=k;limit=6;draw()};
    tabs.append(button);
  }
  function draw(){
    const urls=new Set(), numbers=new Set(), rows=[];
    for(const key of Object.keys(sources)){
      for(const x of feed.sources[key].items){
        const no=group(key)==='video' && episode.exec(x.title)?.[1];
        if(urls.has(x.url)||(no&&numbers.has(no)))continue;
        if(no)numbers.add(no);
        urls.add(x.url);
        rows.push({...x,key});
      }
    }
    const now=localDay();
    rows.sort((a,b)=>b.date.localeCompare(a.date,'en'));
    const newest=rows.find(x=>x.date<=now)||rows[0];
    dateText.textContent=newest.date.slice(5).replace('-','/');
    dateText.dateTime=newest.date;
    preview.textContent=newest.title;
    for(const btn of tabs.children) btn.setAttribute('aria-pressed',String(btn.dataset.filter===type));
    const show=rows.filter(x=>type==='all'||group(x.key)===type);
    // Nearest upcoming dates first, followed by recent records.
    const sorted=[...show.filter(x=>x.date>now).reverse(), ...show.filter(x=>x.date<=now)];
    list.replaceChildren();
    sorted.slice(0,limit).forEach(row=>{
      const link=make('a'),stamp=make('time','',row.date.replaceAll('-','/'));
      link.href=row.url;
      link.rel='noopener noreferrer';
      stamp.dateTime=row.date;
      const category=make('span','onSource',sources[row.key][0]);
      category.dataset.kind=group(row.key);
      link.append(stamp,category,make('span','onTitle',row.title));
      list.append(link);
    });
    more.hidden=sorted.length<=limit;
    const groups=Object.keys(sources).filter(k=>type==='all'||group(k)===type);
    const oldest=groups.map(k=>feed.sources[k].checked).sort()[0];
    const old=groups.filter(k=>Date.parse(now)-Date.parse(feed.sources[k].checked)>2*86400000);
    const prior=groups.filter(k=>kept.includes(k));
    note.textContent=(fallback?'取得できないため保存済みの内容を表示しています。 ':
      prior.length?prior.map(k=>sources[k][0]).join('・')+'は保存済みの内容を表示しています。 ':'')+
      (old.length?'最終確認が3日以上前の情報源があります。 ':'')+
      '公式サイトから自動取得。発売情報は発売日、ほかは掲載日・更新日です。登録済みの集計には含みません。';
    note.title=groups.map(k=>sources[k][0]+'　'+feed.sources[k].checked).join('\n');
    if(old.length)note.textContent+=' '+old.map(k=>sources[k][0]+' '+feed.sources[k].checked).join('・');
    else note.textContent+=' '+oldest.replaceAll('-','/')+' 確認';
  }
  more.onclick=()=>{limit+=10;draw()};
  box.ontoggle=()=>{label.textContent=box.open?'閉じる':'一覧'};
  if(new URLSearchParams(location.hash.split('?')[1]).get('official')==='1')box.open=true;
  draw();
  async function load(){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8500);
    try {
      const res=await fetch(feedUrl,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
      if(!res.ok)throw Error('Feed unavailable');
      const text=await res.text();
      if(text.length>500000)throw Error('Unexpected size');
      const result=merge(cache.last,JSON.parse(text));
      if(result.kept.length===Object.keys(sources).length)throw Error('Invalid listing');
      return result;
    } finally {clearTimeout(timer)}
  }
  if(!cache.pending||Date.now()-cache.start>900000){
    cache.start=Date.now();
    cache.pending=load().then(result=>{
      cache.last=result.next;
      try{localStorage.setItem(storeKey,JSON.stringify(cache.last))}catch{}
      return result;
    }).catch(()=>{cache.pending=null;return null});
  }
  cache.pending.then(data=>{
    if(!box.isConnected)return;
    fallback=!data;
    kept=data?.kept||[];
    feed=cache.last;
    draw();
  });
}

;
// Read-only supplements to the registered catalog. They never enter rankings.
function mountTextRecords(root,key,query,expand){
  const groups={song:['albums'],album:['albums'],event:['concerts'],radio:['radio'],
    member:['concerts','radio','albums'],search:['albums','concerts','radio']};
  if(!Object.hasOwn(groups,key))return;
  const target=root.querySelector(key==='search'?'form.global':'#status');
  if(!target)return;
  const address='https://raw.githubusercontent.com/seinarish/shiny-colors-live-db/official-feed/records.json';
  const baseline={"albums":[{"artist":"ザ・ふたりトラベラー","checked":"2026-12-30","code":"LACM-24825","date":"2026-04-29","title":"THE IDOLM@STER SHINY COLORS Song for Prism Ring Ring Ringの魔法 / 街角メランコリー","tracks":[{"disc":1,"singer":"","solo_label":"","title":"Ring Ring Ringの魔法","track":1},{"disc":1,"singer":"","solo_label":"","title":"街角メランコリー","track":2},{"disc":1,"singer":"","solo_label":"","title":"Ring Ring Ringの魔法 (Game Size)","track":3},{"disc":1,"singer":"","solo_label":"","title":"街角メランコリー (Game Size)","track":4},{"disc":1,"singer":"","solo_label":"","title":"Ring Ring Ringの魔法 (Off Vocal)","track":5},{"disc":1,"singer":"","solo_label":"","title":"街角メランコリー (Off Vocal)","track":6}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24825/"},{"artist":"彼岸流","checked":"2026-12-30","code":"LACM-24826","date":"2026-06-03","title":"THE IDOLM@STER SHINY COLORS Song for Prism 散花-sanka- / 紅花-benibana-","tracks":[{"disc":1,"singer":"","solo_label":"","title":"散花-sanka-","track":1},{"disc":1,"singer":"","solo_label":"","title":"紅花-benibana-","track":2},{"disc":1,"singer":"","solo_label":"","title":"散花-sanka- (Game Size)","track":3},{"disc":1,"singer":"","solo_label":"","title":"紅花-benibana- (Game Size)","track":4},{"disc":1,"singer":"","solo_label":"","title":"散花-sanka- (Off Vocal)","track":5},{"disc":1,"singer":"","solo_label":"","title":"紅花-benibana- (Off Vocal)","track":6}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24826/"},{"artist":"No 1 feel alone","checked":"2026-12-30","code":"LACM-24827","date":"2026-07-01","title":"THE IDOLM@STER SHINY COLORS Song for Prism Tokyo自由系*ガール / My time","tracks":[{"disc":1,"singer":"","solo_label":"","title":"Tokyo自由系*ガール","track":1},{"disc":1,"singer":"","solo_label":"","title":"My time","track":2},{"disc":1,"singer":"","solo_label":"","title":"Tokyo自由系*ガール (Game Size)","track":3},{"disc":1,"singer":"","solo_label":"","title":"My time (Game Size)","track":4},{"disc":1,"singer":"","solo_label":"","title":"Tokyo自由系*ガール (Off Vocal)","track":5},{"disc":1,"singer":"","solo_label":"","title":"My time (Off Vocal)","track":6}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24827/"},{"artist":"Team.Stella","checked":"2026-12-30","code":"LACA-25301","date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Stella-","tracks":[{"disc":1,"singer":"櫻木真乃 (CV.関根 瞳)","solo_label":"","title":"MAGICAL FOREST","track":1},{"disc":1,"singer":"月岡恋鐘 (CV.礒部花凜)","solo_label":"","title":"恋するクオリア","track":2},{"disc":1,"singer":"小宮果穂 (CV.河野ひより)","solo_label":"","title":"ハグルマヒマワリ","track":3},{"disc":1,"singer":"園田智代子 (CV.白石晴香)","solo_label":"","title":"ナイススパイス研究会","track":4},{"disc":1,"singer":"大崎甘奈 (CV.黒木ほの香)","solo_label":"","title":"どっちみちLOVE","track":5},{"disc":1,"singer":"芹沢あさひ (CV.田中有紀)","solo_label":"","title":"ワタシグラビティ","track":6},{"disc":1,"singer":"樋口円香 (CV.土屋李央)","solo_label":"","title":"ダミーガール","track":7},{"disc":1,"singer":"緋田美琴 (CV.山根 綺)","solo_label":"","title":"Crying Diamond","track":8},{"disc":1,"singer":"鈴木羽那 (CV.三川華月)","solo_label":"","title":"Imaginary","track":9},{"disc":1,"singer":"Team.Stella","solo_label":"","title":"プラニスフィア ～planisphere～ -9 colors-","track":10}],"url":"https://shinycolors.lantis.jp/releaseinfo/laca-25301/"},{"artist":"Team.Luna","checked":"2026-12-30","code":"LACA-25302","date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Luna-","tracks":[{"disc":1,"singer":"風野灯織 (CV.近藤玲奈)","solo_label":"","title":"Embers glow","track":1},{"disc":1,"singer":"田中摩美々 (CV.菅沼千紗)","solo_label":"","title":"正解な不正解","track":2},{"disc":1,"singer":"三峰結華 (CV.希水しお)","solo_label":"","title":"最上級パンチライン","track":3},{"disc":1,"singer":"幽谷霧子 (CV.結名美月)","solo_label":"","title":"カラースプレーとうさぎさん","track":4},{"disc":1,"singer":"杜野凛世 (CV.丸岡和佳奈)","solo_label":"","title":"月とネオンと薄紅と","track":5},{"disc":1,"singer":"大崎甜花 (CV.前川涼子)","solo_label":"","title":"Odette","track":6},{"disc":1,"singer":"和泉愛依 (CV.北原沙弥香)","solo_label":"","title":"Hold on me","track":7},{"disc":1,"singer":"福丸小糸 (CV.田嶌紗蘭)","solo_label":"","title":"Here for you","track":8},{"disc":1,"singer":"斑鳩ルカ (CV.川口莉奈)","solo_label":"","title":"HELL-O","track":9},{"disc":1,"singer":"Team.Luna","solo_label":"","title":"リフレクトサイン -9 colors-","track":10}],"url":"https://shinycolors.lantis.jp/releaseinfo/laca-25302/"},{"artist":"Team.Sol","checked":"2026-12-30","code":"LACA-25303","date":"2026-09-16","title":"THE IDOLM@STER SHINY COLORS HOPEFUL FE@THERS -Sol-","tracks":[{"disc":1,"singer":"八宮めぐる (CV.峯田茉優)","solo_label":"","title":"Take Ur Time","track":1},{"disc":1,"singer":"白瀬咲耶 (CV.八巻アンナ)","solo_label":"","title":"Lights on me","track":2},{"disc":1,"singer":"西城樹里 (CV.永井真里子)","solo_label":"","title":"パラボラ","track":3},{"disc":1,"singer":"有栖川夏葉 (CV.涼本あきほ)","solo_label":"","title":"Be-witched","track":4},{"disc":1,"singer":"桑山千雪 (CV.芝崎典子)","solo_label":"","title":"Sweet Boozy","track":5},{"disc":1,"singer":"黛 冬優子 (CV.幸村恵理)","solo_label":"","title":"ガガリズム","track":6},{"disc":1,"singer":"浅倉 透 (CV.和久井 優)","solo_label":"","title":"Paradox","track":7},{"disc":1,"singer":"市川雛菜 (CV.岡咲美保)","solo_label":"","title":"ハートフルデイ ハートフルミー","track":8},{"disc":1,"singer":"七草にちか (CV.紫月杏朱彩)","solo_label":"","title":"Unstoppable","track":9},{"disc":1,"singer":"郁田はるき (CV.小澤麗那)","solo_label":"","title":"HSV色空間","track":10},{"disc":1,"singer":"Team.Sol","solo_label":"","title":"SOLAR WAY -10 colors-","track":11}],"url":"https://shinycolors.lantis.jp/releaseinfo/laca-25303/"},{"artist":"シャイニーカラーズ","checked":"2026-12-30","code":"LACZ-10374","date":"2026-09-26","title":"THE IDOLM@STER SHINY COLORS SOLO COLLECTION 283 PRODUCTION Solo Live Collection -Master ShowPiece-","tracks":[{"disc":1,"singer":"","solo_label":"杜野凛世","title":"クローバー (杜野凛世Ver.)","track":1},{"disc":1,"singer":"","solo_label":"大崎甘奈","title":"クローバー (大崎甘奈Ver.)","track":2},{"disc":1,"singer":"","solo_label":"市川雛菜","title":"クローバー (市川雛菜Ver.)","track":3},{"disc":1,"singer":"","solo_label":"七草にちか","title":"クローバー (七草にちかVer.)","track":4},{"disc":1,"singer":"","solo_label":"緋田美琴","title":"プラニスフィア ～planisphere～ (緋田美琴Ver.)","track":5},{"disc":1,"singer":"","solo_label":"鈴木羽那","title":"プラニスフィア ～planisphere～ (鈴木羽那Ver.)","track":6},{"disc":1,"singer":"","solo_label":"斑鳩ルカ","title":"リフレクトサイン (斑鳩ルカVer.)","track":7},{"disc":1,"singer":"","solo_label":"七草にちか","title":"SOLAR WAY (七草にちかVer.)","track":8},{"disc":1,"singer":"","solo_label":"郁田はるき","title":"SOLAR WAY (郁田はるきVer.)","track":9}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacz-10374/"},{"artist":"シャイニーカラーズ","checked":"2026-12-30","code":"LACZ-10388〜9","date":"2026-12-19","title":"THE IDOLM@STER SHINY COLORS SOLO COLLECTION -shiny, the first REFRAC7IONS ” Still blue “","tracks":[{"disc":1,"singer":"","solo_label":"櫻木真乃","title":"KoiKyun！ (櫻木真乃Ver.)","track":1},{"disc":1,"singer":"","solo_label":"風野灯織","title":"KoiKyun！ (風野灯織Ver.)","track":2},{"disc":1,"singer":"","solo_label":"八宮めぐる","title":"KoiKyun！ (八宮めぐるVer.)","track":3},{"disc":1,"singer":"","solo_label":"月岡恋鐘","title":"QUEEN OF THE PIRATES (月岡恋鐘Ver.)","track":4},{"disc":1,"singer":"","solo_label":"田中摩美々","title":"QUEEN OF THE PIRATES (田中摩美々Ver.)","track":5},{"disc":1,"singer":"","solo_label":"白瀬咲耶","title":"QUEEN OF THE PIRATES (白瀬咲耶Ver.)","track":6},{"disc":1,"singer":"","solo_label":"三峰結華","title":"QUEEN OF THE PIRATES (三峰結華Ver.)","track":7},{"disc":1,"singer":"","solo_label":"幽谷霧子","title":"QUEEN OF THE PIRATES (幽谷霧子Ver.)","track":8},{"disc":1,"singer":"","solo_label":"小宮果穂","title":"キラピコ.exe (小宮果穂Ver.)","track":9},{"disc":1,"singer":"","solo_label":"園田智代子","title":"キラピコ.exe (園田智代子Ver.)","track":10},{"disc":1,"singer":"","solo_label":"西城樹里","title":"キラピコ.exe (西城樹里Ver.)","track":11},{"disc":1,"singer":"","solo_label":"杜野凛世","title":"キラピコ.exe (杜野凛世Ver.)","track":12},{"disc":1,"singer":"","solo_label":"有栖川夏葉","title":"キラピコ.exe (有栖川夏葉Ver.)","track":13},{"disc":1,"singer":"","solo_label":"大崎甘奈","title":"Sleepless Nights (大崎甘奈Ver.)","track":14},{"disc":1,"singer":"","solo_label":"大崎甜花","title":"Sleepless Nights (大崎甜花Ver.)","track":15},{"disc":1,"singer":"","solo_label":"桑山千雪","title":"Sleepless Nights (桑山千雪Ver.)","track":16},{"disc":2,"singer":"","solo_label":"芹沢あさひ","title":"Future Transit (芹沢あさひVer.)","track":1},{"disc":2,"singer":"","solo_label":"黛 冬優子","title":"Future Transit (黛 冬優子Ver.)","track":2},{"disc":2,"singer":"","solo_label":"和泉愛依","title":"Future Transit (和泉愛依Ver.)","track":3},{"disc":2,"singer":"","solo_label":"浅倉 透","title":"愛しき日々 (浅倉 透Ver.)","track":4},{"disc":2,"singer":"","solo_label":"樋口円香","title":"愛しき日々 (樋口円香Ver.)","track":5},{"disc":2,"singer":"","solo_label":"福丸小糸","title":"愛しき日々 (福丸小糸Ver.)","track":6},{"disc":2,"singer":"","solo_label":"市川雛菜","title":"愛しき日々 (市川雛菜Ver.)","track":7},{"disc":2,"singer":"","solo_label":"七草にちか","title":"Fading Stars (七草にちかVer.)","track":8},{"disc":2,"singer":"","solo_label":"緋田美琴","title":"Fading Stars (緋田美琴Ver.)","track":9},{"disc":2,"singer":"","solo_label":"斑鳩ルカ","title":"アイノウ (斑鳩ルカVer.)","track":10},{"disc":2,"singer":"","solo_label":"鈴木羽那","title":"アイノウ (鈴木羽那Ver.)","track":11},{"disc":2,"singer":"","solo_label":"郁田はるき","title":"アイノウ (郁田はるきVer.)","track":12}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacz-10388_9/"},{"artist":"シャイニーカラーズ","checked":"2026-12-30","code":"LACA-25318","date":"2026-12-23","title":"THE IDOLM@STER SHINY COLORS Song for Prism OVERLAY OF HOPES / 泡沫に染まる","tracks":[{"disc":1,"singer":"シャイニーカラーズ","solo_label":"","title":"OVERLAY OF HOPES","track":1},{"disc":1,"singer":"風野灯織 (CV.近藤玲奈)、月岡恋鐘 (CV.礒部花凜)、園田智代子 (CV.白石晴香)、大崎甘奈 (CV.黒木ほの香)、芹沢あさひ (CV.田中有紀)、浅倉 透 (CV.和久井 優)、七草にちか (CV.紫月杏朱彩)、斑鳩ルカ (CV.川口莉奈)","solo_label":"","title":"泡沫に染まる","track":2},{"disc":1,"singer":"","solo_label":"","title":"OVERLAY OF HOPES (Game Size)","track":3},{"disc":1,"singer":"","solo_label":"","title":"泡沫に染まる (Game Size)","track":4},{"disc":1,"singer":"","solo_label":"","title":"OVERLAY OF HOPES (Off Vocal)","track":5},{"disc":1,"singer":"","solo_label":"","title":"泡沫に染まる (Off Vocal)","track":6}],"url":"https://shinycolors.lantis.jp/releaseinfo/laca-25318/"},{"artist":"Fumage","checked":"2026-12-30","code":"LACM-24871","date":"2027-01-27","title":"THE IDOLM@STER SHINY COLORS Monad / EN","tracks":[{"disc":1,"singer":"","solo_label":"","title":"Monad","track":1},{"disc":1,"singer":"","solo_label":"","title":"EN","track":2},{"disc":1,"singer":"","solo_label":"","title":"Monad (Game Size)","track":3},{"disc":1,"singer":"","solo_label":"","title":"EN (Game Size)","track":4},{"disc":1,"singer":"","solo_label":"","title":"Monad (Off Vocal)","track":5},{"disc":1,"singer":"","solo_label":"","title":"EN (Off Vocal)","track":6}],"url":"https://shinycolors.lantis.jp/releaseinfo/lacm-24871/"}],"concerts":[{"cast":["田中有紀","土屋李央","山根綺","川口莉奈","永井真里子","菅沼千紗"],"checked":"2026-12-30","date":"2026-10-11","idols":["芹沢あさひ","樋口円香","緋田美琴","斑鳩ルカ","西城樹里","田中摩美々"],"slot":"第一回","start":"15:00","title":"Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260312_1/","venue":"都内某所"},{"cast":["田中有紀","土屋李央","山根綺","川口莉奈","永井真里子","菅沼千紗"],"checked":"2026-12-30","date":"2026-10-11","idols":["芹沢あさひ","樋口円香","緋田美琴","斑鳩ルカ","西城樹里","田中摩美々"],"slot":"第二回","start":"17:30","title":"Song for Prism SUPER DUPER DREAMER / BEAST MODE 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260312_1/","venue":"都内某所"},{"cast":["涼本あきほ","北原沙弥香","芝崎典子","近藤玲奈","八巻アンナ"],"checked":"2026-12-30","date":"2026-10-17","idols":["有栖川夏葉","和泉愛依","桑山千雪","風野灯織","白瀬咲耶"],"slot":"第一回","start":"15:00","title":"Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260515_1/","venue":"都内某所"},{"cast":["涼本あきほ","北原沙弥香","芝崎典子","近藤玲奈","八巻アンナ"],"checked":"2026-12-30","date":"2026-10-17","idols":["有栖川夏葉","和泉愛依","桑山千雪","風野灯織","白瀬咲耶"],"slot":"第二回","start":"17:30","title":"Song for Prism 散花-sanka- / 紅花-benibana- 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260515_1/","venue":"都内某所"},{"cast":["峯田茉優","岡咲美保","礒部花凜","河野ひより"],"checked":"2026-12-30","date":"2026-11-14","idols":["八宮めぐる","市川雛菜","月岡恋鐘","小宮果穂"],"slot":"第一回","start":"16:00","title":"Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260213_1/","venue":"都内某所"},{"cast":["峯田茉優","岡咲美保","礒部花凜","河野ひより"],"checked":"2026-12-30","date":"2026-11-14","idols":["八宮めぐる","市川雛菜","月岡恋鐘","小宮果穂"],"slot":"第二回","start":"18:30","title":"Song for Prism ボーダーレス・ノンストレス / Oh Yeah!! 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260213_1/","venue":"都内某所"},{"cast":["小澤麗那","関根瞳"],"checked":"2026-12-30","date":"2026-11-21","idols":["郁田はるき","櫻木真乃"],"slot":"第一回","start":"16:00","title":"Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260429_1/","venue":"都内某所"},{"cast":["小澤麗那","関根瞳"],"checked":"2026-12-30","date":"2026-11-21","idols":["郁田はるき","櫻木真乃"],"slot":"第二回","start":"18:30","title":"Song for Prism Ring Ring Ringの魔法 / 街角メランコリー 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260429_1/","venue":"都内某所"},{"cast":["丸岡和佳奈","黒木ほの香","田嶌紗蘭","希水しお"],"checked":"2026-12-30","date":"2026-11-22","idols":["杜野凛世","大崎甘奈","福丸小糸","三峰結華"],"slot":"第一回","start":"15:00","title":"Song for Prism Tokyo自由系*ガール / My time 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260623_1/","venue":"都内某所"},{"cast":["丸岡和佳奈","黒木ほの香","田嶌紗蘭","希水しお"],"checked":"2026-12-30","date":"2026-11-22","idols":["杜野凛世","大崎甘奈","福丸小糸","三峰結華"],"slot":"第二回","start":"17:30","title":"Song for Prism Tokyo自由系*ガール / My time 発売記念イベント","url":"https://shinycolors.lantis.jp/event/260623_1/","venue":"都内某所"},{"cast":["礒部花凜","幸村恵理","和久井優","山根綺"],"checked":"2026-12-30","date":"2027-03-22","idols":["月岡恋鐘","黛冬優子","浅倉透","緋田美琴"],"slot":"昼公演","start":"13:00","title":"THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord-","url":"https://idolmaster-official.jp/live_event/shinycolors_orchestra_RC/","venue":"パシフィコ横浜 国立大ホール"},{"cast":["関根瞳","涼本あきほ","前川涼子","川口莉奈"],"checked":"2026-12-30","date":"2027-03-22","idols":["櫻木真乃","有栖川夏葉","大崎甜花","斑鳩ルカ"],"slot":"夜公演","start":"18:00","title":"THE IDOLM@STER SHINY COLORS ORCHESTRA CONCERT -Radiant Chord-","url":"https://idolmaster-official.jp/live_event/shinycolors_orchestra_RC/","venue":"パシフィコ横浜 国立大ホール"},{"cast":[],"checked":"2026-12-30","date":"2027-03-27","idols":["浅倉透","樋口円香","福丸小糸","市川雛菜"],"slot":"第一公演「ただ眩しかった」","start":"13:00","title":"283 Production LIVE Performance noctchill","url":"https://idolmaster-official.jp/live_event/283_noctchill/","venue":"ゼビオアリーナ仙台"},{"cast":[],"checked":"2026-12-30","date":"2027-03-27","idols":["浅倉透","樋口円香","福丸小糸","市川雛菜"],"slot":"第二公演「きみと一緒だったら」","start":"17:00","title":"283 Production LIVE Performance noctchill","url":"https://idolmaster-official.jp/live_event/283_noctchill/","venue":"ゼビオアリーナ仙台"},{"cast":[],"checked":"2026-12-30","date":"2027-03-28","idols":["浅倉透","樋口円香","福丸小糸","市川雛菜"],"slot":"第三公演「きっと忘れない」","start":"13:00","title":"283 Production LIVE Performance noctchill","url":"https://idolmaster-official.jp/live_event/283_noctchill/","venue":"ゼビオアリーナ仙台"},{"cast":[],"checked":"2026-12-30","date":"2027-03-28","idols":["浅倉透","樋口円香","福丸小糸","市川雛菜"],"slot":"第四公演「さよなら」","start":"17:00","title":"283 Production LIVE Performance noctchill","url":"https://idolmaster-official.jp/live_event/283_noctchill/","venue":"ゼビオアリーナ仙台"},{"cast":["関根瞳","近藤玲奈","峯田茉優","礒部花凜","菅沼千紗","八巻アンナ","希水しお","結名美月","河野ひより","永井真里子","丸岡和佳奈","涼本あきほ","黒木ほの香","前川涼子","芝崎典子","田中有紀","幸村恵理","北原沙弥香","土屋李央","田嶌紗蘭","岡咲美保","紫月杏朱彩","山根綺","川口莉奈","三川華月","小澤麗那"],"checked":"2026-12-30","date":"2027-04-17","idols":["櫻木真乃","風野灯織","八宮めぐる","月岡恋鐘","田中摩美々","白瀬咲耶","三峰結華","幽谷霧子","小宮果穂","西城樹里","杜野凛世","有栖川夏葉","大崎甘奈","大崎甜花","桑山千雪","芹沢あさひ","黛冬優子","和泉愛依","樋口円香","福丸小糸","市川雛菜","七草にちか","緋田美琴","斑鳩ルカ","鈴木羽那","郁田はるき"],"slot":"DAY1","start":"18:00","title":"THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場","url":"https://idolmaster-official.jp/live_event/shinycolors_9th/","venue":"東京体育館"},{"cast":["関根瞳","近藤玲奈","峯田茉優","礒部花凜","菅沼千紗","八巻アンナ","希水しお","結名美月","河野ひより","永井真里子","丸岡和佳奈","涼本あきほ","黒木ほの香","前川涼子","芝崎典子","田中有紀","幸村恵理","北原沙弥香","和久井優","土屋李央","田嶌紗蘭","岡咲美保","紫月杏朱彩","山根綺","川口莉奈","三川華月","小澤麗那"],"checked":"2026-12-30","date":"2027-04-18","idols":["櫻木真乃","風野灯織","八宮めぐる","月岡恋鐘","田中摩美々","白瀬咲耶","三峰結華","幽谷霧子","小宮果穂","西城樹里","杜野凛世","有栖川夏葉","大崎甘奈","大崎甜花","桑山千雪","芹沢あさひ","黛冬優子","和泉愛依","浅倉透","樋口円香","福丸小糸","市川雛菜","七草にちか","緋田美琴","斑鳩ルカ","鈴木羽那","郁田はるき"],"slot":"DAY2","start":"17:00","title":"THE IDOLM@STER SHINY COLORS 10-1th LIVE つまりは光、そして踊り場","url":"https://idolmaster-official.jp/live_event/shinycolors_9th/","venue":"東京体育館"}],"radio":[{"checked":"2026-12-30","date":"2026-09-15","mc":["菅沼千紗","八巻アンナ"],"number":400,"title":"【シャニラジHBTK】はばたきラジオステーション #400【アイドルマスター】","url":"https://www.youtube.com/watch?v=eXXOivnydwk"},{"checked":"2026-12-30","date":"2026-09-22","mc":["菅沼千紗","八巻アンナ"],"number":401,"title":"【シャニラジHBTK】はばたきラジオステーション #401【アイドルマスター】","url":"https://www.youtube.com/watch?v=1RqeeY17FxU"},{"checked":"2026-12-30","date":"2026-09-29","mc":["菅沼千紗","八巻アンナ"],"number":402,"title":"【シャニラジHBTK】はばたきラジオステーション #402【アイドルマスター】","url":"https://www.youtube.com/watch?v=P2hO-LWQu74"},{"checked":"2026-12-30","date":"2026-10-06","mc":["永井真里子","丸岡和佳奈"],"number":403,"title":"【シャニラジHBTK】はばたきラジオステーション #403【アイドルマスター】","url":"https://www.youtube.com/watch?v=QuLflVdUmkI"},{"checked":"2026-12-30","date":"2026-10-13","mc":["永井真里子","丸岡和佳奈"],"number":404,"title":"【シャニラジHBTK】はばたきラジオステーション #404【アイドルマスター】","url":"https://www.youtube.com/watch?v=n-_Imd8yquE"},{"checked":"2026-12-30","date":"2026-10-20","mc":["永井真里子","丸岡和佳奈"],"number":405,"title":"【シャニラジHBTK】はばたきラジオステーション #405【アイドルマスター】","url":"https://www.youtube.com/watch?v=TibZkKBRuWU"},{"checked":"2026-12-30","date":"2026-10-27","mc":["永井真里子","丸岡和佳奈"],"number":406,"title":"【シャニラジHBTK】はばたきラジオステーション #406【アイドルマスター】","url":"https://www.youtube.com/watch?v=UA6Blm4r9-Q"},{"checked":"2026-12-30","date":"2026-11-03","mc":["土屋李央","田嶌紗蘭"],"number":407,"title":"【シャニラジHBTK】はばたきラジオステーション #407【アイドルマスター】","url":"https://www.youtube.com/watch?v=CBpekE3F17o"},{"checked":"2026-12-30","date":"2026-11-10","mc":["土屋李央","田嶌紗蘭"],"number":408,"title":"【シャニラジHBTK】はばたきラジオステーション #408【アイドルマスター】","url":"https://www.youtube.com/watch?v=36we1xtb4nw"},{"checked":"2026-12-30","date":"2026-11-17","mc":["土屋李央","田嶌紗蘭"],"number":409,"title":"【シャニラジHBTK】はばたきラジオステーション #409【アイドルマスター】","url":"https://www.youtube.com/watch?v=0fmge01_TRI"},{"checked":"2026-12-30","date":"2026-11-24","mc":["土屋李央","田嶌紗蘭"],"number":410,"title":"【シャニラジHBTK】はばたきラジオステーション #410【アイドルマスター】","url":"https://www.youtube.com/watch?v=J_ClG0QRp_I"},{"checked":"2026-12-30","date":"2026-12-01","mc":["幸村恵理","前川涼子"],"number":411,"title":"【シャニラジHBTK】はばたきラジオステーション #411【アイドルマスター】","url":"https://www.youtube.com/watch?v=FAMTxPOU4v8"},{"checked":"2026-12-30","date":"2026-12-08","mc":["幸村恵理","前川涼子"],"number":412,"title":"【シャニラジHBTK】はばたきラジオステーション #412【アイドルマスター】","url":"https://www.youtube.com/watch?v=2-LEH7fzwjE"},{"checked":"2026-12-30","date":"2026-12-15","mc":["前川涼子","幸村恵理"],"number":413,"title":"【シャニラジHBTK】はばたきラジオステーション #413【アイドルマスター】","url":"https://www.youtube.com/watch?v=HslbcwRvst8"},{"checked":"2026-12-30","date":"2026-12-22","mc":["前川涼子","幸村恵理"],"number":414,"title":"【シャニラジHBTK】はばたきラジオステーション #414【アイドルマスター】","url":"https://www.youtube.com/watch?v=EvRIXxHV7Xg"}],"version":1};
  const storage='shiny-colors-live-db.official-records.v1';
  const cache=mountTextRecords;
  const now=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
  const text=x=>typeof x==='string'&&x.length>0&&x.length<=500&&!/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]|https?:\/\//i.test(x);
  const day=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  const names=v=>Array.isArray(v)&&v.length<=60&&v.every(text)&&new Set(v).size===v.length;
  const valid=(type,r)=>{
    if(!r||!text(r.title)||!day(r.date)||!day(r.checked)||Date.parse(r.checked)>Date.parse(now())+86400000||
        typeof r.url!=='string'||r.url.length>250||/[\s\\]/.test(r.url))return false;
    if(type==='albums')return /^https:\/\/shinycolors\.lantis\.jp\/releaseinfo\/lac[amzx]-\d{4,6}(?:_\d{1,6})?\/$/.test(r.url)&&
      text(r.code)&&text(r.artist)&&Array.isArray(r.tracks)&&r.tracks.length>0&&r.tracks.length<=200&&
      r.tracks.every(t=>t&&[t.disc,t.track].every(n=>Number.isInteger(n)&&n>0&&n<=200)&&text(t.title)&&
        [t.singer,t.solo_label].every(s=>s===''||text(s)));
    if(type==='radio')return /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(r.url)&&Number.isInteger(r.number)&&
      r.number>0&&r.number<=999999&&r.title.endsWith('#'+r.number+'【アイドルマスター】')&&names(r.mc);
    return (/^https:\/\/idolmaster-official\.jp\/live_event\/(?:shinycolors_9th|shinycolors_orchestra_RC|283_noctchill)\/$/.test(r.url)||
      /^https:\/\/shinycolors\.lantis\.jp\/event\/\d{6}_\d+\/$/.test(r.url))&&
      text(r.slot)&&text(r.venue)&&typeof r.start==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(r.start)&&
      names(r.cast)&&names(r.idols)&&r.idols.length&&(!r.cast.length||r.cast.length===r.idols.length);
  };
  const identity=(kind,r)=>kind==='radio'?r.number:kind==='albums'?r.url:r.url+' '+r.slot;
  function combine(base,doc){
    const data={version:1},kept=[];
    for(const kind of groups.search){
      const byId=new Map(base[kind].map(x=>[identity(kind,x),x]));
      const rows=doc?.version===1&&doc[kind];
      if(Array.isArray(rows)&&rows.length&&rows.length<=4000&&rows.every(r=>valid(kind,r))&&
          new Set(rows.map(r=>identity(kind,r))).size===rows.length){
        for(const r of rows){
          const id=identity(kind,r),old=byId.get(id);
          if(!old||old.checked<=r.checked)byId.set(id,r);
        }
      }else kept.push(kind);
      data[kind]=[...byId.values()];
    }
    if(kept.length===groups.search.length)throw Error('Invalid public records');
    return {data,kept};
  }
  if(!cache.data){
    cache.data=baseline;
    try{
      const s=localStorage.getItem(storage);
      if(s&&s.length<1000000)cache.data=combine(baseline,JSON.parse(s)).data;
    }catch{}
  }
  async function refresh(){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9500);
    try{
      const res=await fetch(address,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!res.ok)throw Error('Records not available');
      const str=await res.text();
      if(str.length>950000)throw Error('Oversized response');
      const {data,kept}=combine(cache.data,JSON.parse(str));
      cache.data=data;
      cache.kept=kept;
      try{localStorage.setItem(storage,JSON.stringify(data))}catch{}
      return true;
    }catch{
      cache.kept=groups.search;
      return false;
    }finally{clearTimeout(timeout)}
  }
  const make=(tag,cls,value)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(value!=null)node.textContent=value;
    return node;
  };
  const box=make('details','textRecords'),summary=make('summary'),count=make('span','trCount');
  const panel=make('div','trBody'),note=make('p','trNote'),results=make('div','trResults');
  const entries=groups[key], open=new Set(), caption={albums:'収録曲',concerts:'公演日程・出演予定',radio:'シャニラジ本編・MC'};
  const typed=root.querySelector('#q');
  const label=entries.length===1?caption[entries[0]]:'収録曲・公演・シャニラジ';
  const raw=make('a','trRaw','公開データ（JSON）');
  raw.href=address;raw.rel='noreferrer';
  summary.append(make('strong','','公式から自動更新'),make('span','trLabel',label),count);
  panel.append(note,results,raw);box.append(summary,panel);
  if(key==='search')target.after(box);else target.before(box);
  box.open=expand;
  const present=(row,kind)=>{
    if(kind==='albums')return db.discs.some(d=>d.official.includes(row.url));
    if(kind==='concerts')return db.events.some(d=>d[0]===row.title+' '+row.slot&&d[1].replaceAll('/','-')===row.date);
    return db.radio.some(d=>Number(d[0])===row.number);
  };
  const compact=s=>s.replace(/^THE IDOLM@STER SHINY COLORS /,'').replace(/^Song for Prism /,'');
  const byShow=(a,b)=>{
    const future=a.date>=now(),other=b.date>=now();
    if(future!==other)return future?-1:1;
    return (future?1:-1)*a.date.localeCompare(b.date)||a.start.localeCompare(b.start);
  };
  let lastQuery=null;
  function draw(){
    const q=(typed?typed.value:query).trim(), words=q.split(/\s+/).filter(Boolean).map(kanaKey);
    lastQuery=q;
    const matches=t=>{const s=kanaKey(t);return words.every(w=>s.includes(w))};
    const dates=[], counts=[], output=document.createDocumentFragment();
    for(const kind of entries){
      const rows=[...cache.data[kind]].sort(kind==='concerts'?byShow:(a,b)=>b.date.localeCompare(a.date));
      const group=make('div','trGroup');
      let n=0;
      for(const r of rows){
        const album=kind==='albums',radio=kind==='radio';
        const name=album?compact(r.title):radio?'シャニラジ 第'+r.number+'回':compact(r.title)+'　'+r.slot;
        const base=[r.title,r.date,r.date.replaceAll('-','/'),name];
        if(album)base.push(r.code,r.artist);
        else if(radio)base.push(...r.mc);
        else base.push(r.start,r.venue,...r.cast,...r.idols);
        const wordsForRecord=base.join(' ');
        const tracks=album?r.tracks.filter(t=>matches([wordsForRecord,t.title,t.singer,t.solo_label].join(' '))):[];
        if(album?!tracks.length:!matches(wordsForRecord))continue;
        const id=kind+identity(kind,r);
        const detail=make('details','trRow'),head=make('summary');
        const date=make('time','',r.date.replaceAll('-','/')+(r.start?' '+r.start:''));
        date.dateTime=r.date;
        const sub=album?r.code+'　'+tracks.length+'トラック':radio?(r.mc.length?'MC　'+r.mc.join('、'):'MCの記載未確認'):
          r.venue+'　'+(r.cast.length?(r.date>=now()?'出演予定 ':'発表時の出演者 ')+r.cast.length+'人':'出演アイドル '+r.idols.length+'人');
        const captionBox=make('span','trName');
        captionBox.append(make('b','',name),make('small','',sub));
        head.append(date,captionBox);
        if(!present(r,kind))head.append(make('em','','公式分'));
        detail.append(head);
        detail.open=open.has(id)||!!q&&(!album||tracks.length<r.tracks.length);
        detail.ontoggle=()=>{if(detail.isConnected){if(detail.open)open.add(id);else open.delete(id)}};
        if(album){
          detail.append(make('p','trArtist','商品名義　'+r.artist));
          const ol=make('ol','trTracks');
          for(const t of tracks){
            const li=make('li');
            li.append(make('span','',t.disc+'–'+String(t.track).padStart(2,'0')),make('span','',t.title),
              make('small','',t.singer?'歌　'+t.singer:t.solo_label?'ソロ版　'+t.solo_label:''));
            ol.append(li);
          }
          detail.append(ol);
        }else if(!radio){
          detail.append(make('p','trArtist',r.cast.length?'公式発表時の出演予定':'出演アイドル（キャスト未記載）'));
          const ul=make('ul','trNames');
          r.idols.forEach((idol,i)=>ul.append(make('li','',r.cast[i]?r.cast[i]+'（'+idol+'）':idol)));
          detail.append(ul);
        }
        const foot=make('div','trFoot'),a=make('a','',radio?'本編を開く ↗':album?'公式商品ページ ↗':'公演公式サイト ↗');
        a.href=r.url;a.rel='noreferrer';
        foot.append(a,make('small','',r.checked.replaceAll('-','/')+' 確認'));
        detail.append(foot);
        group.append(detail);
        dates.push(r.checked);
        n+=album?tracks.length:1;
      }
      if(n){
        counts.push(n+(kind==='albums'?'トラック':kind==='concerts'?'公演':'回'));
        if(entries.length>1)group.prepend(make('h3','',caption[kind]));
        output.append(group);
      }
    }
    results.replaceChildren(output);
    box.hidden=!counts.length&&!expand;
    if(!counts.length)results.append(make('p','','該当する公式データはありません。'));
    count.textContent=counts.join(' ・ ');
    if(q&&counts.length&&root.querySelector('.emptySearch')){
      box.open=true;
      const title=root.querySelector('.emptySearch h2');
      if(title)title.textContent='登録済みの記録に一致するものはありません';
    }
    const fallback=entries.some(k=>cache.kept?.includes(k));
    const stale=dates.some(s=>Date.parse(now())-Date.parse(s)>2*86400000);
    note.textContent=(fallback?'保存済みのデータを含みます。 ':'')+(stale?'確認から3日以上経過した情報があります。 ':'')+
      (key==='search'?'':'絞り込みは検索語のみ。')+'公式発表の内容です。出演実績・ランキングの集計には含めません。';
  }
  draw();
  // The list can also be reset by its own controls without dispatching a DOM event.
  box.redraw=()=>queueMicrotask(()=>{if(box.isConnected&&typed&&typed.value.trim()!==lastQuery)draw()});
  if(!cache.pending||Date.now()-cache.time>900000){
    cache.time=Date.now();
    cache.pending=refresh().then(ok=>{if(!ok)cache.pending=null;return ok});
  }
  cache.pending.then(()=>{if(box.isConnected)draw()});
}
