import { pinyin } from 'pinyin-pro';
import { GradeNumber, PracticeItem, Semester, ToneNumber } from '../../types';
import { GRADE_1_LOWER, GRADE_1_UPPER } from './grade1';
import { GRADE_2_LOWER, GRADE_2_UPPER } from './grade2';
import { GRADE_3_LOWER, GRADE_3_UPPER } from './grade3';
import { GRADE_4_LOWER, GRADE_4_UPPER } from './grade4';
import { GRADE_5_LOWER, GRADE_5_UPPER } from './grade5';
import { GRADE_6_LOWER, GRADE_6_UPPER } from './grade6';

export interface GradeMeta {
  grade: GradeNumber;
  label: string;
  shortLabel: string;
  emoji: string;
  color: string;
}

export const GRADE_METAS: GradeMeta[] = [
  { grade: 1, label: '一年级', shortLabel: '一', emoji: '🌱', color: '#4ADE80' },
  { grade: 2, label: '二年级', shortLabel: '二', emoji: '🌼', color: '#38BDF8' },
  { grade: 3, label: '三年级', shortLabel: '三', emoji: '🌿', color: '#FACC15' },
  { grade: 4, label: '四年级', shortLabel: '四', emoji: '🌻', color: '#FB923C' },
  { grade: 5, label: '五年级', shortLabel: '五', emoji: '🚀', color: '#C084FC' },
  { grade: 6, label: '六年级', shortLabel: '六', emoji: '🏆', color: '#F472B6' },
];

export interface RawVocabEntry {
  id: string;
  word: string;
  grade: GradeNumber;
  semester: Semester;
}

/**
 * Explicit elementary-textbook polyphone / neutral-tone overrides
 * format: array of [displayPinyin, numPinyinWithV] per character
 */
