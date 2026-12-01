// 原创合奏练习曲，供排练与课堂使用；并非商业歌曲转写。
const catalogSongs=[
  {id:'catalog-rock',title:'直拍摇滚 · 合奏练习',bpm:84,meter:4,chords:'E | A | B | A',focus:'鼓贝锁定、八分扫弦',drums:'拍点  1 & 2 & 3 & 4 &\n踩镲  X X X X X X X X\n底鼓  X - - - X - - -\n军鼓  - - X - - - X -',bass:'每小节八分根音，先与底鼓的 1、3 拍对齐。\nE | A | B | A',guitar:'和弦 E | A | B | A\n拍点 1 & 2 & 3 & 4 &\n扫弦 D U D U D U D U',keys:'每小节第 1 拍和弦长音，保持低频空间。'},
  {id:'catalog-pop',title:'四和弦流行 · 进场练习',bpm:76,meter:4,chords:'C | G | Am | F',focus:'休止数拍、主副歌力度',drums:'拍点  1   2   3   4\n底鼓  X   -   X   -\n军鼓  -   X   -   X\n踩镲  X   X   X   X',bass:'C | G | Am | F\n每小节先弹第 1 拍根音；稳定后加第 3 拍。',guitar:'主歌：第 1、3 拍轻扫。\n副歌：1 & 2 & 3 & 4 & 全部八分扫弦。',keys:'C | G | Am | F\n主歌长音，副歌按每拍轻触和弦。'},
  {id:'catalog-funk',title:'弱拍律动 · 切分练习',bpm:92,meter:4,chords:'Am | Dm | E7 | Am',focus:'弱拍底鼓、空拍扫弦',drums:'拍点  1 & 2 & 3 & 4 &\n踩镲  X X X X X X X X\n底鼓  X - - X X - - -\n军鼓  - - X - - - X -',bass:'Am | Dm | E7 | Am\n第 1 拍根音、第 2& 拍短音；先慢练。',guitar:'拍点  1 & 2 & 3 & 4 &\n扫弦  D - - U D - - U\n空拍时右手继续摆动。',keys:'短促和弦落在 2& 与 4&，不要抢在鼓前面。'},
  {id:'catalog-ballad',title:'慢歌呼吸 · 留白练习',bpm:68,meter:4,chords:'G | D | Em | C',focus:'长音、分解和弦、呼吸',drums:'拍点  1   2   3   4\n踩镲  X   X   X   X\n底鼓  X   -   -   -\n军鼓  -   -   X   -',bass:'G | D | Em | C\n每小节第 1 拍根音，音长至少保持两拍。',guitar:'分解弦序：根音 - 3 弦 - 2 弦 - 3 弦\n每拍一个音；听余音，不要填满空隙。',keys:'柔和铺底，每 2 小节更换音区。'},
  {id:'catalog-swing',title:'三拍摆动 · 拍号练习',bpm:78,meter:3,chords:'C | F | G | C',focus:'3/4 拍感、第一拍重音',drums:'拍点  1   2   3\n踩镲  X   X   X\n底鼓  X   -   -\n军鼓  -   -   X',bass:'C | F | G | C\n第 1 拍根音，第 3 拍轻弹五度。',guitar:'每小节：第 1 拍低音，2、3 拍轻扫。\n数 1-2-3，不补第 4 拍。',keys:'第 1 拍和弦，后两拍留白。'},
  {id:'catalog-entry',title:'全员齐进 · 停止练习',bpm:90,meter:4,chords:'D | G | A | D',focus:'数休止小节、齐进齐停',drums:'第 1–2 小节休止并数拍。\n第 3 小节第 1 拍：底鼓+踩镲。\n第 4 小节第 4 拍：全员齐停。',bass:'第 1–2 小节休止。\n第 3 小节 D 根音齐进；第 4 小节第 4 拍齐停。',guitar:'第 1–2 小节休止。\n第 3 小节 D 和弦齐进；第 4 小节第 4 拍齐停。',keys:'第 3 小节第 1 拍铺 D 和弦；尾音跟手势收。'}
].map(item=>({
  id:item.id,title:item.title,bpm:item.bpm,meter:item.meter,source:'built-in',
  notes:`原创合奏练习 · ${item.focus} · 和弦 ${item.chords}`,
  sections:[
    {name:'预备',bars:4,cue:'口数拍，先听鼓手的四拍提示。',parts:{drums:'先只打每小节第 1 拍，数清 4 小节。',bass:'休止并数拍。',guitar:'休止并数拍。',keys:'休止并数拍。',vocal:'休止并准备进场。'}},
    {name:'A 段',bars:8,cue:'全员第 5 小节第 1 拍齐进，先稳住主拍。',parts:{drums:item.drums,bass:item.bass,guitar:item.guitar,keys:item.keys,vocal:'用“啦”按 1、3 拍唱长音，听鼓手的 2、4 拍。'}},
    {name:'B 段',bars:8,cue:'保持相同速度，力度稍强；最后一小节准备收尾。',parts:{drums:item.drums+'\n第二遍保持速度，过门不加速。',bass:item.bass,guitar:item.guitar,keys:item.keys,vocal:'第二遍保持呼吸与进场点。'}},
    {name:'收尾',bars:4,cue:'最后一小节第 4 拍齐停。',parts:{drums:'提前给出收尾信号；第 4 拍齐停。',bass:'跟鼓手第 4 拍齐停。',guitar:'跟鼓手第 4 拍齐停。',keys:'和弦在约定时刻停止。',vocal:'最后一句与全员一起收尾。'}}
  ]
}));
