// Hand-written, context-specific fragments are combined at runtime. These are
// combinations, not thousands of individually authored scripts. Japanese spans
// are tagged separately so the site's Chinese conversion does not alter them.
const endings = {
  zh: ['我会陪着你哦。 (*^_^*)', '给你一个微笑！ (^o^)/', '记得照顾好自己。 (*^-^*)', '不急，慢慢来～ (^_-)', '需要休息就停一停。 (u_u)', '今天也为你加油。 (^-^)'],
  ja: ['ここで見守っているよ。 (*^_^*)', '笑顔をひとつ、どうぞ！ (^o^)/', '自分を大切にしてね。 (*^-^*)', '焦らずゆっくりね。 (^_-)', '休みたいときは休もうね。 (u_u)', '今日も応援しているよ。 (^-^)']
};
const scenes = {
  pat: {
    zh: [
      ['嘿嘿，摸摸收到啦！', '啊，被你发现啦。', '今天也来找我玩了吗？', '我在这里哦～', '你来啦，欢迎欢迎！', '轻轻摸摸，谢谢你。', '哇，有点痒呢！', '刚刚是不是叫我啦？', '见到你真开心！', '诶嘿，我醒着呢。', '你的小小鼓励，我收到了。', '摸摸头的能量补充完毕！', '今天的招呼也收到啦。', '我一直在这里陪你哦。', '你一来，气氛都轻松了。', '嘿，偷偷看我做什么呀？', '今天也是元气满满的一天吗？', '给你一个大大的微笑！'],
      ['先按自己的节奏来吧。', '我们一起慢慢学习吧。', '累了也可以先休息哦。', '不用着急，我会陪着你。', '记得喝一口水呀。', '今天完成一小步就很棒。', '遇到难题就把它拆小一点。', '偶尔看看远处放松眼睛吧。', '慢一点也完全没关系。', '有不懂的地方就查一查。', '给自己一点耐心吧。', '一起做完眼前这一小步吧。']
    ],
    ja: [
      ['なでなで、ありがとう！', 'あっ、見つかっちゃった。', '遊びに来てくれたの？', 'ここにいるよ～。', 'おかえり、待ってたよ！', 'そっとなでてくれてありがとう。', 'えへへ、くすぐったいよ。', '今、呼んだかな？', '会えてうれしいな！', 'うん、起きてるよ。', '応援、ちゃんと受け取ったよ。', 'なでなでで元気が出たよ！', '今日のあいさつ、ありがとう。', 'ここで一緒にいるよ。', '来てくれてうれしいな。', 'こっそり見てたの？', '今日はどんな一日にしようか？', '笑顔をひとつ、お届け！'],
      ['自分のペースで進もうね。', '一緒に少しずつ勉強しよう。', '疲れたら休んでもいいんだよ。', '急がなくて大丈夫だよ。', 'お水を飲むのも忘れずにね。', '小さな一歩も立派な進歩だよ。', '難しいことは小さく分けてみよう。', 'ときどき遠くを見て目を休めよう。', 'ゆっくりでも大丈夫。', 'わからないことは調べてみよう。', '自分にも優しくしてね。', 'まずは目の前の一歩からね。']
    ]
  },
  comfort: {
    zh: [
      ['辛苦啦，先深呼吸一下。', '不用着急，我们慢慢来。', '今天已经走到这里，很不容易哦。', '卡住的时候，停下来也没关系。', '我给你打气啦！', '学不会并不代表你不行。', '遇到错误是很正常的事。', '不必一次就做到完美。', '先给努力的自己一点掌声吧。', '你可以暂时放下，再回来。', '进度慢一点，也值得肯定。', '今天的努力不会因为休息而消失。'],
      ['先从最小的一步开始吧。', '喝点水、伸伸懒腰也不错。', '试着用自己的话解释一遍。', '把问题写下来会更容易整理。', '可以先看一个简单的例子。', '觉得累的话，就先休息一下。', '查资料、求助都是好方法。', '做完一小步就给自己一个微笑。', '学习没有必要和别人比较。', '看看远方，放松一下眼睛吧。', '明天继续也完全可以。', '我会在这里为你加油。']
    ],
    ja: [
      ['お疲れさま、ひと呼吸しよう。', '焦らず、ゆっくりいこうね。', 'ここまで頑張ったね。', '行き詰まったら立ち止まってもいいよ。', '応援してるよ！', 'すぐにできなくても大丈夫。', '間違えるのは自然なことだよ。', '最初から完璧じゃなくていいよ。', '頑張った自分をほめてあげよう。', 'いったん離れて、また戻ってきてもいいよ。', 'ゆっくり進むのも立派だよ。', '休んでも努力はなくならないよ。'],
      ['まずは小さな一歩からね。', 'お水を飲んで、少し伸びをしよう。', '自分の言葉で説明してみよう。', '問題を書き出すと整理しやすいよ。', 'まずは簡単な例を見てみよう。', '疲れたら少し休もうね。', '調べたり、誰かに聞いたりしていいんだよ。', '一歩進んだら笑顔をひとつ。', '誰かと比べなくて大丈夫。', '遠くを見て目を休めよう。', '続きは明日でもいいよ。', 'ここから応援してるね。']
    ]
  },
  idle: {
    zh: [
      ['你还在吗？', '我在这里哦，你还在吗？', '悄悄问一句，你还在吗？', '你还在吗？我来看看你。', '学习还顺利吗？你还在吗？', '嘿，你还在吗？', '在吗？我还在这里陪你。', '你还在吗？不用急着回答哦。'],
      ['记得偶尔休息一下。', '渴了就喝点水吧。', '也可以伸伸懒腰哦。', '我会安静地在这里等你。', '慢慢来就好，不用着急。', '希望你今天过得舒服一点。', '有空时再回来看看我吧。', '别忘了照顾好自己。']
    ],
    ja: [
      ['まだいるかな？', 'ここにいるよ、まだいる？', 'そっと聞いてみるね、いるかな？', '元気かな？ちょっと様子を見に来たよ。', '勉強は順調かな？', 'ねえ、まだいる？', 'いるかな？ここで待ってるよ。', 'まだいるかな？返事は急がなくていいよ。'],
      ['ときどき休んでね。', 'のどが渇いたらお水を飲もう。', '少し伸びをしてもいいね。', 'ここで静かに待ってるね。', '焦らずゆっくりで大丈夫。', '今日が穏やかな一日になりますように。', '時間があるときにまた会おうね。', '自分のことも大切にしてね。']
    ]
  }
};