const TEXTBOOK_OVERRIDES: Record<string, Array<[string, string]>> = {
  长大: [['zhǎng', 'zhang3'], ['dà', 'da4']],
  音乐: [['yīn', 'yin1'], ['yuè', 'yue4']],
  听音乐: [['tīng', 'ting1'], ['yīn', 'yin1'], ['yuè', 'yue4']],
  音乐家: [['yīn', 'yin1'], ['yuè', 'yue4'], ['jiā', 'jia1']],
  乐曲: [['yuè', 'yue4'], ['qǔ', 'qu3']],
  乐器: [['yuè', 'yue4'], ['qì', 'qi4']],
  便宜: [['pián', 'pian2'], ['yi', 'yi0']],
  暖和: [['nuǎn', 'nuan3'], ['huo', 'huo0']],
  一模一样: [['yī', 'yi1'], ['mú', 'mu2'], ['yī', 'yi1'], ['yàng', 'yang4']],
  参差: [['cēn', 'cen1'], ['cī', 'ci1']],
  参差不齐: [['cēn', 'cen1'], ['cī', 'ci1'], ['bù', 'bu4'], ['qí', 'qi2']],
  单于: [['chán', 'chan2'], ['yú', 'yu2']],
  曝书画: [['pù', 'pu4'], ['shū', 'shu1'], ['huà', 'hua4']],
  弓缴: [['gōng', 'gong1'], ['zhuó', 'zhuo2']],
  干将发硎: [['gān', 'gan1'], ['jiàng', 'jiang4'], ['fā', 'fa1'], ['xíng', 'xing2']],
  倔强: [['jué', 'jue2'], ['jiàng', 'jiang4']],
  屏息: [['bǐng', 'bing3'], ['xī', 'xi1']],
  枝折花落: [['zhī', 'zhi1'], ['shé', 'she2'], ['huā', 'hua1'], ['luò', 'luo4']],
  系鞋带: [['jì', 'ji4'], ['xié', 'xie2'], ['dài', 'dai4']],
  闷热: [['mēn', 'men1'], ['rè', 're4']],
  闷雷滚动: [['mèn', 'men4'], ['léi', 'lei2'], ['gǔn', 'gun3'], ['dòng', 'dong4']],
  薄雾: [['bó', 'bo2'], ['wù', 'wu4']],
  尽量: [['jǐn', 'jin3'], ['liàng', 'liang4']],
  露馅儿: [['lòu', 'lou4'], ['xiàn', 'xian4'], ['er', 'er0']],
  剥莲蓬: [['bō', 'bo1'], ['lián', 'lian2'], ['peng', 'peng0']],
  哄堂大笑: [['hōng', 'hong1'], ['táng', 'tang2'], ['dà', 'da4'], ['xiào', 'xiao4']],
  朝霞: [['zhāo', 'zhao1'], ['xiá', 'xia2']],
  盛开: [['shèng', 'sheng4'], ['kāi', 'kai1']],
  龟裂: [['jūn', 'jun1'], ['liè', 'lie4']],
  供品: [['gòng', 'gong4'], ['pǐn', 'pin3']],
  晃晃荡荡: [['huàng', 'huang4'], ['huàng', 'huang4'], ['dàng', 'dang4'], ['dàng', 'dang4']],
  晕头转向: [['yūn', 'yun1'], ['tóu', 'tou2'], ['zhuàn', 'zhuan4'], ['xiàng', 'xiang4']],
  寒号鸟: [['hán', 'han2'], ['háo', 'hao2'], ['niǎo', 'niao3']],
  哀号: [['āi', 'ai1'], ['háo', 'hao2']],
  风号浪吼: [['fēng', 'feng1'], ['háo', 'hao2'], ['làng', 'lang4'], ['hǒu', 'hou3']],
  狂风怒号: [['kuáng', 'kuang2'], ['fēng', 'feng1'], ['nù', 'nu4'], ['háo', 'hao2']],
  北风怒号: [['běi', 'bei3'], ['fēng', 'feng1'], ['nù', 'nu4'], ['háo', 'hao2']],
  纤夫: [['qiàn', 'qian4'], ['fū', 'fu1']],
  纤细: [['xiān', 'xian1'], ['xì', 'xi4']],
  勉强: [['miǎn', 'mian3'], ['qiǎng', 'qiang3']],
  强迫: [['qiǎng', 'qiang3'], ['pò', 'po4']],
  不可计数: [['bù', 'bu4'], ['kě', 'ke3'], ['jì', 'ji4'], ['shǔ', 'shu3']],
  不可胜数: [['bù', 'bu4'], ['kě', 'ke3'], ['shèng', 'sheng4'], ['shǔ', 'shu3']],
  不计其数: [['bù', 'bu4'], ['jì', 'ji4'], ['qí', 'qi2'], ['shù', 'shu4']],
  数落: [['shǔ', 'shu3'], ['luo', 'luo0']],
  弹片: [['dàn', 'dan4'], ['piàn', 'pian4']],
  子弹: [['zǐ', 'zi3'], ['dàn', 'dan4']],
  手榴弹: [['shǒu', 'shou3'], ['liú', 'liu2'], ['dàn', 'dan4']],
  入场券: [['rù', 'ru4'], ['chǎng', 'chang3'], ['quàn', 'quan4']],
  瘦削: [['shòu', 'shou4'], ['xuē', 'xue1']],
  沉着: [['chén', 'chen2'], ['zhuó', 'zhuo2']],
  穿着: [['chuān', 'chuan1'], ['zhuó', 'zhuo2']],
  睡着: [['shuì', 'shui4'], ['zháo', 'zhao2']],
  着急: [['zháo', 'zhao2'], ['jí', 'ji2']],
  调遣: [['diào', 'diao4'], ['qiǎn', 'qian3']],
  调度: [['diào', 'diao4'], ['dù', 'du4']],
  语调: [['yǔ', 'yu3'], ['diào', 'diao4']],
  单调: [['dān', 'dan1'], ['diào', 'diao4']],
  羊圈: [['yáng', 'yang2'], ['juàn', 'juan4']],
  项圈: [['xiàng', 'xiang4'], ['quān', 'quan1']],
  称赞: [['chēng', 'cheng1'], ['zàn', 'zan4']],
  匀称: [['yún', 'yun2'], ['chèn', 'chen4']],
  堪称: [['kān', 'kan1'], ['chēng', 'cheng1']],
  荷叶: [['hé', 'he2'], ['yè', 'ye4']],
  荷花: [['hé', 'he2'], ['huā', 'hua1']],
  空地: [['kòng', 'kong4'], ['dì', 'di4']],
  空隙: [['kòng', 'kong4'], ['xì', 'xi4']],
  空手: [['kōng', 'kong1'], ['shǒu', 'shou3']],
  半空: [['bàn', 'ban4'], ['kōng', 'kong1']],
  天空: [['tiān', 'tian1'], ['kōng', 'kong1']],
  背包: [['bēi', 'bei1'], ['bāo', 'bao1']],
  背着: [['bēi', 'bei1'], ['zhe', 'zhe0']],
  脊背: [['jǐ', 'ji3'], ['bèi', 'bei4']],
  离乡背井: [['lí', 'li2'], ['xiāng', 'xiang1'], ['bèi', 'bei4'], ['jǐng', 'jing3']],
  扇子: [['shàn', 'shan4'], ['zi', 'zi0']],
  扇动: [['shān', 'shan1'], ['dòng', 'dong4']],
  磨坊: [['mò', 'mo4'], ['fáng', 'fang2']],
  磨粉: [['mó', 'mo2'], ['fěn', 'fen3']],
  作坊: [['zuō', 'zuo1'], ['fang', 'fang0']],
  夹袄: [['jiá', 'jia2'], ['ǎo', 'ao3']],
  旋风: [['xuàn', 'xuan4'], ['fēng', 'feng1']],
  旋转: [['xuán', 'xuan2'], ['zhuǎn', 'zhuan3']],
  盘旋: [['pán', 'pan2'], ['xuán', 'xuan2']],
  转眼: [['zhuǎn', 'zhuan3'], ['yǎn', 'yan3']],
  转身: [['zhuǎn', 'zhuan3'], ['shēn', 'shen1']],
  转笔刀: [['zhuàn', 'zhuan4'], ['bǐ', 'bi3'], ['dāo', 'dao1']],
  乱转: [['luàn', 'luan4'], ['zhuàn', 'zhuan4']],
  转来转去: [['zhuàn', 'zhuan4'], ['lái', 'lai2'], ['zhuàn', 'zhuan4'], ['qù', 'qu4']],
  角色: [['jué', 'jue2'], ['sè', 'se4']],
  一刹那: [['yī', 'yi1'], ['chà', 'cha4'], ['nà', 'na4']],
  刹那: [['chà', 'cha4'], ['nà', 'na4']],
  淹没: [['yān', 'yan1'], ['mò', 'mo4']],
  吞没: [['tūn', 'tun1'], ['mò', 'mo4']],
  没有: [['méi', 'mei2'], ['yǒu', 'you3']],
  便宜行事: [['biàn', 'bian4'], ['yí', 'yi2'], ['xíng', 'xing2'], ['shì', 'shi4']],
  重阳: [['chóng', 'chong2'], ['yáng', 'yang2']],
  重新: [['chóng', 'chong2'], ['xīn', 'xin1']],
  重复: [['chóng', 'chong2'], ['fù', 'fu4']],
  重叠: [['chóng', 'chong2'], ['dié', 'die2']],
  重整旗鼓: [['chóng', 'chong2'], ['zhěng', 'zheng3'], ['qí', 'qi2'], ['gǔ', 'gu3']],
  重见天日: [['chóng', 'chong2'], ['jiàn', 'jian4'], ['tiān', 'tian1'], ['rì', 'ri4']],
  沉重: [['chén', 'chen2'], ['zhòng', 'zhong4']],
  笨重: [['bèn', 'ben4'], ['zhòng', 'zhong4']],
  郑重: [['zhèng', 'zheng4'], ['zhòng', 'zhong4']],
  重于泰山: [['zhòng', 'zhong4'], ['yú', 'yu2'], ['tài', 'tai4'], ['shān', 'shan1']],
  语重心长: [['yǔ', 'yu3'], ['zhòng', 'zhong4'], ['xīn', 'xin1'], ['cháng', 'chang2']],
  相间: [['xiāng', 'xiang1'], ['jiàn', 'jian4']],
  间隔: [['jiàn', 'jian4'], ['gé', 'ge2']],
  间断: [['jiàn', 'jian4'], ['duàn', 'duan4']],
  中间: [['zhōng', 'zhong1'], ['jiān', 'jian1']],
  时间: [['shí', 'shi2'], ['jiān', 'jian1']],
  假装: [['jiǎ', 'jia3'], ['zhuāng', 'zhuang1']],
  假如: [['jiǎ', 'jia3'], ['rú', 'ru2']],
  放假: [['fàng', 'fang4'], ['jià', 'jia4']],
  假日: [['jià', 'jia4'], ['rì', 'ri4']],
  省吃俭用: [['shěng', 'sheng3'], ['chī', 'chi1'], ['jiǎn', 'jian3'], ['yòng', 'yong4']],
  节省: [['jié', 'jie2'], ['shěng', 'sheng3']],
  省略号: [['shěng', 'sheng3'], ['lüè', 'lve4'], ['hào', 'hao4']],
  都督: [['dū', 'du1'], ['dū', 'du1']],
  首都: [['shǒu', 'shou3'], ['dū', 'du1']],
  到处: [['dào', 'dao4'], ['chù', 'chu4']],
  深处: [['shēn', 'shen1'], ['chù', 'chu4']],
  住处: [['zhù', 'zhu4'], ['chù', 'chu4']],
  别处: [['bié', 'bie2'], ['chù', 'chu4']],
  惩处: [['chéng', 'cheng2'], ['chǔ', 'chu3']],
  朝夕相处: [['zhāo', 'zhao1'], ['xī', 'xi1'], ['xiāng', 'xiang1'], ['chǔ', 'chu3']],
  养尊处优: [['yǎng', 'yang3'], ['zūn', 'zun1'], ['chǔ', 'chu3'], ['yōu', 'you1']],
  兴致勃勃: [['xìng', 'xing4'], ['zhì', 'zhi4'], ['bó', 'bo2'], ['bó', 'bo2']],
  高兴: [['gāo', 'gao1'], ['xìng', 'xing4']],
  振兴: [['zhèn', 'zhen4'], ['xīng', 'xing1']],
  血泊: [['xuè', 'xue4'], ['pō', 'po1']],
  血液: [['xuè', 'xue4'], ['yè', 'ye4']],
  热血沸腾: [['rè', 're4'], ['xuè', 'xue4'], ['fèi', 'fei4'], ['téng', 'teng2']],
  剥皮: [['bāo', 'bao1'], ['pí', 'pi2']],
  削弱: [['xuē', 'xue1'], ['ruò', 'ruo4']],
  宁可: [['nìng', 'ning4'], ['kě', 'ke3']],
  宁静: [['níng', 'ning2'], ['jìng', 'jing4']],
  安宁: [['ān', 'an1'], ['níng', 'ning2']],
  倒影: [['dào', 'dao4'], ['yǐng', 'ying3']],
  倒映: [['dào', 'dao4'], ['yìng', 'ying4']],
  倒霉: [['dǎo', 'dao3'], ['méi', 'mei2']],
  跌倒: [['diē', 'die1'], ['dǎo', 'dao3']],
  帮倒忙: [['bāng', 'bang1'], ['dào', 'dao4'], ['máng', 'mang2']],
  轰然倒塌: [['hōng', 'hong1'], ['rán', 'ran2'], ['dǎo', 'dao3'], ['tā', 'ta1']],
  排山倒海: [['pái', 'pai2'], ['shān', 'shan1'], ['dǎo', 'dao3'], ['hǎi', 'hai3']],
  翻箱倒柜: [['fān', 'fan1'], ['xiāng', 'xiang1'], ['dǎo', 'dao3'], ['guì', 'gui4']],
  挑水: [['tiāo', 'tiao1'], ['shuǐ', 'shui3']],
  挑粮: [['tiāo', 'tiao1'], ['liáng', 'liang2']],
  挑战: [['tiǎo', 'tiao3'], ['zhàn', 'zhan4']],
  划亮: [['huá', 'hua2'], ['liàng', 'liang4']],
  出谋划策: [['chū', 'chu1'], ['móu', 'mou2'], ['huà', 'hua4'], ['cè', 'ce4']],
  劲挺: [['jìng', 'jing4'], ['tǐng', 'ting3']],
  使劲: [['shǐ', 'shi3'], ['jìn', 'jin4']],
  得不到: [['dé', 'de2'], ['bù', 'bu4'], ['dào', 'dao4']],
  觉得: [['jué', 'jue2'], ['de', 'de0']],
  懂得: [['dǒng', 'dong3'], ['de', 'de0']],
  恨不得: [['hèn', 'hen4'], ['bù', 'bu4'], ['dé', 'de2']],
  哭笑不得: [['kū', 'ku1'], ['xiào', 'xiao4'], ['bù', 'bu4'], ['dé', 'de2']],
  百思不得: [['bǎi', 'bai3'], ['sī', 'si1'], ['bù', 'bu4'], ['dé', 'de2']],
  万不得已: [['wàn', 'wan4'], ['bù', 'bu4'], ['dé', 'de2'], ['yǐ', 'yi3']],
  得心应手: [['dé', 'de2'], ['xīn', 'xin1'], ['yìng', 'ying4'], ['shǒu', 'shou3']],
  得意扬扬: [['dé', 'de2'], ['yì', 'yi4'], ['yáng', 'yang2'], ['yáng', 'yang2']],
  死得其所: [['sǐ', 'si3'], ['dé', 'de2'], ['qí', 'qi2'], ['suǒ', 'suo3']],
  心安理得: [['xīn', 'xin1'], ['ān', 'an1'], ['lǐ', 'li3'], ['dé', 'de2']],
  悠然自得: [['yōu', 'you1'], ['rán', 'ran2'], ['zì', 'zi4'], ['dé', 'de2']],
  应当: [['yīng', 'ying1'], ['dāng', 'dang1']],
  应该: [['yīng', 'ying1'], ['gāi', 'gai1']],
  应接不暇: [['yìng', 'ying4'], ['jiē', 'jie1'], ['bù', 'bu4'], ['xiá', 'xia2']],
  弗能应: [['fú', 'fu2'], ['néng', 'neng2'], ['yìng', 'ying4']],
  相映成趣: [['xiāng', 'xiang1'], ['yìng', 'ying4'], ['chéng', 'cheng2'], ['qù', 'qu4']],
  好客: [['hào', 'hao4'], ['kè', 'ke4']],
  好奇: [['hào', 'hao4'], ['qí', 'qi2']],
  嗜好: [['shì', 'shi4'], ['hào', 'hao4']],
  好事: [['hǎo', 'hao3'], ['shì', 'shi4']],
  好像: [['hǎo', 'hao3'], ['xiàng', 'xiang4']],
  好朋友: [['hǎo', 'hao3'], ['péng', 'peng2'], ['you', 'you0']],
  和好: [['hé', 'he2'], ['hǎo', 'hao3']],
  好歹: [['hǎo', 'hao3'], ['dǎi', 'dai3']],
  好不容易: [['hǎo', 'hao3'], ['bù', 'bu4'], ['róng', 'rong2'], ['yì', 'yi4']],
  没完没了: [['méi', 'mei2'], ['wán', 'wan2'], ['méi', 'mei2'], ['liǎo', 'liao3']],
  了不起: [['liǎo', 'liao3'], ['bù', 'bu4'], ['qǐ', 'qi3']],
  凉了: [['liáng', 'liang2'], ['le', 'le0']],
  黄了: [['huáng', 'huang2'], ['le', 'le0']],
  下雪了: [['xià', 'xia4'], ['xuě', 'xue3'], ['le', 'le0']],
  罢了: [['bà', 'ba4'], ['le', 'le0']],
  吓了一跳: [['xià', 'xia4'], ['le', 'le0'], ['yī', 'yi1'], ['tiào', 'tiao4']],
  吓唬: [['xià', 'xia4'], ['hu', 'hu0']],
  威吓: [['wēi', 'wei1'], ['hè', 'he4']],
  冰尜儿: [['bīng', 'bing1'], ['gá', 'ga2'], ['er', 'er0']],
  挓挲: [['zhā', 'zha1'], ['sa', 'sa0']],
  黑魆魆: [['hēi', 'hei1'], ['xū', 'xu1'], ['xū', 'xu1']],
  公鸡鹐架: [['gōng', 'gong1'], ['jī', 'ji1'], ['qiān', 'qian1'], ['jià', 'jia4']],
  严监生: [['yán', 'yan2'], ['jiàn', 'jian4'], ['shēng', 'sheng1']],
};

