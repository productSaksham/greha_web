import Link from "next/link";

export default function NotFound() {
  return (
    <div className="inner-page">
      <div className="wrap">
        <div className="empty" style={{ marginTop: 60 }}>
          <h1 className="empty-h">We could not find that page</h1>
          <p>The link may be old or mistyped.</p>
          <Link className="btn dark" href="/">Go to the home page</Link>
        </div>
      </div>
    </div>
  );
}
