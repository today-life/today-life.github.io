/* 오늘의 운세 계산 핵심 — index.html 안의 계산 코드를 그대로 옮겨 온 파일
   (working/날짜별-운세-빌더/build_unse.py 가 index.html에서 자동으로 잘라 만듦. 직접 고치지 말 것) */
(function (root) {
'use strict';
  var STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEMS_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCHES_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]; // 목 화 토 금 수
  var ELEM_NAME = ['목', '화', '토', '금', '수'];
  var ELEM_H = ['木', '火', '土', '金', '水'];
  var WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  var COLORS = [
    { name: '하늘색', hex: '#7CC4F2' },
    { name: '벚꽃 핑크', hex: '#F4A6B8' },
    { name: '민트', hex: '#7FD6B4' },
    { name: '라벤더', hex: '#B7A6F5' },
    { name: '살구색', hex: '#F6B286' },
    { name: '연두', hex: '#B8D88A' },
    { name: '크림 화이트', hex: '#F1E7CF' },
    { name: '코발트 블루', hex: '#4E7BE3' },
    { name: '버건디', hex: '#A33E58' },
    { name: '카멜 브라운', hex: '#B2875B' },
    { name: '실버 그레이', hex: '#B9C0C8' },
    { name: '골드 옐로', hex: '#E9C15B' }
  ];
  var DIRECTIONS = ['동쪽', '서쪽', '남쪽', '북쪽', '동남쪽', '동북쪽', '서남쪽', '서북쪽'];
  // 행운의 방향별로 하나씩 추천하는 나들이 여행지
  var TRIP_BY_DIR = {
    '동쪽':    { place: '영천 은해사', note: '아늑한 산사의 숲길을 천천히 걷기 좋아요.' },
    '서쪽':    { place: '대구 수성못', note: '물가를 따라 한 바퀴 돌기 좋은 도심 산책길이에요.' },
    '남쪽':    { place: '밀양 영남루', note: '강 위에 걸린 오래된 누각, 바람이 시원해요.' },
    '북쪽':    { place: '팔공산 동화사', note: '한 시간 남짓이면 닿는 큰절, 오르막도 편해요.' },
    '동남쪽':  { place: '경주 보문호', note: '호수 바람 맞으며 반나절 보내기 좋아요.' },
    '동북쪽':  { place: '영천 보현산 천문과학관', note: '해와 달, 별 이야기를 가까이서 볼 수 있어요.' },
    '서남쪽':  { place: '달성 비슬산 자연휴양림', note: '울창한 숲길 산책으로 하루를 보내기 좋아요.' },
    '서북쪽':  { place: '대구 서문시장', note: '먹거리 구경하며 시장 한 바퀴 어때요.' }
  };

  // ---- 운세 문구 풀 (날짜·생일 해시로 골라 매일 달라진다) ----
  var TOTAL_HIGH = [
    '작은 정리 하나가 큰 기회를 불러오는 날이에요.',
    '오늘의 흐름이 내 편이에요. 미뤄 둔 일 하나를 꺼내 보세요.',
    '먼저 건넨 인사가 좋은 소식으로 돌아와요.',
    '망설이던 그 일, 오늘은 시작해도 좋아요.',
    '기분 좋은 우연이 찾아오기 쉬운 날이에요.',
    '평소보다 말이 잘 통하는 날, 중요한 대화는 오늘 해 보세요.',
    '작은 성과가 쌓여 자신감이 올라가는 날이에요.',
    '주변의 도움이 자연스럽게 들어오는 날이에요.',
    '발걸음이 가벼워지는 날, 나가서 바람 한 번 쐬어 보세요.',
    '오늘 들인 노력이 생각보다 빨리 결실을 맺어요.',
    '기다리던 연락이 반가운 소식을 들고 올 수 있어요.',
    '한 가지 일이 잘 풀리면 그 기세로 다음 일도 풀려요.'
  ];
  var TOTAL_MID = [
    '무난한 흐름 속에 작은 기회가 숨어 있어요.',
    '평소대로만 해도 충분한 날이에요. 욕심은 조금만 내려놓아요.',
    '조용히 흐름을 살피면 답이 보이는 날이에요.',
    '한 박자 쉬어 가면 더 잘 풀리는 날이에요.',
    '작은 일 하나를 끝내면 하루가 산뜻해져요.',
    '기분 전환 한 번이 운을 올려 주는 날이에요.',
    '할 일 목록을 정리하면 마음이 한결 가벼워져요.',
    '서두르지 않으면 필요한 것을 다 챙기는 날이에요.',
    '오늘은 받기보다 나누는 쪽이 기분 좋은 날이에요.',
    '한 가지에 집중하면 생각보다 좋은 결과가 나와요.',
    '작은 약속을 지키면 신뢰가 쌓이는 날이에요.',
    '날씨처럼 기분도 가볍게, 흐름에 맡겨 보세요.'
  ];
  var TOTAL_LOW = [
    '조금 느긋하게 가는 게 이로운 날이에요.',
    '무리한 결정은 내일로 미뤄 두세요. 오늘은 쉬어 가도 괜찮아요.',
    '평소보다 한 박자 천천히 움직이면 실수가 줄어요.',
    '기대를 조금 낮추면 오히려 편안한 하루가 돼요.',
    '작은 일에 화가 날 수 있어요. 한 번 숨 고르고 말해 보세요.',
    '지갑이 열리기 쉬운 날이니 필요한 것만 사요.',
    '오늘은 새로 시작하기보다 마무리에 힘을 주세요.',
    '피곤이 먼저 쌓이는 날, 일찍 쉬는 게 최고의 선택이에요.',
    '말 한마디를 고르면 하루가 편해지는 날이에요.',
    '잘 안 풀리면 잠깐 멈추고 차 한 잔 드세요.'
  ];
  var CATS = [
    { key: 'money', name: '재물운', glyph: 'wallet', pool: [
      '작은 지출 하나를 참으면 저녁이 한결 가벼워져요.',
      '장바구니에 담기 전에 하루만 더 생각해 보세요.',
      '알뜰한 선택이 통장에 여유를 만들어요.',
      '오늘은 큰 지출보다 소소한 절약이 이득이에요.',
      '생각지 못한 작은 수입이 생길 수 있어요.',
      '구독 서비스 한 가지를 점검해 보기 좋은 날이에요.',
      '충동구매만 피하면 돈이 잘 새지 않아요.',
      '가격을 비교하고 사면 좋은 물건을 만나요.',
      '오늘 쓴 돈은 기록해 두면 내일 도움이 돼요.',
      '아껴 둔 돈을 꺼낼 만한 쓸모 있는 지출이 있어요.',
      '선물이나 식대 지출이 조금 늘 수 있어요. 예산 안에서 해요.',
      '작은 부수입 아이디어가 떠오르니 메모해 두세요.',
      '계좌를 한 번 들여다보면 새는 돈을 찾아요.',
      '비싼 것보다 오래 쓰는 좋은 것을 고르는 날이에요.',
      '오늘은 돈보다 시간이 더 아까워요. 일은 간단히 끝내요.',
      '이모저모 계산해 보면 수지가 맞는 선택을 해요.'
    ]},
    { key: 'work', name: '일·직장운', glyph: 'briefcase', pool: [
      '미뤄 둔 일 하나를 먼저 처리하면 하루가 잘 풀려요.',
      '동료에게 먼저 물어보면 일이 더 빨리 풀려요.',
      '꼼꼼히 한 번 더 확인하면 실수를 막아요.',
      '중요한 보고는 짧고 분명하게 해 보세요.',
      '집중이 잘 되는 날, 어려운 일을 앞에 두세요.',
      '작은 도움을 건네면 신뢰가 쌓여요.',
      '일정을 정리하면 빈틈이 보여요.',
      '새로운 방법을 시도하기 좋은 날이에요.',
      '서두르지 않고 순서대로 하면 다 해내요.',
      '회의에서는 한 가지만 꼭 말하고 나오세요.',
      '상사와의 대화는 솔직하되 차분하게 하세요.',
      '처음 해 보는 업무도 차근차근 하면 잘 돼요.',
      '마감을 앞두고 있다면 오전에 하나 끝내 두세요.',
      '칭찬 한마디가 팀 분위기를 밝게 만들어요.',
      '메모해 둔 것을 정리하면 생각이 맑아져요.',
      '오늘의 수고는 기록으로 남겨 두면 다음에 빛을 봐요.'
    ]},
    { key: 'health', name: '건강운', glyph: 'dumbbell', pool: [
      '한 시간에 한 번은 일어나 어깨를 크게 돌려 주세요.',
      '목과 어깨를 따뜻하게 해 주면 한결 편해져요.',
      '물 한 잔을 자주 마시면 피로가 덜 쌓여요.',
      '점심 뒤 10분 산책이 오후 컨디션을 살려요.',
      '허리를 곧게 펴고 앉는 것만으로도 부담이 줄어요.',
      '오늘은 평소보다 일찍 잠자리에 들어 보세요.',
      '어깨가 뻐근하면 스트레칭 3분이 좋은 약이에요.',
      '따뜻한 차 한 잔이 몸을 부드럽게 깨워요.',
      '무거운 짐은 나눠 들어 허리를 지켜 주세요.',
      '몸이 보내는 신호를 한 번쯤 살펴보세요.',
      '눈을 자주 감고 쉬게 하면 피로가 풀려요.',
      '오늘은 기름진 음식보다 담백하게 먹어 보세요.',
      '따뜻한 물로 목욕하면 밤잠이 깊어져요.',
      '커피는 오후 늦게는 줄이면 잠이 잘 와요.',
      '가볍게 기지개를 켜면 하루가 상쾌해져요.',
      '체력을 아끼고 싶다면 오늘은 큰 무리는 피하세요.'
    ]},
    { key: 'love', name: '인연운', glyph: 'heart', pool: [
      '먼저 건넨 안부 한마디가 마음을 이어 줘요.',
      '가까운 사람에게 고마운 마음을 짧게 전해 보세요.',
      '오늘은 듣는 쪽이 더 매력적인 날이에요.',
      '오랜만에 연락해 볼 만한 사람이 떠올라요.',
      '솔직한 마음이 통하는 날, 작은 말이라도 꺼내 보세요.',
      '서운했던 일이 있다면 차분히 이야기해 보세요.',
      '웃는 얼굴이 좋은 인연을 끌어당겨요.',
      '새로운 사람과의 만남이 가볍게 시작될 수 있어요.',
      '함께 먹는 한 끼가 사이를 더 가깝게 해요.',
      '상대의 말을 끝까지 들어주면 호감이 올라가요.',
      '오늘은 기대보다 한 걸음 가까이 다가가도 좋아요.',
      '작은 선물 한 가지가 마음을 전해 줘요.',
      '연락을 기다리기보다 가볍게 먼저 보내 보세요.',
      '약속 시간을 지키는 것이 최고의 매력이에요.',
      '혼자 있는 시간도 충전이 되는 날이에요.',
      '칭찬 한마디가 누군가의 하루를 밝혀요.'
    ]}
  ];

  // ---- 해시와 난수 (날짜+생일 → 언제 계산해도 같은 결과) ----
  function hash32(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rngFor(parts) {
    return mulberry32(hash32(parts.join('|')));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  // 양력 날짜의 일진(60갑자) 번호. 2000-01-01 = 무오(54) 기준으로 검증한 공식.
  function dayPillarIndex(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    var jdn = d + Math.floor((153 * mm + 2) / 5) + 365 * yy
      + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    return ((jdn + 49) % 60 + 60) % 60;
  }

  // 오늘의 기운(천간 오행)과 태어난 날 기운의 관계
  function elementRelation(today, birth) {
    if (today === birth) return { adj: 0.20, text: '같은 기운이 모여 힘이 나는 날' };
    if ((today + 1) % 5 === birth) return { adj: 0.35, text: '오늘 기운이 나를 키워 주는 날' };
    if ((birth + 1) % 5 === today) return { adj: 0.12, text: '내 기운이 밖으로 뻗는 날' };
    if ((today + 2) % 5 === birth) return { adj: -0.45, text: '기운이 부딪히니 서두르지 않는 게 좋은 날' };
    return { adj: -0.12, text: '내가 흐름을 쥐고 가는 날' };
  }

  function kstParts(dt) {
    var t = new Date(dt.getTime() + 9 * 3600 * 1000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }
  function dateKeyOf(t) { return t.y + '-' + pad2(t.m) + '-' + pad2(t.d); }

  // 어제와 똑같은 문장·색·숫자가 이어서 나오지 않게, 날짜 순서대로 선택값을 이어 계산한다.
  // (같은 날·같은 생일이면 언제 계산해도 같은 결과)
  var chainMemo = {};
  function chainIndex(day, birthStr, kind, len) {
    var target = dateKeyOf(day);
    var cacheKey = birthStr + '|' + kind + '|' + len;
    var memo = chainMemo[cacheKey];
    if (!memo) {
      memo = chainMemo[cacheKey] = {
        keys: [], vals: [],
        lastMs: Date.UTC(2020, 0, 1) - 86400000,
        prev: -1
      };
    }
    var endMs = Date.UTC(day.y, day.m - 1, day.d);
    var cursor = memo.lastMs + 86400000;
    while (cursor <= endMs) {
      var cd = new Date(cursor);
      var key = cd.getUTCFullYear() + '-' + pad2(cd.getUTCMonth() + 1) + '-' + pad2(cd.getUTCDate());
      var r = Math.floor(rngFor([key, birthStr, kind])() * len);
      if (r === memo.prev) r = (r + 1) % len;
      memo.keys.push(key);
      memo.vals.push(r);
      memo.prev = r;
      memo.lastMs = cursor;
      cursor += 86400000;
    }
    var at = memo.keys.indexOf(target);
    if (at >= 0) return memo.vals[at];
    return Math.floor(rngFor([target, birthStr, kind])() * len);
  }

  function readBirth() {
    try {
      var v = localStorage.getItem(BIRTH_KEY);
      if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    } catch (e) {}
    return null;
  }
  function writeBirth(v) {
    try {
      if (v) localStorage.setItem(BIRTH_KEY, v);
      else localStorage.removeItem(BIRTH_KEY);
    } catch (e) {}
  }

  function validBirth(v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    var p = v.split('-').map(Number);
    if (p[0] < 1920 || p[0] > 2100) return false;
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return dt.getUTCFullYear() === p[0] && dt.getUTCMonth() === p[1] - 1 && dt.getUTCDate() === p[2];
  }

  function computeFortune(today, birthStr) {
    var dateStr = dateKeyOf(today);
    var bp = birthStr.split('-').map(Number);
    var bIdx = dayPillarIndex(bp[0], bp[1], bp[2]);
    var bElem = STEM_ELEM[bIdx % 10];

    var tIdx = dayPillarIndex(today.y, today.m, today.d);
    var tStem = tIdx % 10, tBranch = tIdx % 12;
    var tElem = STEM_ELEM[tStem];
    var rel = elementRelation(tElem, bElem);
    var rt = rngFor([dateStr, birthStr, 'total']);
    var total = clamp(Math.round(3.25 + rel.adj + (rt() + rt() - 1) * 1.7), 1, 5);

    // 총운 한 줄 (별점 구간마다 문구 풀이 따로 있다)
    var tier = total >= 4 ? 'high' : (total === 3 ? 'mid' : 'low');
    var pool = tier === 'high' ? TOTAL_HIGH : (tier === 'mid' ? TOTAL_MID : TOTAL_LOW);
    var totalLine = pool[chainIndex(today, birthStr, 'total-line-' + tier, pool.length)];

    // 분야별 별점과 조언
    var cats = {};
    CATS.forEach(function (c) {
      var rc = rngFor([dateStr, birthStr, 'cat', c.key]);
      var stars = clamp(Math.round(3.15 + rel.adj * 0.5 + (rc() + rc() - 1) * 1.9), 1, 5);
      var advice = c.pool[chainIndex(today, birthStr, 'advice-' + c.key, c.pool.length)];
      cats[c.key] = { stars: stars, advice: advice };
    });

    var lucky = {
      color: COLORS[chainIndex(today, birthStr, 'lucky-color', COLORS.length)],
      number: 1 + chainIndex(today, birthStr, 'lucky-number', 9),
      dir: DIRECTIONS[chainIndex(today, birthStr, 'lucky-dir', DIRECTIONS.length)]
    };

    var zodiacIdx = ((bp[0] - 4) % 12 + 12) % 12;

    return {
      dateStr: dateStr,
      dateText: today.y + '년 ' + today.m + '월 ' + today.d + '일 ' + WEEKDAYS[new Date(Date.UTC(today.y, today.m - 1, today.d)).getUTCDay()],
      metaText: bp[0] + '년 ' + bp[1] + '월 ' + bp[2] + '일생 · ' + ZODIAC[zodiacIdx] + '띠',
      pillarText: STEMS[tStem] + BRANCHES[tBranch] + '일(' + STEMS_H[tStem] + BRANCHES_H[tBranch] + '日) · ' + ELEM_NAME[tElem] + '(' + ELEM_H[tElem] + ') 기운',
      relText: rel.text,
      total: total,
      totalLine: totalLine,
      cats: cats,
      lucky: lucky
    };
  }

root.UnseCore = {
  computeFortune: computeFortune,
  dayPillarIndex: dayPillarIndex,
  elementRelation: elementRelation,
  validBirth: validBirth,
  CATS: CATS,
  WEEKDAYS: WEEKDAYS,
  STEMS: STEMS, BRANCHES: BRANCHES, ZODIAC: ZODIAC
};
})(typeof window !== 'undefined' ? window : globalThis);
