import { certificates } from '../../data/certificates.js'

function Certificates() {
  return (
    <section id="certificates" aria-labelledby="certificates-heading">
      <h2 id="certificates-heading" className="bento-heading">
        Certificates &amp; Achievements
      </h2>

      {certificates.length === 0 ? (
        <p className="empty-note">
          No certificates or achievements added yet. Add records in{' '}
          <code>src/data/certificates.js</code>.
        </p>
      ) : (
        <div className="certificate-list">
          {certificates.map((item) => (
            <article key={item.id || item.title} className="certificate-item">
              <h3 className="certificate-title">{item.title}</h3>
              {(item.issuingOrganization || item.dateReceived) && (
                <p className="certificate-meta">
                  {[item.issuingOrganization, item.dateReceived]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              )}
              {item.description && (
                <p className="certificate-desc">{item.description}</p>
              )}
              {(item.documentUrl || item.verificationUrl) && (
                <div className="project-links">
                  {item.documentUrl && (
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Document
                    </a>
                  )}
                  {item.verificationUrl && (
                    <a
                      href={item.verificationUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Verify
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Certificates
