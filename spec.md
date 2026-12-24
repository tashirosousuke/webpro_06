# 開発者向け仕様書　共通の画面遷移と通信

[ソースコードと仕様書](https://github.com/tashirosousuke/webpro_06) ｜ [作業リスト](tasks.md)

## システム別の仕様書

- [サイゼリヤのメニュー管理](docs/menu.md)　商品番号・商品名・カテゴリ・税込価格
- [時間割管理](docs/timetable.md)　曜日・時限・科目名・教室・担当教員
- [野球選手成績管理](docs/players.md)　投手と打者で異なる成績項目

## 画面遷移

3システムの処理は [app5.js](app5.js) に、画面のテンプレートは [views](views) に置く。一覧上部のリンクで他のシステムの一覧に移動できる。

各システムでデータをサーバー内の配列に保持する。画面とREST APIが同じ配列を参照する。再起動すると登録内容は失われる。

```mermaid
stateDiagram-v2
    state "一覧" as List
    state "詳細" as Detail
    state "新規登録" as Create
    state "編集" as Edit
    state "削除確認" as Delete
    [*] --> List
    List --> Detail: 名前を選ぶ
    Detail --> List: 一覧へ戻る
    List --> Create: 登録画面を開く
    Create --> List: 登録成功または一覧へ戻る
    Create --> Create: 入力エラー
    Detail --> Edit: 編集を選ぶ
    Edit --> Edit: 入力エラー
    Edit --> List: 保存成功または一覧へ戻る
    Detail --> Delete: 削除を選ぶ
    Delete --> Detail: 詳細へ戻る
    Delete --> List: 削除する
```

以下の `:resource` は `menu`、`timetable`、`players` のいずれかを表す。`:id` はメニュー管理では商品番号、他の2システムではサーバーが付けた識別番号を表す。

## HTML画面

| 操作 | 表示用のGET | フォーム送信と成功後の動作 |
| --- | --- | --- |
| 一覧 | `/:resource` | 全件を表示する |
| 詳細 | `/:resource/:id` | 指定した1件を表示する |
| 登録 | `/:resource/create` | `POST /:resource` で追加して一覧へ戻る |
| 編集 | `/:resource/edit/:id` | `POST /:resource/update/:id` で更新して一覧へ戻る |
| 削除 | `/:resource/delete/:id` | 確認後に `POST /:resource/delete/:id` で削除して一覧へ戻る |

メニュー管理では既存の登録画面を使うため、`GET /menu/create` を `/menu/add` に転送する。`POST /menu/add` でも登録を受け付ける。登録と編集で入力に誤りがある場合は入力値とエラーを同じフォームに表示する。削除確認のGETではデータを変更しない。

## REST API

HTMLのフォームでは取得にGET、変更を伴う送信にPOSTを使う。APIではリソース名の前に `/api` を付け、一覧・詳細にGET、登録にPOST、更新にPUT、削除にDELETEを使う。APIの削除には確認画面がない。指定した1件がその場で削除される。

POSTとPUTには `Content-Type: application/json` を指定し、本文にJSONを入れる。登録成功時には新しいデータの取得先を `Location` ヘッダーに設定する。PUTでは更新可能な項目をすべて送る。各操作のURL・応答・送信例はシステム別の仕様書に示す。

入力不備やJSONの構文エラーは400、対象が存在しない場合は404、商品番号の重複は409を返す。例えば、存在しない授業を取得した場合の応答は `{"error":"授業が見つかりません。"}` となる。エラー時に登録済みのデータは変わらない。

## 実装上の工夫と理由

- **フォームとAPIの入力処理**　フォームは `express.urlencoded()`、APIは `express.json()` で本文を読み取り、どちらも `req.body` として扱う。システムごとに検査関数を共有し、どちらの経路でも同じ条件で保存する。
- **数値の検査**　価格・時限・登板数などの整数には `Number.isSafeInteger()` を使う。小数やJavaScriptで整数として正確に扱える範囲を超える値の登録を防ぐ。割合などの小数には `Number.isFinite()` と範囲の検査を組み合わせる。
- **送信後の再読み込み**　フォームの処理に成功したらHTTP 303で一覧へ案内する。ブラウザがGETで一覧を取得するため、一覧を再読み込みしても登録内容が再送信されない。
- **画面の表示**　時間割と選手成績は [共通のCSS](public/timetable.css) で入力欄の幅を調整する。投手と打者の入力欄は [ブラウザ側のJavaScript](public/players.js) で切り替え、選択していない区分の項目が送信されるのを防ぐ。
