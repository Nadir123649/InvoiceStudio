export default function Intro({ done }) {
  return (
    <div id="intro" className={done ? 'off' : undefined} aria-hidden="true">
      <div className="stamp">
        <i className="mark" />
        <span className="brand-wordmark">Invoice XD</span>
      </div>
    </div>
  );
}
