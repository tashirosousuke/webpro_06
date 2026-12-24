"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: false }));

// 第8回：駅データの一覧表示と追加
const station = [
  { id: 1, code: 'JE01', name: '東京駅' },
  { id: 2, code: 'JE07', name: '舞浜駅' },
  { id: 3, code: 'JE12', name: '新習志野駅' },
  { id: 4, code: 'JE13', name: '幕張豊砂駅' },
  { id: 5, code: 'JE14', name: '海浜幕張駅' },
  { id: 6, code: 'JE05', name: '新浦安駅' }
];

app.get("/keiyo", (req, res) => {
  res.render('db1', { data: station });
});

app.get("/keiyo/table", (req, res) => {
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  const id = Number(req.query.id);
  const { code, name, next } = req.query;
  if (!Number.isSafeInteger(id) || id < 1 ||
      typeof code !== 'string' || !code.trim() ||
      typeof name !== 'string' || !name.trim()) {
    return res.status(400).send('ID、駅コード、駅名を確認してください。');
  }
  if (station.some(row => row.id === id)) {
    return res.status(409).send('このIDはすでに使われています。');
  }

  station.push({ id, code: code.trim(), name: name.trim() });
  if (next === 'form') {
    return res.redirect('/public/keiyo_add.html');
  }
  res.redirect('/keiyo');
});

// 第9回：駅データの詳細表示と追加
const station2 = [
  { id: 1, code: 'JE01', name: '東京駅', change: '総武本線，中央線，etc', passengers: 403831, distance: 0 },
  { id: 2, code: 'JE02', name: '八丁堀駅', change: '日比谷線', passengers: 31071, distance: 1.2 },
  { id: 3, code: 'JE05', name: '新木場駅', change: '有楽町線，りんかい線', passengers: 67206, distance: 7.4 },
  { id: 4, code: 'JE07', name: '舞浜駅', change: '舞浜リゾートライン', passengers: 76156, distance: 12.7 },
  { id: 5, code: 'JE12', name: '新習志野駅', change: '', passengers: 11655, distance: 28.3 },
  { id: 6, code: 'JE17', name: '千葉みなと駅', change: '千葉都市モノレール', passengers: 16602, distance: 39.0 },
  { id: 7, code: 'JE18', name: '蘇我駅', change: '内房線，外房線', passengers: 31328, distance: 43.0 }
];

app.get("/keiyo2", (req, res) => {
  res.render('keiyo2', { data: station2 });
});

function stationInput(body = {}) {
  const { code, name, change = '', passengers, distance } = body;
  const passengerCount = Number(passengers);
  const distanceKm = Number(distance);
  if (typeof code !== 'string' || !code.trim() ||
      typeof name !== 'string' || !name.trim() || typeof change !== 'string' ||
      typeof passengers !== 'string' || !passengers.trim() ||
      !Number.isSafeInteger(passengerCount) || passengerCount < 0 ||
      typeof distance !== 'string' || !distance.trim() ||
      !Number.isFinite(distanceKm) || distanceKm < 0) {
    return null;
  }
  return { code: code.trim(), name: name.trim(), change: change.trim(),
    passengers: passengerCount, distance: distanceKm };
}

function stationIndex(value) {
  const index = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(index) &&
    index < station2.length ? index : -1;
}

app.get("/keiyo2/create", (req, res) => {
  res.render('keiyo2_form', { data: {}, index: null, error: '' });
});

app.post("/keiyo2", (req, res) => {
  const data = stationInput(req.body);
  if (!data) {
    return res.status(400).render('keiyo2_form', {
      data: req.body || {}, index: null, error: '駅の入力内容を確認してください。'
    });
  }
  const id = Math.max(0, ...station2.map(row => row.id)) + 1;
  station2.push({ id, ...data });
  res.redirect(303, '/keiyo2');
});

app.get("/keiyo2/edit/:number", (req, res) => {
  const index = stationIndex(req.params.number);
  if (index < 0) return res.status(404).send('駅が見つかりません。');
  res.render('keiyo2_form', { data: station2[index], index, error: '' });
});

