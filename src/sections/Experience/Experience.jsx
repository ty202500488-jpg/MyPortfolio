import { experience } from '../../data/experience.js'

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Discover',
    desc: 'Understanding goals, audience, and project requirements.',
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Ideate',
    desc: 'Planning, wireframing, and creating the right concept.',
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Design',
    desc: 'Crafting visual design with a focus on user experience.',
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Develop',
    desc: 'Building fast, responsive, and high-performing websites.',
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="m16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16" />
      </svg>
    ),
  },
  {
    num: '05',
    title: 'Deliver',
    desc: 'Testing, optimizing, and launching with perfection.',
    icon: (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
      </svg>
    ),
  },
]

function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="bento-heading">
        Work Process
      </h2>

      <ol className="process-timeline">
        {PROCESS_STEPS.map((step) => (
          <li key={step.num} className="process-step">
            <span className="process-num">{step.num}</span>
            <span className="process-icon">{step.icon}</span>
            <div>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-desc">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      {experience.length > 0 && (
        <div className="experience-records">
          <h3 className="bento-subheading">Experience &amp; Activities</h3>
          {experience.map((item) => (
            <article
              key={item.id || `${item.organization}-${item.title}`}
              className="experience-item"
            >
              <div className="education-item-top">
                <h4 className="education-degree">{item.title}</h4>
                {(item.startDate || item.endDate) && (
                  <span className="education-years">
                    {item.startDate}
                    {item.startDate && item.endDate ? ' - ' : ''}
                    {item.endDate}
                  </span>
                )}
              </div>
              {(item.organization || item.role) && (
                <p className="education-institution">
                  {[item.role, item.organization].filter(Boolean).join(' • ')}
                </p>
              )}
              {item.responsibilities?.length > 0 && (
                <p className="education-meta">
                  {item.responsibilities.join(' • ')}
                </p>
              )}
              {item.skillsGained?.length > 0 && (
                <p className="education-meta">
                  Skills: {item.skillsGained.join(', ')}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Experience