const RAW_SOURCES: Array<{ grade: GradeNumber; semester: Semester; words: string[] }> = [
  { grade: 1, semester: '上', words: GRADE_1_UPPER },
  { grade: 1, semester: '下', words: GRADE_1_LOWER },
  { grade: 2, semester: '上', words: GRADE_2_UPPER },
  { grade: 2, semester: '下', words: GRADE_2_LOWER },
  { grade: 3, semester: '上', words: GRADE_3_UPPER },
  { grade: 3, semester: '下', words: GRADE_3_LOWER },
  { grade: 4, semester: '上', words: GRADE_4_UPPER },
  { grade: 4, semester: '下', words: GRADE_4_LOWER },
  { grade: 5, semester: '上', words: GRADE_5_UPPER },
  { grade: 5, semester: '下', words: GRADE_5_LOWER },
  { grade: 6, semester: '上', words: GRADE_6_UPPER },
  { grade: 6, semester: '下', words: GRADE_6_LOWER },
];

function buildRawEntries(): RawVocabEntry[] {
  const seen = new Set<string>();
  const result: RawVocabEntry[] = [];

  for (const src of RAW_SOURCES) {
    for (const raw of src.words) {
      const word = raw.trim();
      if (!word || seen.has(word)) continue;
      seen.add(word);
      result.push({
        id: `v-g${src.grade}-${word}`,
        word,
        grade: src.grade,
        semester: src.semester,
      });
    }
  }

  return result;
}