app.post("/keiyo2/update/:number", (req, res) => {
  const index = stationIndex(req.params.number);
  if (index < 0) return res.status(404).send('駅が見つかりません。');
  const data = stationInput(req.body);
  if (!data) {
    return res.status(400).render('keiyo2_form', {
      data: req.body || {}, index, error: '駅の入力内容を確認してください。'
    });
  }
  station2[index] = { id: station2[index].id, ...data };
  res.redirect(303, '/keiyo2');
});

app.get("/keiyo2/delete/:number", (req, res) => {
  const index = stationIndex(req.params.number);
  if (index < 0) return res.status(404).send('駅が見つかりません。');
  res.render('keiyo2_delete', { data: station2[index], index });
});

app.post("/keiyo2/delete/:number", (req, res) => {
  const index = stationIndex(req.params.number);
  if (index < 0) return res.status(404).send('駅が見つかりません。');
  station2.splice(index, 1);
  res.redirect(303, '/keiyo2');
});

app.get("/keiyo2/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!/^\d+$/.test(req.params.number) || !Number.isSafeInteger(number) || number >= station2.length) {
    return res.status(404).send('駅が見つかりません。');
  }
  res.render('keiyo2_detail', { data: station2[number], index: number });
});

app.get("/keiyo2_add", (req, res) => {
  const id = Number(req.query.id);
  const data = stationInput(req.query);
  if (!Number.isSafeInteger(id) || id < 1 || !data) {
    return res.status(400).send('駅の入力内容を確認してください。');
  }
  if (station2.some(row => row.id === id)) {
    return res.status(409).send('このIDはすでに使われています。');
  }

  station2.push({ id, ...data });
  res.redirect('/keiyo2');
});

// 第8・9回：サイゼリヤのメニュー管理
const menuItems = [];

function menuInput(body = {}) {
  const item = {
    number: typeof body.number === 'string' ? body.number.trim() : '',
    name: typeof body.name === 'string' ? body.name.trim() : '',
    category: typeof body.category === 'string' ? body.category.trim() : '',
    price: typeof body.price === 'string' ? body.price.trim() : body.price
  };
  const price = Number(item.price);
  if (!/^\d+$/.test(item.number) || !item.name || !item.category ||
      !['number', 'string'].includes(typeof item.price) || item.price === '' ||
      !Number.isSafeInteger(price) || price < 0) return null;
  return { ...item, price };
}

app.get("/", (req, res) => res.redirect('/menu'));

app.get("/menu", (req, res) => {
  res.render('menu', { items: menuItems });
});

app.get("/menu/add", (req, res) => {
  res.render('menu_add', { item: {}, error: '', editing: false });
});

app.get("/menu/create", (req, res) => {
  res.redirect('/menu/add');
});

app.post(["/menu", "/menu/add"], (req, res) => {
  const item = menuInput(req.body);
  if (!item) {
    return res.status(400).render('menu_add', {
      item: req.body || {}, editing: false,
      error: '商品番号・商品名・カテゴリを入力し、税込価格には0以上の整数を入力してください。'
    });
  }
  if (menuItems.some(entry => entry.number === item.number)) {
    return res.status(409).render('menu_add', {
      item, editing: false, error: 'この商品番号はすでに登録されています。'
    });
  }

  menuItems.push(item);
  res.redirect(303, '/menu');
});

app.get("/menu/edit/:number", (req, res) => {
  const item = menuItems.find(entry => entry.number === req.params.number);
  if (!item) return res.status(404).send('商品が見つかりません。');
  res.render('menu_add', { item, error: '', editing: true });
});

app.post("/menu/update/:number", (req, res) => {
  const index = menuItems.findIndex(entry => entry.number === req.params.number);
  if (index < 0) return res.status(404).send('商品が見つかりません。');
  const item = menuInput({ ...req.body, number: req.params.number });
  if (!item) {
    return res.status(400).render('menu_add', {
      item: { ...req.body, number: req.params.number }, editing: true,
      error: '商品名・カテゴリを入力し、税込価格には0以上の整数を入力してください。'
    });
  }
  menuItems[index] = item;
  res.redirect(303, '/menu');
});

