# webpro_06のページ遷移図

### じゃんけん関係
#### ページ遷移図
```mermaid
stateDiagram-v2
[*] --> /public/janken.html
/public/janken.html --> /janken:手を選択(1)
/janken --> /janken:手を選択(2)
```

#### (1)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | 0
total | hidden | 対戦数 | 0

#### (2)のパラメータ

パラメータ名 | 属性 | 内容 | 値
-|-|-|-
hand | text | ユーザの手 | グー/チョキ/パー
win | hidden | 勝利数 | これまでの勝利数
total | hidden | 対戦数 | これまでの対戦数

### 第7回 ラジオボタン版

`/public/janken2.html` でグー・チョキ・パーから1つ選ぶと、`/janken2` に `hand`、`win`、`total` が送られる。初回の勝利数と対戦数は0で、2回目以降は結果ページの hidden 入力で直前の値を引き継ぐ。

- `type` は入力欄の種類を指定する。`type="radio"` は選択肢を表し、`type="hidden"` は画面に表示せず値を送る。
- `name` は送信時の項目名を指定する。3つのラジオボタンは `name="hand"` を共有するため、1つだけ選べる。サーバーは選択された値を `req.query.hand` で受け取る。
- `id` はページ内の要素を識別する。`label` の `for` と同じ値にすると、ラベルを押して対応する選択肢を選べる。
- HTML は固定の初回入力画面に使う。EJS は勝敗や対戦数など、そのリクエストで計算した値を埋め込む結果画面に使う。

### 第8回 京葉線の駅の登録

```mermaid
stateDiagram-v2
    state "/public/keiyo_add.html" as Form
    state "/keiyo_add" as Add
    state "/keiyo" as List
    [*] --> Form
    Form --> Add: ID・駅コード・駅名を送信
    Add --> Form: 登録して入力画面へ
    Add --> List: 登録して一覧へ
```

一覧へ進むと追加結果をその場で確認できる。入力画面に戻ると続けて登録できる。フォームの送信ボタンで遷移先を選ぶ。

### 第9回 京葉線の駅の一覧・詳細・登録

```mermaid
stateDiagram-v2
    state "/keiyo2" as List
    state "/keiyo2/:number" as Detail
    state "/public/keiyo2_add.html" as Form
    state "/keiyo2_add" as Add
    [*] --> List
    List --> Detail: 駅名を選択
    List --> Form: 駅を追加
    Form --> Add: 駅情報を送信
    Add --> List: 登録後に一覧へ
```

`station2` は `id`、`code`、`name`、`change`、`passengers`、`distance` を持つ。詳細URLの `:number` は0から始まる配列の添字で、フォームで登録する `id` は駅データの項目である。登録データはサーバーの変数に保持され、再起動すると初期状態に戻る。

### 第10回 京葉線の登録・編集・削除

```mermaid
stateDiagram-v2
    state "/keiyo2" as List
    state "/keiyo2/:number" as Detail
    state "/keiyo2/create" as Create
    state "/keiyo2/edit/:number" as Edit
    state "/keiyo2/delete/:number" as Delete
    [*] --> List
    List --> Create: 新規登録
    Create --> List: POST /keiyo2
    List --> Detail: 駅名を選択
    Detail --> Edit: 編集
    Edit --> List: POST /keiyo2/update/:number
    Detail --> Delete: 削除確認
    Delete --> List: POST /keiyo2/delete/:number
    Delete --> Detail: キャンセル
```

削除リンクで確認画面を開き、「削除する」を押すとPOSTで削除する。駅のIDは登録時に既存IDの最大値に1を加えて採番する。駅を削除してもIDが重複しない。

