export default function Page() {
  return (
    <main className="container">
      <h1>Gogyou Diagnose</h1>
      <p>MBTI-inspired 4 axis and Yin-Yang Five Elements style learning tool.</p>
      <div className="row">
        <a className="button" href="/diagnose/">Start Diagnose</a>
        <a className="button secondary" href="/history/">Open History</a>
      </div>
    </main>
  );
}