export function BaptistBeliefs() {
  return (
    <section
      id="beliefs"
      className="section beliefs-section"
      aria-labelledby="beliefs-title"
    >
      <div className="wrap">
        <div className="section-intro">
          <h2 id="beliefs-title">What do Fundamental Baptists believe?</h2>
          <p>
            These are common teachings in the Fundamental Baptist tradition. For
            the San Isidro congregation’s own statement of faith, contact the
            church directly.
          </p>
          <p>
            <a href="#practices">Read about Baptist practices</a>.
          </p>
        </div>
        <div className="beliefs">
          <article>
            <h3>The authority of Scripture</h3>
            <p>
              God inspired the Bible, and it is the final authority for
              Christian faith and practice.
            </p>
            <p className="reference">2 Timothy 3:16–17</p>
          </article>
          <article>
            <h3>The person and work of Jesus Christ</h3>
            <p>
              Jesus Christ is fully God and fully human. He died for sins, rose
              bodily from the dead, and will return.
            </p>
            <p className="reference">
              John 1:1, 14 · 1 Corinthians 15:3–4 · Acts 1:11
            </p>
          </article>
          <article>
            <h3>Salvation by grace through faith</h3>
            <p>
              Salvation is God’s gift, received through faith in Jesus Christ.
              Good works follow faith.
            </p>
            <p className="reference">Ephesians 2:8–10</p>
          </article>
        </div>
      </div>
    </section>
  );
}
