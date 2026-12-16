import Link from "next/link";

export default function PropertyNotFound() {
  return (
    <div className="inner-page">
      <div className="wrap">
        <div className="empty" style={{ marginTop: 60 }}>
          <h1 className="empty-h">This property is not available</h1>
          <p>It may have been sold or rented.</p>
          <Link className="btn dark" href="/buy">See properties</Link>
        </div>
      </div>
    </div>
  );
}