export const ALL_VOCAB_ENTRIES: RawVocabEntry[] = buildRawEntries();

export const VOCAB_ENTRIES_BY_GRADE: Record<GradeNumber, RawVocabEntry[]> = {
  1: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 1),
  2: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 2),
  3: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 3),
  4: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 4),
  5: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 5),
  6: ALL_VOCAB_ENTRIES.filter((e) => e.grade === 6),
};

function parseNumSyllable(rawNum: string): { letters: string; tone: ToneNumber } {
  const cleaned = rawNum
    .toLowerCase()
    .replace(/ü/g, 'v')
    .replace(/u:/g, 'v')
    .trim();

  const match = cleaned.match(/^([a-z]+)([0-5])?$/);
  if (!match) {
    const lettersOnly = cleaned.replace(/[^a-z]/g, '');
    return { letters: lettersOnly, tone: 0 };
  }

  const letters = match[1];
  const toneDigit = match[2] ? Number(match[2]) : 0;
  const tone: ToneNumber =
    toneDigit >= 1 && toneDigit <= 4 ? (toneDigit as ToneNumber) : 0;

  return { letters, tone };
}

const compiledCache = new Map<string, PracticeItem>();

/**
 * Convert a RawVocabEntry into a full PracticeItem with accurate per-syllable
 * display pinyin, a-z input keys (with ü -> v), and 0-4 tone numbers.
 */