app.get("/menu/delete/:number", (req, res) => {
  const item = menuItems.find(entry => entry.number === req.params.number);
  if (!item) return res.status(404).send('商品が見つかりません。');
  res.render('menu_delete', { item });
});

app.post("/menu/delete/:number", (req, res) => {
  const index = menuItems.findIndex(entry => entry.number === req.params.number);
  if (index < 0) return res.status(404).send('商品が見つかりません。');
  menuItems.splice(index, 1);
  res.redirect(303, '/menu');
});

app.get("/menu/:number", (req, res) => {
  const item = menuItems.find(entry => entry.number === req.params.number);
  if (!item) {
    return res.status(404).send('指定の商品番号は登録されていません。');
  }
  res.render('menu_detail', { item });
});

// 時間割管理：1コマを配列の1件として保存する
const timetable = [];
let nextLessonId = 1;
const weekdays = ['月', '火', '水', '木', '金', '土', '日'];

function timetableList() {
  // 配列の並びを変えず、表示用のコピーを曜日・時限順に並べる
  return timetable.slice().sort((a, b) =>
    weekdays.indexOf(a.day) - weekdays.indexOf(b.day) || a.period - b.period
  );
}

app.get("/timetable", (req, res) => {
  res.render('timetable', { lessons: timetableList() });
});

// URLのIDは文字列なので、保存した番号を文字列にして比較する
function findLesson(id) {
  return timetable.find(lesson => String(lesson.id) === id);
}

// フォームの時限は文字列で届くため、検査してから数値に直す
function lessonInput(body = {}) {
  const { day, period, subject, room, teacher } = body;
  if (!weekdays.includes(day)) return null;
  if (typeof period !== 'number' &&
      !(typeof period === 'string' && /^\d+$/.test(period))) return null;
  if (!Number.isSafeInteger(Number(period)) || Number(period) < 1) return null;
  if (![subject, room, teacher].every(value => typeof value === 'string' && value.trim())) {
    return null;
  }
  return {
    day, period: Number(period), subject: subject.trim(),
    room: room.trim(), teacher: teacher.trim()
  };
}

function addLesson(data) {
  const lesson = { id: nextLessonId, ...data };
  nextLessonId += 1;
  timetable.push(lesson);
  return lesson;
}

const lessonError = '曜日を選び、時限に1以上の整数を入力してください。科目名・教室・担当教員は必須です。';

app.get("/timetable/create", (req, res) => {
  res.render('timetable_form', { weekdays, lesson: {}, editing: false, error: '' });
});

app.post("/timetable", (req, res) => {
  const data = lessonInput(req.body);
  if (!data) {
    return res.status(400).render('timetable_form', {
      weekdays, lesson: req.body || {}, editing: false, error: lessonError
    });
  }
  addLesson(data);
  res.redirect(303, '/timetable');
});

app.get("/timetable/edit/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).send('授業が見つかりません。');
  res.render('timetable_form', { weekdays, lesson, editing: true, error: '' });
});

app.post("/timetable/update/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).send('授業が見つかりません。');
  const data = lessonInput(req.body);
  if (!data) {
    return res.status(400).render('timetable_form', {
      weekdays, lesson: { ...req.body, id: lesson.id }, editing: true, error: lessonError
    });
  }
  // dataには入力を確認した5項目だけが入るので、idは変わらない
  Object.assign(lesson, data);
  res.redirect(303, '/timetable');
});

function deleteLesson(id) {
  const index = timetable.findIndex(lesson => String(lesson.id) === id);
  if (index < 0) return false;
  timetable.splice(index, 1);
  return true;
}

app.get("/timetable/delete/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).send('授業が見つかりません。');
  res.render('timetable_delete', { lesson });
});

app.post("/timetable/delete/:id", (req, res) => {
  if (!deleteLesson(req.params.id)) return res.status(404).send('授業が見つかりません。');
  res.redirect(303, '/timetable');
});

app.get("/timetable/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).send('授業が見つかりません。');
  res.render('timetable_detail', { lesson });
});

// 野球選手成績管理：投手と打者の成績は別々の1件として扱う
const players = [];
let nextPlayerId = 1;

function findPlayer(id) {
  return players.find(player => String(player.id) === id);
}

app.get("/players", (req, res) => {
  res.render('players', { players });
});

