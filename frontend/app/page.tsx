export default function Page() {
  return (
    <main className="container">
      <section className="hero">
        <div className="heroGrid">
          <div>
            <p className="eyebrow">SELF INSIGHT REPORT</p>
            <h1 className="heroTitle">あなたの思考と行動を、4軸と陰陽五行で可視化する</h1>
            <p className="lead">
              20問の回答から、MBTI4軸の傾向・陰陽五行のバランス・具体行動まで一気に確認できます。
              仕事、学習、対人で使える実践型レポートです。
            </p>
            <div className="pillRow">
              <span className="pill">所要時間: 約3分</span>
              <span className="pill">質問数: 20問</span>
              <span className="pill">ログイン不要で開始</span>
            </div>
            <div className="row">
              <a className="button" href="/diagnose/">無料で診断をはじめる</a>
              <a className="button secondary" href="/history/">履歴を見る</a>
            </div>
            <p className="small">
              本サービスは自己理解用の独自診断です。MBTIの公式診断ではありません。
            </p>
          </div>
          <aside className="statCard">
            <h3>診断でわかること</h3>
            <p className="small">1. 4軸の傾向（E/I, S/N, T/F, J/P）</p>
            <p className="small">2. 陰陽五行バランス（木火土金水）</p>
            <p className="small">3. 場面別アドバイス（仕事/学習/対人）</p>
            <p className="small">4. 明日からの行動プラン</p>
          </aside>
        </div>
      </section>

      <section className="card">
        <h2>なぜ MBTI と陰陽五行を組み合わせるのか</h2>
        <p className="small">
          MBTIは判断スタイルの整理に強く、陰陽五行は状態バランスの把握に強い特徴があります。
          本診断では「傾向」と「偏り」を同時に出すことで、実践しやすい解釈につなげます。
        </p>
      </section>

      <section className="card">
        <h2>はじめて使う方へ</h2>
        <p className="small">
          回答は 0〜4 の5段階です。迷った時は 2 ではなく 1 または 3 を選ぶと、診断結果がより明確になります。
        </p>
      </section>
    </main>
  );
}