export function compileVocabEntry(entry: RawVocabEntry): PracticeItem {
  const cached = compiledCache.get(entry.id);
  if (cached) return cached;

  const chars = Array.from(entry.word);
  const override = TEXTBOOK_OVERRIDES[entry.word];

  let displayArr: string[];
  let numArr: string[];

  if (override && override.length === chars.length) {
    displayArr = override.map(([d]) => d);
    numArr = override.map(([, n]) => n);
  } else {
    displayArr = pinyin(entry.word, { type: 'array', toneType: 'symbol' });
    numArr = pinyin(entry.word, { type: 'array', toneType: 'num', v: true });
  }

  const syllables = chars.map((char, idx) => {
    const disp = displayArr[idx] ?? '';
    const { letters, tone } = parseNumSyllable(numArr[idx] ?? '');
    return {
      char,
      pinyinDisplay: disp,
      inputKeys: letters.split(''),
      tone,
    };
  });

  const inputKeys = syllables.flatMap((s) => s.inputKeys);
  const hasUmlautV = syllables.some((s) => s.inputKeys.includes('v'));

  const item: PracticeItem = {
    id: entry.id,
    display: entry.word,
    pinyinDisplay: syllables.map((s) => s.pinyinDisplay).join(' '),
    inputKeys,
    tone: syllables[0]?.tone ?? 0,
    syllables,
    speechText: entry.word,
    grade: entry.grade,
    semester: entry.semester,
    hint: hasUmlautV ? '提示：词语中的 ü 请按键盘上的 V 键' : undefined,
  };

  compiledCache.set(entry.id, item);
  return item;
}
