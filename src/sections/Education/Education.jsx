import { education } from '../../data/education.js'

function Education() {
  return (
    <section id="education" aria-labelledby="education-heading">
      <h3 id="education-heading" className="bento-subheading">
        Education
      </h3>

      <div className="education-list">
        {education.map((record) => {
          const metaParts = [record.yearLevel, record.location].filter(Boolean)

          return (
            <article
              key={record.id || `${record.institution}-${record.degree}`}
              className="education-item"
            >
              <div className="education-item-top">
                <h4 className="education-degree">{record.degree}</h4>
                {(record.startYear || record.expectedGraduationYear) && (
                  <span className="education-years">
                    {record.startYear}
                    {record.startYear && record.expectedGraduationYear
                      ? ' – '
                      : ''}
                    {record.expectedGraduationYear}
                  </span>
                )}
              </div>

              {record.institution && (
                <p className="education-institution">{record.institution}</p>
              )}

              {metaParts.length > 0 && (
                <p className="education-meta">{metaParts.join(' · ')}</p>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Education