// 空欄や真偽値を数値の0や1と取り違えないようにする
function statNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || !/^(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) return NaN;
  return Number(value);
}

function playerInput(body = {}) {
  const { name, team, role } = body;
  if (typeof name !== 'string' || !name.trim() || typeof team !== 'string' || !team.trim()) {
    return { error: '選手名と球団を入力してください。' };
  }
  if (role !== 'pitcher' && role !== 'batter') {
    return { error: '区分は投手か打者を選んでください。' };
  }

  const data = { name: name.trim(), team: team.trim(), role };
  const counts = role === 'pitcher' ? ['games', 'wins', 'losses'] : ['atBats', 'hits', 'homeRuns', 'rbi'];
  for (const key of counts) {
    const value = statNumber(body[key]);
    if (!Number.isSafeInteger(value) || value < 0) {
      return { error: '回数や打点には0以上の整数を入力してください。' };
    }
    data[key] = value;
  }

  if (role === 'pitcher') {
    if (data.wins + data.losses > data.games) {
      return { error: '勝利数と敗戦数の合計が登板数を超えています。' };
    }
    data.era = statNumber(body.era);
    if (!Number.isFinite(data.era) || data.era < 0) {
      return { error: '防御率には0以上の数値を入力してください。' };
    }
  } else {
    if (data.homeRuns > data.hits || data.hits > data.atBats) {
      return { error: '本塁打数は安打数以下、安打数は打数以下にしてください。' };
    }
    // 打率は打数や安打数から求めず、入力された値を保存する
    data.battingAverage = statNumber(body.battingAverage);
    if (!Number.isFinite(data.battingAverage) || data.battingAverage < 0 || data.battingAverage > 1) {
      return { error: '打率には0以上1以下の数値を入力してください。' };
    }
  }
  return { data };
}

function addPlayer(data) {
  const player = { id: nextPlayerId, ...data };
  nextPlayerId += 1;
  players.push(player);
  return player;
}

app.get("/players/create", (req, res) => {
  res.render('players_form', { player: {}, editing: false, error: '' });
});

app.post("/players", (req, res) => {
  const { data, error } = playerInput(req.body);
  if (error) {
    return res.status(400).render('players_form', { player: req.body || {}, editing: false, error });
  }
  addPlayer(data);
  res.redirect(303, '/players');
});

function updatePlayer(player, data) {
  // 投手・打者を切り替えても元の区分の成績が残らないよう、1件ごと置き換える
  const updated = { id: player.id, ...data };
  players[players.indexOf(player)] = updated;
  return updated;
}

app.get("/players/edit/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).send('選手の成績が見つかりません。');
  res.render('players_form', { player, editing: true, error: '' });
});

app.post("/players/update/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).send('選手の成績が見つかりません。');
  const { data, error } = playerInput(req.body);
  if (error) {
    return res.status(400).render('players_form', {
      player: { ...req.body, id: player.id }, editing: true, error
    });
  }
  updatePlayer(player, data);
  res.redirect(303, '/players');
});

function deletePlayer(id) {
  const index = players.findIndex(player => String(player.id) === id);
  if (index < 0) return false;
  players.splice(index, 1);
  return true;
}

app.get("/players/delete/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).send('選手の成績が見つかりません。');
  res.render('players_delete', { player });
});

app.post("/players/delete/:id", (req, res) => {
  if (!deletePlayer(req.params.id)) return res.status(404).send('選手の成績が見つかりません。');
  res.redirect(303, '/players');
});

app.get("/players/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).send('選手の成績が見つかりません。');
  res.render('players_detail', { player });
});

// レポートシステムのREST API
app.use("/api", express.json());

app.get("/api/menu", (req, res) => {
  res.json(menuItems);
});

app.get("/api/menu/:number", (req, res) => {
  const item = menuItems.find(entry => entry.number === req.params.number);
  if (!item) return res.status(404).json({ error: '商品が見つかりません。' });
  res.json(item);
});