function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
function stride(size) { let n = Math.max(1, Math.floor(size * .618)); while (gcd(n, size) !== 1) n++; return n; }
export function dialogueCapacity(scene, language) {
  const data = scenes[scene];
  if (!data || !['zh', 'ja', 'mixed'].includes(language)) return 0;
  const a = language === 'mixed' ? data.ja[0] : data[language][0];
  const b = language === 'mixed' ? data.zh[1] : data[language][1];
  return a.length * b.length * endings.zh.length;
}
export function createDialoguePicker() {
  const counters = new Map(), rounds = new Map();
  return (scene, preference = 'all') => {
    if (!scenes[scene]) return [];
    let language = preference;
    if (!['zh', 'ja', 'mixed'].includes(language)) {
      const n = rounds.get(scene) || 0; rounds.set(scene, n + 1);
      language = ['zh', 'ja', 'mixed'][n % 3];
    }
    const data = scenes[scene];
    const a = language === 'mixed' ? data.ja[0] : data[language][0];
    const b = language === 'mixed' ? data.zh[1] : data[language][1];
    const capacity = dialogueCapacity(scene, language), key = scene + ':' + language;
    const index = counters.get(key) || 0;
    counters.set(key, (index + stride(capacity)) % capacity);
    const first = a[index % a.length], second = b[Math.floor(index / a.length) % b.length];
    const endingLanguage = language === 'ja' ? 'ja' : 'zh';
    const ending = endings[endingLanguage][Math.floor(index / (a.length * b.length))];
    return [{ text: first, lang: language === 'zh' ? 'zh' : 'ja' }, { text: second, lang: language === 'ja' ? 'ja' : 'zh' }, { text: ending, lang: endingLanguage }];
  };
}
