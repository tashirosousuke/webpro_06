"use strict";

const role = document.querySelector('#role');
const pitcher = document.querySelector('#pitcher');
const batter = document.querySelector('#batter');

function showStats() {
  // 非表示の欄は入力チェックとフォーム送信の対象からも外す
  pitcher.hidden = pitcher.disabled = role.value !== 'pitcher';
  batter.hidden = batter.disabled = role.value !== 'batter';
}

role.addEventListener('change', showStats);
window.addEventListener('pageshow', showStats);
showStats();