app.post("/api/menu", (req, res) => {
  const item = menuInput(req.body);
  if (!item) return res.status(400).json({ error: '商品の入力内容を確認してください。' });
  if (menuItems.some(entry => entry.number === item.number)) {
    return res.status(409).json({ error: 'この商品番号はすでに登録されています。' });
  }
  menuItems.push(item);
  res.location('/api/menu/' + item.number).status(201).json(item);
});

app.put("/api/menu/:number", (req, res) => {
  const index = menuItems.findIndex(entry => entry.number === req.params.number);
  if (index < 0) return res.status(404).json({ error: '商品が見つかりません。' });
  const item = menuInput({ ...req.body, number: req.params.number });
  if (!item) return res.status(400).json({ error: '商品の入力内容を確認してください。' });
  menuItems[index] = item;
  res.json(item);
});

app.delete("/api/menu/:number", (req, res) => {
  const index = menuItems.findIndex(entry => entry.number === req.params.number);
  if (index < 0) return res.status(404).json({ error: '商品が見つかりません。' });
  menuItems.splice(index, 1);
  res.status(204).end();
});

// 時間割のREST API。画面と同じ配列・入力チェックを使う
app.get("/api/timetable", (req, res) => {
  res.json(timetableList());
});

app.get("/api/timetable/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).json({ error: '授業が見つかりません。' });
  res.json(lesson);
});

app.post("/api/timetable", (req, res) => {
  const data = lessonInput(req.body);
  if (!data) return res.status(400).json({ error: lessonError });
  const lesson = addLesson(data);
  res.location('/api/timetable/' + lesson.id).status(201).json(lesson);
});

app.put("/api/timetable/:id", (req, res) => {
  const lesson = findLesson(req.params.id);
  if (!lesson) return res.status(404).json({ error: '授業が見つかりません。' });
  const data = lessonInput(req.body);
  if (!data) return res.status(400).json({ error: lessonError });
  Object.assign(lesson, data);
  res.json(lesson);
});

app.delete("/api/timetable/:id", (req, res) => {
  if (!deleteLesson(req.params.id)) return res.status(404).json({ error: '授業が見つかりません。' });
  res.status(204).end();
});

// 野球選手成績管理のREST API。フォームと同じ関数で入力を検査する
app.get("/api/players", (req, res) => {
  res.json(players);
});

app.get("/api/players/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).json({ error: '選手の成績が見つかりません。' });
  res.json(player);
});

app.post("/api/players", (req, res) => {
  const { data, error } = playerInput(req.body);
  if (error) return res.status(400).json({ error });
  const player = addPlayer(data);
  res.location('/api/players/' + player.id).status(201).json(player);
});

app.put("/api/players/:id", (req, res) => {
  const player = findPlayer(req.params.id);
  if (!player) return res.status(404).json({ error: '選手の成績が見つかりません。' });
  const { data, error } = playerInput(req.body);
  if (error) return res.status(400).json({ error });
  res.json(updatePlayer(player, data));
});

app.delete("/api/players/:id", (req, res) => {
  if (!deletePlayer(req.params.id)) return res.status(404).json({ error: '選手の成績が見つかりません。' });
  res.status(204).end();
});

app.use("/api", (error, req, res, next) => {
  if (error.status === 400) return res.status(400).json({ error: 'JSONの形式を確認してください。' });
  next(error);
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

app.get("/janken2", (req, res) => {
  const hand = req.query.hand;
  let win = Number(req.query.win);
  const total = Number(req.query.total);
  const hands = ['グー', 'チョキ', 'パー'];

  if (!hands.includes(hand) || !Number.isSafeInteger(win) ||
      !Number.isSafeInteger(total) || win < 0 || total < win ||
      total === Number.MAX_SAFE_INTEGER) {
    return res.status(400).send('じゃんけんの入力が正しくありません。');
  }

  const cpu = hands[Math.floor(Math.random() * hands.length)];
  let judgement;
  if (hand === cpu) {
    judgement = 'あいこ';
  } else if ((hand === 'グー' && cpu === 'チョキ') ||
             (hand === 'チョキ' && cpu === 'パー') ||
             (hand === 'パー' && cpu === 'グー')) {
    judgement = '勝ち';
    win += 1;
  } else {
    judgement = '負け';
  }

  res.render('janken2', { your: hand, cpu, judgement, win, total: total + 1 });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
